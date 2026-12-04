import type { Env, SyncDocument, SyncSetting } from './types'
import { describe, expect, it } from 'vitest'
import { chunkDocumentIds, D1_IN_ID_CHUNK, pushChanges, UPSERT_DOCUMENT_SQL, UPSERT_SETTING_SQL } from './db'

describe(`sync upsert`, () => {
  it(`lets a newer document win and ignores an older or equal clock`, () => {
    expect(UPSERT_DOCUMENT_SQL).toContain(`ON CONFLICT(user_id, id) DO UPDATE SET`)
    expect(UPSERT_DOCUMENT_SQL).toContain(`WHERE documents.update_datetime < excluded.update_datetime`)
  })

  it(`lets a newer setting win and ignores an older or equal clock`, () => {
    expect(UPSERT_SETTING_SQL).toContain(`ON CONFLICT(user_id, key) DO UPDATE SET`)
    expect(UPSERT_SETTING_SQL).toContain(`WHERE settings.updated_at < excluded.updated_at`)
  })
})

interface StoredDocument {
  user_id: string
  id: string
  title: string
  content: string
  parent_id: string | null
  history: string
  create_datetime: number
  update_datetime: number
  deleted: number
  server_updated_at: number
}

interface StoredSetting {
  user_id: string
  key: string
  value: string
  updated_at: number
  server_updated_at: number
}

/**
 * SELECT sees the seeded row. `run` first commits a newer row, then applies
 * the upsert, and honors the conflict WHERE only when the SQL still has it.
 */
function createRaceDb(inject: { document?: StoredDocument, setting?: StoredSetting }) {
  const documents: StoredDocument[] = []
  const settings: StoredSetting[] = []
  let documentInjected = false
  let settingInjected = false

  const db = {
    prepare(sql: string) {
      return {
        bind(...params: unknown[]) {
          return {
            async first() {
              if (sql.includes(`FROM documents`)) {
                const [userId, id] = params
                const row = documents.find(item => item.user_id === userId && item.id === id)
                return row ? { update_datetime: row.update_datetime } : null
              }
              const [userId, key] = params
              const row = settings.find(item => item.user_id === userId && item.key === key)
              return row ? { updated_at: row.updated_at } : null
            },
            async all() {
              const [userId, cursor] = params as [string, number]
              if (sql.includes(`FROM documents`))
                return { results: documents.filter(item => item.user_id === userId && item.server_updated_at > cursor) }
              return { results: settings.filter(item => item.user_id === userId && item.server_updated_at > cursor) }
            },
            async run() {
              if (sql.includes(`INSERT INTO documents`)) {
                if (!documentInjected && inject.document) {
                  const newer = inject.document
                  const index = documents.findIndex(item => item.user_id === newer.user_id && item.id === newer.id)
                  if (index >= 0)
                    documents[index] = { ...newer }
                  else
                    documents.push({ ...newer })
                  documentInjected = true
                }
                applyDocument(sql, params)
                return
              }
              if (!settingInjected && inject.setting) {
                const newer = inject.setting
                const index = settings.findIndex(item => item.user_id === newer.user_id && item.key === newer.key)
                if (index >= 0)
                  settings[index] = { ...newer }
                else
                  settings.push({ ...newer })
                settingInjected = true
              }
              applySetting(sql, params)
            },
          }
        },
      }
    },
  }

  function applyDocument(sql: string, params: unknown[]) {
    const [userId, id, title, content, parentId, history, createDatetime, updateDatetime, deleted, serverUpdatedAt] = params as [
      string,
      string,
      string,
      string,
      string | null,
      string,
      number,
      number,
      number,
      number,
    ]
    const existing = documents.find(item => item.user_id === userId && item.id === id)
    const guarded = sql.includes(`WHERE documents.update_datetime < excluded.update_datetime`)
    if (existing && guarded && !(existing.update_datetime < updateDatetime))
      return
    if (existing) {
      existing.title = title
      existing.content = content
      existing.parent_id = parentId
      existing.history = history
      existing.update_datetime = updateDatetime
      existing.deleted = deleted
      existing.server_updated_at = serverUpdatedAt
      return
    }
    documents.push({
      user_id: userId,
      id,
      title,
      content,
      parent_id: parentId,
      history,
      create_datetime: createDatetime,
      update_datetime: updateDatetime,
      deleted,
      server_updated_at: serverUpdatedAt,
    })
  }

  function applySetting(sql: string, params: unknown[]) {
    const [userId, key, value, updatedAt, serverUpdatedAt] = params as [string, string, string, number, number]
    const existing = settings.find(item => item.user_id === userId && item.key === key)
    const guarded = sql.includes(`WHERE settings.updated_at < excluded.updated_at`)
    if (existing && guarded && !(existing.updated_at < updatedAt))
      return
    if (existing) {
      existing.value = value
      existing.updated_at = updatedAt
      existing.server_updated_at = serverUpdatedAt
      return
    }
    settings.push({ user_id: userId, key, value, updated_at: updatedAt, server_updated_at: serverUpdatedAt })
  }

  return { db: db as unknown as D1Database, documents, settings }
}

