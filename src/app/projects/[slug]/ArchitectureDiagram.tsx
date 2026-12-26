'use client';

import { useMemo, useState } from 'react';
import type { ArchNodeKind, ProjectArchitecture } from '@/content/project-architectures';
import './architecture.css';

const KIND_LABELS: Record<ArchNodeKind, string> = {
  input: 'Input',
  ui: 'Interface',
  api: 'API',
  agent: 'AI Agent',
  logic: 'Logic',
  model: 'Model / LLM',
  store: 'Storage',
  gate: 'Gate / Validator',
  output: 'Output'
};

export function ArchitectureDiagram({ architecture }: { architecture: ProjectArchitecture }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const activeId = hoveredId ?? pinnedId;

  const { nodeMap, connectedNodes, connectedEdges, incoming, outgoing } = useMemo(() => {
    const map = new Map(architecture.nodes.map(n => [n.id, n]));
    const nodes = new Set<string>();
    const edges = new Set<string>();
    const inc: string[] = [];
    const out: string[] = [];

    if (activeId) {
      nodes.add(activeId);
      for (const edge of architecture.edges) {
        if (edge.from === activeId) {
          edges.add(edge.id);
          nodes.add(edge.to);
          const target = map.get(edge.to);
          if (target) out.push(target.label + (edge.label ? ` (${edge.label})` : ''));
        } else if (edge.to === activeId) {
          edges.add(edge.id);
          nodes.add(edge.from);
          const src = map.get(edge.from);
          if (src) inc.push(src.label + (edge.label ? ` (${edge.label})` : ''));
        }
      }
    }
    return { nodeMap: map, connectedNodes: nodes, connectedEdges: edges, incoming: inc, outgoing: out };
  }, [activeId, architecture]);

  const activeNode = activeId ? nodeMap.get(activeId) ?? null : null;
  const [vw, vh] = architecture.viewBox;
  const markerId = `arch-arrow-${architecture.slug}`;
  const markerActiveId = `arch-arrow-active-${architecture.slug}`;

  return (
    <div
      className="arch-wrap"
      data-reveal
      onKeyDown={e => {
        if (e.key === 'Escape') {
          setPinnedId(null);
          setHoveredId(null);
        }
      }}
    >
      <div className="arch-head">
        <div>
          <p className="arch-eyebrow">
            {architecture.repoStatus === 'public-verified'
              ? 'REPOSITORY-VERIFIED ARCHITECTURE'
              : 'CASE-STUDY ARCHITECTURE · PRIVATE REPOSITORY'}
          </p>
          <h3 className="arch-title">{architecture.title}</h3>
        </div>
        <div className="arch-head-right">
          <span className="arch-pattern">{architecture.pattern}</span>
          {pinnedId && (
            <button
              type="button"
              className="arch-reset"
              onClick={() => {
                setPinnedId(null);
                setHoveredId(null);
              }}
            >
              Reset ×
            </button>
          )}
        </div>
      </div>

      <p className="arch-scroll-hint">Scroll horizontally to explore the full diagram →</p>

      <div className="arch-canvas-scroll" role="region" aria-label={`${architecture.title} interactive diagram`}>
        <svg
          className={`arch-svg${activeId ? ' has-focus' : ''}`}
          viewBox={`0 0 ${vw} ${vh}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#5e6862" />
            </marker>
            <marker id={markerActiveId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#1b2220" />
            </marker>
          </defs>

          {/* Architectural layered zones */}
          {architecture.layers.map(layer => (
            <g key={layer.id} className="arch-layer">
              <rect x={layer.x} y={layer.y} width={layer.w} height={layer.h} rx="6" />
              <text x={layer.x + 18} y={layer.y + 24}>
                {layer.label}
              </text>
            </g>
          ))}

          {/* Edges */}
          {architecture.edges.map(edge => {
            const isActive = connectedEdges.has(edge.id);
            return (
              <g key={edge.id} className={`arch-edge${isActive ? ' is-active' : ''}${edge.style === 'dashed' ? ' is-dashed' : ''}${edge.style === 'loop' ? ' is-loop' : ''}`}>
                <path
                  d={edge.path}
                  fill="none"
                  markerEnd={`url(#${isActive ? markerActiveId : markerId})`}
                />
                {edge.label && edge.labelPos && (
                  <g className="arch-edge-label">
                    <text x={edge.labelPos[0]} y={edge.labelPos[1]} textAnchor="middle">
                      {edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {architecture.nodes.map(node => {
            const isActive = activeId === node.id;
            const isConnected = connectedNodes.has(node.id);
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={pinnedId === node.id}
                aria-label={`${node.label}: ${node.sublabel}. ${node.detail}`}
                className={`arch-node kind-${node.kind}${isActive ? ' is-selected' : ''}${isConnected ? ' is-connected' : ''}`}
                onPointerEnter={() => setHoveredId(prev => (prev === node.id ? prev : node.id))}
                onPointerLeave={() => setHoveredId(prev => (prev === node.id ? null : prev))}
                onFocus={() => setHoveredId(prev => (prev === node.id ? prev : node.id))}
                onBlur={() => setHoveredId(prev => (prev === node.id ? null : prev))}
                onClick={() => setPinnedId(prev => (prev === node.id ? null : node.id))}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPinnedId(prev => (prev === node.id ? null : node.id));
                  }
                }}
              >
                <rect className="arch-node-bg" x={node.x} y={node.y} width={node.w} height={node.h} rx="6" />
                <rect className="arch-node-bar" x={node.x} y={node.y} width="5" height={node.h} rx="2" />
                <text className="arch-node-label" x={node.x + 16} y={node.y + Math.round(node.h * 0.42)}>
                  {node.label}
                </text>
                <text className="arch-node-sub" x={node.x + 16} y={node.y + Math.round(node.h * 0.73)}>
                  {node.sublabel}
                </text>
                <rect className="arch-node-hit" x={node.x} y={node.y} width={node.w} height={node.h} rx="6" />
              </g>
            );
          })}
        </svg>
      </div>

      <ul className="arch-legend" aria-label="Component types">
        {(['input', 'ui', 'api', 'agent', 'model', 'logic', 'store', 'gate', 'output'] as ArchNodeKind[]).map(kind => (
          <li key={kind}>
            <i className={`kind-${kind}`} aria-hidden="true" />
            <span>{KIND_LABELS[kind]}</span>
          </li>
        ))}
      </ul>

      {/* Component Inspector Panel */}
      <div className="arch-inspector" aria-live="polite">
        {activeNode ? (
          <>
            <div className="arch-inspector-top">
              <span className={`arch-badge kind-${activeNode.kind}`}>{KIND_LABELS[activeNode.kind]}</span>
              <strong>{activeNode.label}</strong>
              <span className="arch-tech">{activeNode.tech}</span>
              {activeNode.source && <span className="arch-source">{activeNode.source}</span>}
            </div>
            <p className="arch-detail">{activeNode.detail}</p>
            {(incoming.length > 0 || outgoing.length > 0) && (
              <div className="arch-flows">
                {incoming.length > 0 && (
                  <span>
                    <b>← From:</b> {incoming.join(' · ')}
                  </span>
                )}
                {outgoing.length > 0 && (
                  <span>
                    <b>→ To:</b> {outgoing.join(' · ')}
                  </span>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="arch-hint">
            Hover, tap, or focus any component above to highlight its data flow, module path, and technical role.
          </p>
        )}
      </div>
    </div>
  );
}
