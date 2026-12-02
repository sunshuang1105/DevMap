import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

const themeKey = 'devmap.theme'
type Theme = 'light' | 'dark'

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'light' || saved === 'dark') return saved
    if (localStorage.getItem('devmap.graph.dark') === 'true') return 'dark'
  } catch { /* Use the default if storage is unavailable. */ }
  return 'light'
}

export const useTheme = defineStore('theme', () => {
  const theme = ref<Theme>(initialTheme())
  watch(theme, value => {
    document.documentElement.dataset.theme = value
    const surface = getComputedStyle(document.documentElement).getPropertyValue('--page-bg').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', surface)
  }, { immediate: true, flush: 'sync' })

  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(themeKey, theme.value) } catch { /* The current session still uses the chosen theme. */ }
  }

  return { theme, toggle }
})
