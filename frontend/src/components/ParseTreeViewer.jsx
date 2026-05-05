import { useCallback } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// ── Color map per node type ───────────────────────────────────────────────────
const TYPE_STYLES = {
  AssignmentStatement: { bg: '#7c3aed', border: '#a78bfa' },
  BinaryExpression:    { bg: '#1d4ed8', border: '#60a5fa' },
  Identifier:          { bg: '#065f46', border: '#34d399' },
  NumberLiteral:       { bg: '#92400e', border: '#fbbf24' },
  GroupExpression:     { bg: '#0e7490', border: '#22d3ee' },
  Error:               { bg: '#991b1b', border: '#f87171' },
};

// ── Custom Node — MUST include <Handle> for edges to render ──────────────────
function CompilerNode({ data }) {
  const style = TYPE_STYLES[data.nodeType] || { bg: '#1e293b', border: '#64748b' };

  return (
    <div
      style={{
        background: style.bg,
        border: `2px solid ${style.border}`,
        borderRadius: '12px',
        padding: '8px 16px',
        minWidth: '90px',
        textAlign: 'center',
        color: '#fff',
        boxShadow: `0 4px 20px ${style.bg}88`,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Top handle — receives edges from parent */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: style.border, width: 8, height: 8, border: 'none' }}
      />

      <div style={{ fontSize: '10px', opacity: 0.65, fontWeight: 600, marginBottom: 2 }}>
        {data.nodeType}
      </div>
      <div style={{ fontSize: '14px', fontWeight: 700 }}>{data.label}</div>

      {/* Bottom handle — sends edges to children */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: style.border, width: 8, height: 8, border: 'none' }}
      />
    </div>
  );
}

const NODE_TYPES = { compilerNode: CompilerNode };

// ── Tree Layout (proper subtree-width calculation) ────────────────────────────
const NODE_W   = 160;   // horizontal space per leaf
const LEVEL_H  = 110;   // vertical gap between levels

/** Count number of leaf nodes in subtree (determines width needed) */
function subtreeWidth(node) {
  if (!node.children || node.children.length === 0) return 1;
  return node.children.reduce((sum, child) => sum + subtreeWidth(child), 0);
}

/**
 * Recursively positions each node by centering it over its children's span.
 * Returns the right edge X of the subtree so siblings don't overlap.
 */
function layoutTree(node, xOffset, depth, nodes, edges, parentId) {
  const nodeId = node.id;
  const width  = subtreeWidth(node) * NODE_W;

  // x = center of the total width allocated to this subtree
  const x = xOffset + width / 2 - NODE_W / 2;
  const y = depth * LEVEL_H;

  nodes.push({
    id:   nodeId,
    type: 'compilerNode',
    position: { x, y },
    data: { label: node.label, nodeType: node.type },
  });

  if (parentId) {
    edges.push({
      id:     `e-${parentId}-${nodeId}`,
      source: parentId,
      target: nodeId,
      type:   'smoothstep',
      style:  { stroke: '#818cf8', strokeWidth: 2.5 },
      markerEnd: { type: 'arrowclosed', color: '#818cf8', width: 16, height: 16 },
    });
  }

  // Layout children left-to-right
  let cursor = xOffset;
  for (const child of node.children || []) {
    const childWidth = subtreeWidth(child) * NODE_W;
    layoutTree(child, cursor, depth + 1, nodes, edges, nodeId);
    cursor += childWidth;
  }
}

function buildFlowData(tree) {
  const nodes = [];
  const edges = [];
  layoutTree(tree, 0, 0, nodes, edges, null);
  return { nodes, edges };
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function ParseTreeViewer({ graph }) {
  const { nodes: initNodes, edges: initEdges } = buildFlowData(graph);

  const [nodes, , onNodesChange] = useNodesState(initNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initEdges);
  const onConnect = useCallback((p) => setEdges((e) => addEdge(p, e)), [setEdges]);

  return (
    <div style={{ width: '100%', height: 480, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Controls />
        <MiniMap
          nodeColor={(n) => TYPE_STYLES[n.data?.nodeType]?.bg || '#334155'}
          style={{ background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
        />
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color="#334155"
        />
      </ReactFlow>
    </div>
  );
}
