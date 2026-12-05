import type { SyncSetting } from './types'
import { store } from '@/storage/manager'
import { addPrefix } from '@/storage/prefix'
import { safeGetItem, safeRemoveItem } from '@/storage/safe-access'

export interface ApplyRemoteSettingsResult {
  keys: string[]
}

/**
 * Whitelist of preference keys allowed to sync (explicit enum; excludes secrets).
 * Excludes image-host configs (githubConfig/aliOSSConfig/s3Config, etc.),
 * AI keys (openai_key_*), and runtime/ephemeral state.
 */
export const SYNC_SETTING_KEYS: string[] = [
  // Theme and styling
  addPrefix(`theme`),
  addPrefix(`themeSettings`),
  addPrefix(`use_indent`),
  addPrefix(`use_justify`),
  `isCiteStatus`,
  `isCountStatus`,
  `legend`,
  `previewWidth`,
  // Editor / UI preferences
  `locale`,
  `showAIToolbox`,
  `viewMode`,
  `previewDevice`,
  addPrefix(`copyMode`),
  addPrefix(`sort_mode`),
  addPrefix(`enableImageReupload`),
  addPrefix(`enableScrollSync`),
  // Non-sensitive AI params (no keys, no model)
  `openai_type`,
  `openai_temperature`,
  `openai_max_token`,
  // Custom content
  addPrefix(`css_content_config`),
  addPrefix(`templates`),
  addPrefix(`custom_components`),
  addPrefix(`marketplace_installed_themes`),
  addPrefix(`marketplace_installed_components`),
  `quick_commands`,
]

const META_KEY = addPrefix(`sync_settings_meta`)
/** Local edits collected for upload but not yet acknowledged by a successful push. */
const PENDING_KEY = addPrefix(`sync_settings_pending`)

interface SettingMeta {
  value: string | null
  updatedAt: number
}

type MetaMap = Record<string, SettingMeta>

function readMap(key: string): MetaMap {
  const raw = safeGetItem(key)
  if (!raw)
    return {}
  try {
    return JSON.parse(raw) as MetaMap
  }
  catch {
    return {}
  }
}

function writeMap(key: string, meta: MetaMap): Promise<void> {
  if (Object.keys(meta).length === 0)
    return store.remove(key)
  return store.set(key, JSON.stringify(meta))
}

/** Drop both the acknowledged snapshot and any upload still in flight. */
export function clearSettingsSyncState(): void {
  safeRemoveItem(META_KEY)
  safeRemoveItem(PENDING_KEY)
}

function readLocal(key: string): string | null {
  return safeGetItem(key)
}

/**
 * Settings to push, plus `commit`, which records them as synced.
 * `commit` runs only after the push succeeds: writing the snapshot first
 * made a failed push invisible to the next attempt.
 *
 * The pending map is written immediately. It keeps the timestamp of an upload
 * whose response was lost, so a later pull of that same value does not
 * overwrite a newer local edit. A retry keeps the timestamp; a new value
 * gets a later one.
 */
export function collectChangedSettings(): { settings: SyncSetting[], commit: (stillCurrent?: () => boolean) => Promise<void> } {
  const acknowledged = readMap(META_KEY)
  const pending = readMap(PENDING_KEY)
  const now = Date.now()
  const changed: SyncSetting[] = []
  const nextPending: MetaMap = {}

  for (const key of SYNC_SETTING_KEYS) {
    const current = readLocal(key)
    const synced = acknowledged[key]
    if (synced && synced.value === current)
      continue

    const existing = pending[key]
    const updatedAt = existing && existing.value === current
      ? existing.updatedAt
      : Math.max(now, (existing?.updatedAt ?? 0) + 1, (synced?.updatedAt ?? 0) + 1)
    nextPending[key] = { value: current, updatedAt }
    changed.push({ key, value: current, updatedAt })
  }

  void writeMap(PENDING_KEY, nextPending)

  return {
    settings: changed,
    commit: async (stillCurrent = () => true) => {
      if (!stillCurrent())
        return

      const acknowledgedNow = readMap(META_KEY)
      const pendingNow = readMap(PENDING_KEY)
      let ackChanged = false
      let pendingChanged = false

      for (const setting of changed) {
        const still = pendingNow[setting.key]
        if (!still || still.value !== setting.value || still.updatedAt !== setting.updatedAt)
          continue
        acknowledgedNow[setting.key] = { value: setting.value, updatedAt: setting.updatedAt }
        delete pendingNow[setting.key]
        ackChanged = true
        pendingChanged = true
      }

      if (ackChanged)
        await writeMap(META_KEY, acknowledgedNow)
      // Logout can land while the snapshot write is in flight and then this
      // write puts the previous account's meta back. Remove it only when it
      // is still the map we just wrote.
      if (!stillCurrent()) {
        if (ackChanged && JSON.stringify(readMap(META_KEY)) === JSON.stringify(acknowledgedNow))
          await store.remove(META_KEY)
        return
      }
      if (pendingChanged)
        await writeMap(PENDING_KEY, pendingNow)
    },
  }
}

/**
 * Apply remote settings locally (LWW; write only when remote is newer).
 * Returns applied keys for hydrateSyncedSettings to hot-reload stores.
 */
export async function applyRemoteSettings(remote: SyncSetting[]): Promise<ApplyRemoteSettingsResult> {
  const meta = readMap(META_KEY)
  const pending = readMap(PENDING_KEY)
  const appliedKeys: string[] = []
  let pendingChanged = false

  for (const setting of remote) {
    if (!SYNC_SETTING_KEYS.includes(setting.key))
      continue

    const acknowledgedAt = meta[setting.key]?.updatedAt ?? 0
    const pendingAt = pending[setting.key]?.updatedAt ?? 0
    if (Math.max(acknowledgedAt, pendingAt) >= setting.updatedAt)
      continue

    try {
      if (setting.value === null)
        await store.remove(setting.key)
      else
        await store.set(setting.key, setting.value)
    }
    catch {
      continue
    }

    meta[setting.key] = { value: setting.value, updatedAt: setting.updatedAt }
    if (pending[setting.key]) {
      delete pending[setting.key]
      pendingChanged = true
    }
    appliedKeys.push(setting.key)
  }

  await writeMap(META_KEY, meta)
  if (pendingChanged)
    await writeMap(PENDING_KEY, pending)
  return { keys: appliedKeys }
}
