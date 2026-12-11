/**
 * `DataTransferItemList` is not an array: `Array.isArray` is false and it has
 * no `filter`, so treating it as an array drops every file.
 */
export function fileItemsFromDrop<T extends { kind: string }>(
  dataTransfer: { items?: ArrayLike<T> & Iterable<T> } | null,
): T[] {
  const items = dataTransfer?.items
  if (items == null)
    return []
  return Array.from(items).filter(item => item.kind === `file`)
}

interface DroppedItem {
  kind: string
  getAsFile?: () => File | null
  // Not in the TypeScript DOM lib this project type-checks against.
  getAsFileSystemHandle?: () => Promise<{ kind: string } | null>
}

/**
 * Read every file and start every handle request before the first await.
 * A drop callback that waits first can lose the later files.
 */
export function captureDroppedFiles<T extends DroppedItem>(
  dataTransfer: { items?: ArrayLike<T> & Iterable<T> } | null,
): { file: File | null, handle: Promise<{ kind: string } | null> }[] {
  return fileItemsFromDrop(dataTransfer).map(item => ({
    file: item.getAsFile?.() ?? null,
    handle: item.getAsFileSystemHandle?.() ?? Promise.resolve(null),
  }))
}

/**
 * Chromium can expose a dropped directory as a File with an empty type.
 * The filesystem handle is what says it is a directory.
 */
export function droppedEntryKind(entry: {
  file: File | null
  handle: { kind: string } | null
}): `directory` | `file` | `empty` {
  if (entry.handle?.kind === `directory`)
    return `directory`
  if (entry.handle?.kind === `file` || entry.file)
    return `file`
  return `empty`
}
