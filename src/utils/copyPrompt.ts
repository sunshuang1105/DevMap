export async function copyPrompt(text: string, editor?: HTMLTextAreaElement): Promise<boolean> {
  try {
    if (window.isSecureContext && typeof navigator.clipboard?.writeText === 'function') {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Try the browser's selection-based copy if clipboard access was denied.
  }

  if (editor && (!editor.isConnected || editor.value !== text)) return false
  const previousFocus = document.activeElement
  const target = editor ?? document.createElement('textarea')
  if (!editor) {
    target.value = text
    target.tabIndex = -1
    target.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none'
    const container = document.fullscreenElement ?? document.body
    container.append(target)
  }
  const { selectionStart, selectionEnd, selectionDirection } = target
  target.focus({ preventScroll: true })
  target.select()
  let copied = false
  try {
    copied = document.execCommand?.('copy') ?? false
  } catch {
    // Leave the text selected for manual copy.
  }
  if (!editor) target.remove()
  else if (copied) editor.setSelectionRange(selectionStart, selectionEnd, selectionDirection)
  if ((!editor || copied) && previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
  return copied
}