function document(updateDatetime: number, content: string): SyncDocument {
  return {
    id: `doc-1`,
    title: content,
    content,
    parentId: null,
    history: [],
    createDatetime: 1,
    updateDatetime,
    deleted: false,
  }
}

describe(`pushChanges races`, () => {
  it(`keeps a document written after the freshness check`, async () => {
    for (const clientClock of [20, 50]) {
      const { db, documents } = createRaceDb({
        document: {
          user_id: `user-1`,
          id: `doc-1`,
          title: `kept`,
          content: `kept`,
          parent_id: null,
          history: `[]`,
          create_datetime: 1,
          update_datetime: 50,
          deleted: 0,
          server_updated_at: 40,
        },
      })
      documents.push({
        user_id: `user-1`,
        id: `doc-1`,
        title: `seen`,
        content: `seen`,
        parent_id: null,
        history: `[]`,
        create_datetime: 1,
        update_datetime: 10,
        deleted: 0,
        server_updated_at: 10,
      })

      await pushChanges({ DB: db } as Env, `user-1`, [document(clientClock, `stale`)], [])

      expect(documents).toHaveLength(1)
      expect(documents[0]?.content).toBe(`kept`)
      expect(documents[0]?.server_updated_at).toBe(40)
    }
  })

  it(`keeps a setting written after the freshness check`, async () => {
    for (const clientClock of [20, 50]) {
      const { db, settings } = createRaceDb({
        setting: {
          user_id: `user-1`,
          key: `locale`,
          value: JSON.stringify(`kept`),
          updated_at: 50,
          server_updated_at: 40,
        },
      })
      settings.push({
        user_id: `user-1`,
        key: `locale`,
        value: JSON.stringify(`seen`),
        updated_at: 10,
        server_updated_at: 10,
      })
      const setting: SyncSetting = { key: `locale`, value: `stale`, updatedAt: clientClock }

      await pushChanges({ DB: db } as Env, `user-1`, [], [setting])

      expect(settings).toHaveLength(1)
      expect(settings[0]?.value).toBe(JSON.stringify(`kept`))
      expect(settings[0]?.server_updated_at).toBe(40)
    }
  })
})

describe(`chunkDocumentIds`, () => {
  it(`keeps each IN chunk within D1's bound-parameter budget`, () => {
    const ids = Array.from({ length: 250 }, (_, i) => `id-${i}`)
    const chunks = chunkDocumentIds(ids)
    expect(D1_IN_ID_CHUNK).toBe(99)
    expect(chunks.every(chunk => chunk.length <= D1_IN_ID_CHUNK)).toBe(true)
    expect(chunks[0]?.length).toBe(99)
    expect(chunks.flat()).toHaveLength(250)
  })

  it(`dedupes ids before chunking`, () => {
    expect(chunkDocumentIds([`a`, `a`, `b`])).toEqual([[`a`, `b`]])
  })
})
