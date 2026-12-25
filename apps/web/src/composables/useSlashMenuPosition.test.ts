// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useSlashMenuPosition } from './useSlashMenuPosition'

describe(`useSlashMenuPosition`, () => {
  it(`positions the menu on mount when it is already visible`, async () => {
    const container = document.createElement(`div`)
    Object.defineProperty(container, `getBoundingClientRect`, {
      value: () => ({
        left: 100,
        top: 50,
        width: 400,
        height: 500,
        right: 500,
        bottom: 550,
        x: 100,
        y: 50,
        toJSON: () => {},
      }),
    })
    document.body.appendChild(container)

    const scope = effectScope()
    const adjustedPosition = scope.run(() => {
      const { adjustedPosition } = useSlashMenuPosition({
        visible: ref(true),
        position: ref({ x: 180, y: 220, top: 200 }),
        filter: ref(``),
        containerEl: ref<HTMLElement | null>(container),
        menuRef: ref<HTMLElement | null>(null),
        isFiltering: ref(false),
      })
      return adjustedPosition
    })!

    await nextTick()
    await nextTick()

    expect(adjustedPosition.value.x).toBeGreaterThan(0)
    expect(adjustedPosition.value.y).toBeGreaterThan(0)

    scope.stop()
    container.remove()
  })
})
