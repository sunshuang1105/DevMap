import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationLinkDatum, type SimulationNodeDatum } from 'd3-force'
import { onBeforeUnmount, shallowRef, triggerRef, watch, type ComputedRef } from 'vue'
import type { KnowledgeEdge, KnowledgeNode } from '../types/graph'
import { moduleNodeId } from '../data/graphRelations'

export const NODE_RADIUS = { root: 60, module: 46, topic: 28 }
export interface Point { x: number; y: number }
type Particle = SimulationNodeDatum & Point & {
  id: string
  type: KnowledgeNode['type']
  anchor: Point
  radius: number
}
interface Spring extends SimulationLinkDatum<Particle> {
  distance: number
  strength: number
}

const moduleSeeds: Record<string, Point> = {
  js: { x: -235, y: -94 }, async: { x: -115, y: -200 },
  html: { x: 65, y: -207 }, browser: { x: 224, y: -151 },
  vue: { x: 293, y: -13 }, react: { x: 199, y: 148 },
  tooling: { x: 28, y: 205 }, algo: { x: -170, y: 160 }, practice: { x: -304, y: 53 },
}
const compactSeeds: Record<string, Point> = {
  js: { x: -148, y: -94 }, async: { x: -150, y: -222 },
  html: { x: -2, y: -243 }, browser: { x: 143, y: -194 },
  vue: { x: 159, y: -58 }, react: { x: 146, y: 88 },
  tooling: { x: 52, y: 219 }, algo: { x: -92, y: 202 }, practice: { x: -155, y: 62 },
}

function angle(index: number) {
  return index * Math.PI * (3 - Math.sqrt(5))
}

