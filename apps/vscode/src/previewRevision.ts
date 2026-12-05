/** A preview write is current only while its panel is still the open one. */
export function isCurrentPreviewRender(
  revision: number,
  latestRevision: number,
  panelIsActive: boolean,
): boolean {
  return revision === latestRevision && panelIsActive
}
