import { useEffect, useId, useState } from 'react'
import { prerequisites } from './data'

const edges = Object.entries(prerequisites).flatMap(([to, sources]) =>
  sources.map(from => ({ from, to }))
)

function reachable(start, links) {
  const visited = new Set()
  const pending = [...(links[start] ?? [])]
  while (pending.length) {
    const code = pending.pop()
    if (code === start || visited.has(code)) continue
    visited.add(code)
    pending.push(...(links[code] ?? []))
  }
  return visited
}

const dependentCodes = {}
for (const { from, to } of edges) {
  (dependentCodes[from] ??= []).push(to)
}

export function getMeshRoute(selected) {
  return {
    before: reachable(selected, prerequisites),
    after: reachable(selected, dependentCodes),
  }
}

export default function MeshConnections({ mesh, selected, before, after, filter }) {
  const marker = useId()
  const [paths, setPaths] = useState([])

  useEffect(() => {
    const container = mesh.current
    const cards = new Map(Array.from(container.querySelectorAll('[data-unit]'), card => [card.dataset.unit, card]))
    function measure() {
      if (!container.clientWidth) return
      const bounds = container.getBoundingClientRect()
      const x = container.scrollLeft - bounds.left - container.clientLeft
      const y = container.scrollTop - bounds.top - container.clientTop
      setPaths(edges.map(edge => {
        const from = cards.get(edge.from).getBoundingClientRect()
        const to = cards.get(edge.to).getBoundingClientRect()
        const start = from.right + x
        const end = to.left + x
        const startY = from.top + from.height / 2 + y
        const endY = to.top + to.height / 2 + y
        const middle = (start + end) / 2
        return { ...edge, d: `M ${start} ${startY} C ${middle} ${startY}, ${middle} ${endY}, ${end} ${endY}` }
      }))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    cards.forEach(card => observer.observe(card))
    return () => observer.disconnect()
  }, [mesh])

  return (
    <svg className="mesh-connections" aria-hidden="true" width="1" height="1">
      <defs>
        <marker id={marker} markerWidth="6" markerHeight="6" refX="6" refY="3" orient="auto">
          <path d="M 0 0 L 6 3 L 0 6 Z" fill="context-stroke" />
        </marker>
      </defs>
      {paths.map(({ from, to, d }) => {
        const incoming = before.has(from) && (before.has(to) || to === selected)
        const outgoing = after.has(to) && (after.has(from) || from === selected)
        const state = incoming || outgoing ? 'active' : selected || filter ? 'muted' : 'default'
        return <path key={`${from}-${to}`} d={d} markerEnd={`url(#${marker})`} data-connection={state} />
      })}
    </svg>
  )
}