export function useForceLayout(nodes: ComputedRef<KnowledgeNode[]>, edges: ComputedRef<KnowledgeEdge[]>, compact: ComputedRef<boolean>) {
  const particles = shallowRef(new Map<string, Particle>())
  const pinned = new Map<string, Point>()
  const collision = forceCollide<Particle>(node => node.radius + (node.type === 'topic' ? 24 : 13)).iterations(3)
  const links = forceLink<Particle, Spring>().id(node => node.id)
    .distance(link => link.distance).strength(link => link.strength)
  const simulation = forceSimulation<Particle>().stop().alphaDecay(.06).alphaMin(.016).velocityDecay(.48)
    .force('collision', collision)
    .force('repulsion', forceManyBody<Particle>().strength(node => node.type === 'topic' ? -35 : -125).distanceMax(480))
    .force('x', forceX<Particle>(node => node.anchor.x).strength(node => node.type === 'topic' ? .16 : .31))
    .force('y', forceY<Particle>(node => node.anchor.y).strength(node => node.type === 'topic' ? .16 : .31))
    .on('tick', () => triggerRef(particles))

  function moduleAnchor(id: string, index: number, count: number) {
    const a = 2 * Math.PI * (index - 1) / Math.max(count, 1) - Math.PI / 2 + Math.sin(index * 2.3) * .08
    const spread = 1 + Math.cos(index * 2.7) * .12
    const fallback = { x: Math.cos(a) * (compact.value ? 180 : count > 10 ? 345 : 290) * spread, y: Math.sin(a) * (count > 10 ? 252 : 225) * spread }
    return (compact.value ? compactSeeds : moduleSeeds)[id] ?? fallback
  }

  function overviewPositions() {
    const hubs = nodes.value.filter(node => node.type === 'root' || node.type === 'module' && node.parentId?.startsWith('root:'))
    return hubs.flatMap((node, i) => {
      if (node.type === 'topic') return []
      const point = node.type === 'root' ? { x: 0, y: 0 } : moduleAnchor(node.module.id, i, hubs.length - 1)
      return [{ ...point, radius: NODE_RADIUS[node.type] }]
    })
  }

  function layout(reset = false) {
    simulation.stop()
    if (reset) pinned.clear()
    const previous = reset ? new Map<string, Particle>() : particles.value
    const next = new Map<string, Particle>()
    const topicCounts = new Map<string, number>()
    const moduleByNode = new Map<string, string>()
    const topCount = nodes.value.filter(node => node.type === 'module' && node.parentId?.startsWith('root:')).length
    const childCounts = new Map<string, number>()
    for (const node of nodes.value) {
      if (node.type !== 'root') moduleByNode.set(node.id, node.module.id)
      if (node.type === 'topic') topicCounts.set(node.module.id, (topicCounts.get(node.module.id) ?? 0) + 1)
      if (node.type === 'module' && node.parentId?.startsWith('module:')) childCounts.set(node.parentId, (childCounts.get(node.parentId) ?? 0) + 1)
    }
    const indexes = new Map<string, number>()
    const childIndex = new Map<string, number>()
    let topIndex = 1
    nodes.value.forEach(node => {
      let anchor: Point = { x: 0, y: 0 }
      let seed = anchor
      if (node.type === 'module') {
        const parent = node.parentId && next.get(node.parentId)
        if (parent && parent.type === 'module') {
          const index = childIndex.get(parent.id) ?? 0
          childIndex.set(parent.id, index + 1)
          const outward = Math.atan2(parent.anchor.y, parent.anchor.x)
          const direction = outward + (index - ((childCounts.get(parent.id) ?? 1) - 1) / 2) * .43
          const distance = topicCounts.has(node.module.id) ? 235 : 170
          anchor = seed = { x: parent.anchor.x + Math.cos(direction) * distance, y: parent.anchor.y + Math.sin(direction) * distance }
        } else {
          const base = moduleAnchor(node.module.id, topIndex++, topCount)
          const factor = topicCounts.has(node.module.id) ? 1.32 : 1
          anchor = seed = { x: base.x * factor, y: base.y * factor }
        }
      }
      if (node.type === 'topic') {
        const parent = next.get(moduleNodeId(node.module.id))!
        const distance = Math.hypot(parent.anchor.x, parent.anchor.y) || 1
        const apart = 90 + Math.sqrt(topicCounts.get(node.module.id)!) * 15
        anchor = { x: parent.anchor.x * (1 + apart / distance), y: parent.anchor.y * (1 + apart / distance) }
        const count = indexes.get(node.module.id) ?? 0
        indexes.set(node.module.id, count + 1)
        const spread = Math.sqrt(count + 1) * 32
        seed = { x: anchor.x + Math.cos(angle(count)) * spread, y: anchor.y + Math.sin(angle(count)) * spread }
      }
      const old = previous.get(node.id)
      const pin = pinned.get(node.id)
      next.set(node.id, { id: node.id, type: node.type, anchor, radius: NODE_RADIUS[node.type],
        x: pin?.x ?? old?.x ?? seed.x, y: pin?.y ?? old?.y ?? seed.y, fx: pin?.x, fy: pin?.y, vx: 0, vy: 0 })
    })
    // 筛掉无效端点。显示筛选只影响绘制，力模型使用同一批可见节点的真实关系。
    const springs: Spring[] = edges.value.flatMap(edge => {
      const source = next.get(edge.source)
      const target = next.get(edge.target)
      if (!source || !target) return []
      if (edge.type === 'BELONGS_TO') {
        const distance = source.type === 'module' ? Math.hypot(source.anchor.x - target.anchor.x, source.anchor.y - target.anchor.y) : 156
        return [{ source, target, distance, strength: source.type === 'module' ? .34 : .16 }]
      }
      const sameModule = moduleByNode.get(edge.source) === moduleByNode.get(edge.target)
      return [{ source, target, distance: sameModule ? 115 : 295, strength: sameModule ? .14 : .026 }]
    })
    links.links([])
    simulation.nodes([...next.values()]).force('links', links)
    links.links(springs)
    const noTopics = !topicCounts.size
    simulation.alphaTarget(0).alpha(reset ? 1 : .85).tick(noTopics ? 88 : next.size > 250 ? 36 : 110)
    particles.value = next
    if (next.size > 250) simulation.alpha(.14).restart()
  }

  watch([() => nodes.value.map(node => node.id).join('|'), compact],
    ([, narrow], previous) => layout(previous[1] !== undefined && previous[1] !== narrow), { immediate: true })

  function drag(id: string, point?: Point) {
    const node = particles.value.get(id)
    if (!node) return
    if (point) {
      node.x = node.fx = point.x
      node.y = node.fy = point.y
      triggerRef(particles)
      simulation.alpha(Math.max(simulation.alpha(), .2)).alphaTarget(.16).restart()
    } else {
      pinned.set(id, { x: node.x, y: node.y })
      simulation.alphaTarget(0)
    }
  }

  onBeforeUnmount(() => { simulation.stop() })
  return { particles, layout, drag, overviewPositions }
}
