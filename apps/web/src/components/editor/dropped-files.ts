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
