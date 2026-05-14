'use client'

import { useMemo } from 'react'
import ReactFlow, {
  Node, Edge, Background, Controls, MiniMap,
  useNodesState, useEdgesState,
  BackgroundVariant, Handle, Position,
} from 'reactflow'
import 'reactflow/dist/style.css'

interface MindMapNode {
  id: string
  label: string
  children?: MindMapNode[]
}

// ── Layout builder ───────────────────────────────────────────
function buildGraph(
  node: MindMapNode,
  nodes: Node[],
  edges: Edge[],
  x = 0, y = 0, level = 0
) {
  const W = 200
  const xGap = 260
  const yGap = 90

  nodes.push({
    id: node.id,
    position: { x, y },
    data: { label: node.label, level },
    type: 'mindNode',
  })

  const children = node.children ?? []
  if (!children.length) return

  const totalH = (children.length - 1) * yGap
  const startY  = y - totalH / 2

  children.forEach((child, i) => {
    const cx = x + xGap
    const cy = startY + i * yGap
    edges.push({
      id: `e-${node.id}-${child.id}`,
      source: node.id, target: child.id,
      type: 'smoothstep',
      style: { stroke: 'rgba(99,102,241,0.4)', strokeWidth: 1.5 },
    })
    buildGraph(child, nodes, edges, cx, cy, level + 1)
  })
}

// ── Custom node ──────────────────────────────────────────────
const BG = [
  'linear-gradient(135deg,#4f46e5,#7c3aed)',  // root
  'linear-gradient(135deg,#1e1b4b,#312e81)',  // L1
  '#141820',                                  // L2+
]
const FONT_SIZE   = [13, 11, 10]
const FONT_WEIGHT = [700, 600, 400]

function MindNode({ data }: { data: { label: string; level: number } }) {
  const lvl = Math.min(data.level, BG.length - 1)
  return (
    <div style={{
      background: BG[lvl],
      borderRadius: 10,
      padding: '7px 14px',
      fontSize: FONT_SIZE[lvl],
      fontWeight: FONT_WEIGHT[lvl],
      color: '#f1f5f9',
      border: `1px solid ${lvl === 0 ? 'rgba(99,102,241,0.6)' : 'rgba(148,163,184,0.1)'}`,
      boxShadow: lvl === 0 ? '0 0 24px rgba(99,102,241,0.35)' : '0 2px 8px rgba(0,0,0,0.4)',
      maxWidth: 190,
      textAlign: 'center',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      cursor: 'default',
      userSelect: 'none',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <Handle type="target" position={Position.Left}  style={{ opacity: 0, pointerEvents: 'none' }} />
      {data.label}
      <Handle type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: 'none' }} />
    </div>
  )
}

const nodeTypes = { mindNode: MindNode }

// ── Export ───────────────────────────────────────────────────
export default function MindMapView({ mindMap }: { mindMap: MindMapNode }) {
  const { initialNodes, initialEdges } = useMemo(() => {
    const ns: Node[] = [], es: Edge[] = []
    buildGraph(mindMap, ns, es)
    return { initialNodes: ns, initialEdges: es }
  }, [mindMap])

  const [nodes, , onNodesChange] = useNodesState(initialNodes)
  const [edges, , onEdgesChange] = useEdgesState(initialEdges)

  return (
    <ReactFlow
      nodes={nodes} edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      nodeTypes={nodeTypes}
      fitView fitViewOptions={{ padding: 0.3 }}
      minZoom={0.15} maxZoom={2.5}
      proOptions={{ hideAttribution: true }}
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={28} size={1.2}
        color="rgba(148,163,184,0.08)"
      />
      <Controls showInteractive={false} />
      <MiniMap
        nodeColor={n => n.data?.level === 0 ? '#6366f1' : '#1e1b4b'}
        maskColor="rgba(10,12,18,0.7)"
      />
    </ReactFlow>
  )
}
