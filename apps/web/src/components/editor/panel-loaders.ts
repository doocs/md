export const loadPostSliderPanel = () => import('./post-slider/index.vue')
export const loadFolderSourcePanel = () => import('./folder-source-panel/index.vue')
export const loadCssEditor = () => import('./CssEditor.vue')
export const loadRightSlider = () => import('./RightSlider.vue')
export const loadEmojiManagerPanel = () => import('./emoji/EmojiManagerPanel.vue')

let sidePanelsPreload: Promise<unknown> | null = null

export function preloadSidePanels() {
  sidePanelsPreload ??= Promise.allSettled([
    loadPostSliderPanel(),
    loadFolderSourcePanel(),
    loadCssEditor(),
    loadRightSlider(),
    loadEmojiManagerPanel(),
  ])
  return sidePanelsPreload
}
