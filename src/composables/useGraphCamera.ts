import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import type { Point } from './useForceLayout'

interface Bounds { left: number; right: number; top: number; bottom: number }
type Positioned = Point & { radius: number }
const MAX = 2.25
const MIN = .14
export function useGraphCamera(viewport: Ref<HTMLElement | undefined>, world: Ref<HTMLElement | undefined>) {
  const size = ref({ width: 0, height: 0 })
  const camera = ref({ x: 0, y: 0, scale: 1 })
  const animated = ref(false)
  const transform = computed(() => `translate(${camera.value.x}px,${camera.value.y}px) scale(${camera.value.scale})`)
  const zoomLabel = computed(() => Math.round(camera.value.scale * 100) + '%')
  let observer: ResizeObserver | undefined

  function move(point: Point, scale = camera.value.scale, smooth = false) {
    animated.value = smooth
    camera.value = { ...point, scale }
  }
  function zoom(next: number, anchor: Point = { x: size.value.width / 2, y: size.value.height / 2 }, smooth = true) {
    const scale = Math.max(MIN, Math.min(MAX, next))
    const current = camera.value
    const ratio = scale / current.scale
    move({ x: anchor.x - (anchor.x - current.x) * ratio, y: anchor.y - (anchor.y - current.y) * ratio }, scale, smooth)
  }
  function bounds(nodes: Iterable<Positioned>): Bounds | undefined {
    const all = [...nodes]
    if (!all.length) return
    return {
      left: Math.min(...all.map(node => node.x - node.radius)),
      right: Math.max(...all.map(node => node.x + node.radius)),
      top: Math.min(...all.map(node => node.y - node.radius)),
      bottom: Math.max(...all.map(node => node.y + node.radius + (node.radius < 40 ? 39 : 0))),
    }
  }
  function fit(nodes: Iterable<Positioned>, smooth = true) {
    const box = bounds(nodes)
    if (!box || !size.value.width) return
    const { width, height } = size.value
    const padX = width < 600 ? 22 : 70
    const padTop = width < 600 ? 40 : 35
    const padBottom = width < 600 ? 60 : 35
    const scale = Math.max(MIN, Math.min(1, (width - padX) / (box.right - box.left), (height - padTop - padBottom) / (box.bottom - box.top)))
    move({ x: width / 2 - (box.left + box.right) * scale / 2,
      y: (height + padTop - padBottom) / 2 - (box.top + box.bottom) * scale / 2 }, scale, smooth)
  }
  function focus(point: Point, drawer: boolean, minimum = .9) {
    if (!size.value.width) return
    const drawerWidth = drawer ? document.querySelector('.topic-drawer:not(.workbench-immersive)')?.getBoundingClientRect().width ?? 520 : 0
    const width = drawer && window.innerWidth > 760 ? Math.max(size.value.width * .32, size.value.width - drawerWidth) : size.value.width
    const scale = Math.max(minimum, camera.value.scale)
    move({ x: width / 2 - point.x * scale, y: size.value.height / 2 - point.y * scale }, scale, true)
  }
  function worldPoint(point: Point): Point {
    return { x: (point.x - camera.value.x) / camera.value.scale, y: (point.y - camera.value.y) / camera.value.scale }
  }
  function interrupt() {
    if (!animated.value || !world.value) return
    const current = new DOMMatrixReadOnly(getComputedStyle(world.value).transform)
    move({ x: current.e, y: current.f }, current.a)
  }
  onMounted(() => {
    if (!viewport.value) return
    observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (!width || !height) return
      const previous = size.value
      size.value = { width, height }
      const current = camera.value
      move({ x: current.x + (width - previous.width) / 2, y: current.y + (height - previous.height) / 2 })
    })
    observer.observe(viewport.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return { size, camera, transform, animated, zoomLabel, move, zoom, fit, focus, worldPoint, interrupt }
}
