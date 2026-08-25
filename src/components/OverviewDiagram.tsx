import { useId, useMemo, useState } from "react";
import type { DiagramTier, DiagramNodeData } from "../lib/diagram-types";
import { NODE_WIDTH, NODE_HEIGHT, CANVAS_PADDING } from "../lib/diagram-constants";
import DiagramNode from "./DiagramNode";
import DiagramEdge from "./DiagramEdge";
import NodeDetail from "./NodeDetail";

/** Computes a viewBox that fits every node's full box extent, so nothing near the edges gets clipped. */
function computeViewBox(nodes: DiagramNodeData[]) {
  const halfW = NODE_WIDTH / 2 + CANVAS_PADDING;
  const halfH = NODE_HEIGHT / 2 + CANVAS_PADDING;
  const minX = Math.min(...nodes.map((n) => n.x)) - halfW;
  const maxX = Math.max(...nodes.map((n) => n.x)) + halfW;
  const minY = Math.min(...nodes.map((n) => n.y)) - halfH;
  const maxY = Math.max(...nodes.map((n) => n.y)) + halfH;
  return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;
}

type Props = {
  config: DiagramTier;
  accent: string;
  accentGlow: string;
};

/** Single, untiered interactive diagram — used for a one-shot system overview rather than a basic/scaled/advanced progression. */
export default function OverviewDiagram({ config, accent, accentGlow }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const markerId = useId().replace(/:/g, "");

  const nodeMap = useMemo(() => new Map(config.nodes.map((n) => [n.id, n])), [config]);
  const selectedNode = selectedId ? nodeMap.get(selectedId) ?? null : null;
  const viewBox = useMemo(() => computeViewBox(config.nodes), [config]);

  return (
    <div className="overview-diagram">
      <div className="canvas-frame">
        <svg viewBox={viewBox} className="svg" role="group" aria-label="System overview diagram">
          <defs>
            <marker
              id={`arrow-${markerId}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={accent} />
            </marker>
          </defs>
          {config.edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;
            const isActive = selectedId !== null && (edge.from === selectedId || edge.to === selectedId);
            return (
              <DiagramEdge
                key={`${edge.from}-${edge.to}`}
                from={from}
                to={to}
                accent={accent}
                active={isActive}
                markerId={`arrow-${markerId}`}
              />
            );
          })}
          {config.nodes.map((node) => (
            <DiagramNode
              key={node.id}
              node={node}
              accent={accent}
              accentGlow={accentGlow}
              isHovered={hoveredId === node.id}
              isSelected={selectedId === node.id}
              onHover={setHoveredId}
              onSelect={(id) => setSelectedId(id === selectedId ? null : id)}
            />
          ))}
        </svg>
      </div>
      <NodeDetail node={selectedNode} accent={accent} onClose={() => setSelectedId(null)} />
      <p className="hint">Click a component to see its role in this flow.</p>

      <style>{`
        .overview-diagram {
          margin-bottom: var(--space-6);
        }
        .canvas-frame {
          overflow: hidden;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-card);
        }
        .svg {
          display: block;
          width: 100%;
          height: auto;
        }
        .hint {
          margin-top: var(--space-3);
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          font-family: var(--font-mono);
        }
      `}</style>
    </div>
  );
}
