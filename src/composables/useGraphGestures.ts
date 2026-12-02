import { ref, type Ref } from 'vue'
import type { Point } from './useForceLayout'
import type { useGraphCamera } from './useGraphCamera'

export function useGraphGestures(
  viewport: Ref<HTMLElement | undefined>,
  view: ReturnType<typeof useGraphCamera>,
  drag: (id: string, point?: Point) => void,
  activate: (id: string) => void,
) {
  const dragging = ref(false)
  const fingers = new Map<number, Point>()
  let gesture: { id: number; start: Point; origin: Point; node?: string; offset: Point; moved: boolean } | undefined
  let pinch: { midpoint: Point; distance: number } | undefined

  function local(event: PointerEvent | WheelEvent) {
    const rect = viewport.value!.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  function pinchInfo() {
    const [a, b] = fingers.values()
    if (!a || !b) return
    return { midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.hypot(a.x - b.x, a.y - b.y) }
  }

  function start(event: PointerEvent) {
    if (event.button !== 0 || (event.target as Element).closest('[data-graph-control]')) return
    view.interrupt()
    const surface = viewport.value!
    const point = local(event)
    fingers.set(event.pointerId, point)
    surface.setPointerCapture(event.pointerId)
    if (fingers.size > 1) {
      if (gesture?.moved && gesture.node) drag(gesture.node)
      gesture = undefined
      pinch = pinchInfo()
      dragging.value = true
      return
    }
    const node = (event.target as Element).closest<HTMLElement>('[data-node-id]')
    if (!node) surface.focus({ preventScroll: true })
    const rect = node?.getBoundingClientRect()
    const scale = view.camera.value.scale
    gesture = {
      id: event.pointerId, start: point, origin: { ...view.camera.value }, node: node?.dataset.nodeId,
      offset: rect ? { x: (event.clientX - rect.left - rect.width / 2) / scale, y: (event.clientY - rect.top - rect.height / 2) / scale } : { x: 0, y: 0 },
      moved: false,
    }
  }

  function move(event: PointerEvent) {
    if (!fingers.has(event.pointerId)) return
    const point = local(event)
    fingers.set(event.pointerId, point)
    if (pinch) {
      const next = pinchInfo()
      if (!next || pinch.distance < 1) return
      view.move({ x: view.camera.value.x + next.midpoint.x - pinch.midpoint.x, y: view.camera.value.y + next.midpoint.y - pinch.midpoint.y })
      view.zoom(view.camera.value.scale * next.distance / pinch.distance, next.midpoint, false)
      pinch = next
      return
    }
    if (gesture?.id !== event.pointerId) return
    const x = point.x - gesture.start.x
    const y = point.y - gesture.start.y
    if (!gesture.moved && Math.hypot(x, y) < 5) return
    gesture.moved = dragging.value = true
    if (gesture.node) {
      const world = view.worldPoint(point)
      drag(gesture.node, { x: world.x - gesture.offset.x, y: world.y - gesture.offset.y })
    } else {
      view.move({ x: gesture.origin.x + x, y: gesture.origin.y + y })
    }
  }

  function end(event: PointerEvent) {
    fingers.delete(event.pointerId)
    if (gesture?.id === event.pointerId) {
      if (gesture.node && gesture.moved) drag(gesture.node)
      if (gesture.node && !gesture.moved && event.type === 'pointerup') activate(gesture.node)
      gesture = undefined
    }
    if (!fingers.size) {
      pinch = undefined
      dragging.value = false
    }
  }

  function wheel(event: WheelEvent) {
    view.interrupt()
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1
    view.zoom(view.camera.value.scale * Math.exp(-event.deltaY * unit * .0017), local(event), false)
  }

  function keyboard(event: KeyboardEvent) {
    if (event.target !== viewport.value) return
    const shifts: Record<string, [number, number]> = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }
    const shift = shifts[event.key]
    if (shift) {
      event.preventDefault()
      view.move({ x: view.camera.value.x + shift[0], y: view.camera.value.y + shift[1] }, undefined, true)
    } else if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault()
      view.zoom(view.camera.value.scale * (event.key === '-' ? 1 / 1.2 : 1.2))
    }
  }

  return { dragging, start, move, end, wheel, keyboard }
}
