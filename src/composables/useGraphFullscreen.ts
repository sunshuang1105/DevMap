import { onBeforeUnmount, onMounted, shallowRef, type Ref } from 'vue'

export const graphFullscreenTarget = shallowRef<HTMLElement>()

export function useGraphFullscreen(workspace: Ref<HTMLElement | undefined>) {
  function sync() {
    graphFullscreenTarget.value = document.fullscreenElement === workspace.value ? workspace.value : undefined
  }

  async function toggleFullscreen() {
    const element = workspace.value
    if (!element) return
    if (graphFullscreenTarget.value === element) {
      if (document.fullscreenElement === element) await document.exitFullscreen()
      else graphFullscreenTarget.value = undefined
      return
    }
    try {
      if (!element.requestFullscreen) throw new Error('Fullscreen API unavailable')
      await element.requestFullscreen()
      sync()
    } catch {
      graphFullscreenTarget.value = element
    }
  }

  onMounted(() => document.addEventListener('fullscreenchange', sync))
  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', sync)
    if (document.fullscreenElement === workspace.value) void document.exitFullscreen()
    if (graphFullscreenTarget.value === workspace.value) graphFullscreenTarget.value = undefined
  })
  return { graphFullscreenTarget, toggleFullscreen }
}
