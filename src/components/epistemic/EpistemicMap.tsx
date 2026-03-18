import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { EPISTEMIC_ACTS } from '../../data/epistemic';
import type { EpistemicAct } from '../../data/epistemic';

// ── Layout constants ──────────────────────────────────────────────────────────
const ASPECT_W = 680;
const ASPECT_H = 558;
const ASPECT_RATIO = ASPECT_H / ASPECT_W; // ~0.82

// Center at 50% wide, ~48% tall
const CX_FRAC = 0.50;
const CY_FRAC = 0.48;

// Axes use 70% of available space per side
const SCALE_FRAC = 0.35; // half of 70%

// Harm arc radius in absolute px at reference width 680
const ARC_R_REF = 175;

// ── Color helpers ─────────────────────────────────────────────────────────────
const COLOR_NEW = '#BA7517';
const COLOR_HARMFUL = '#D85A30';
const COLOR_TL = '#993C1D'; // top-left
const COLOR_TR = '#0F6E56'; // top-right
const COLOR_BL = '#534AB7'; // bottom-left
const COLOR_BR = '#185FA5'; // bottom-right

function nodeColor(act: EpistemicAct): string {
  if (act.isNew) return COLOR_NEW;
  if (act.isHarmful) return COLOR_HARMFUL;
  if (act.nx <= 0 && act.ny >= 0) return COLOR_TL;
  if (act.nx > 0 && act.ny >= 0) return COLOR_TR;
  if (act.nx <= 0 && act.ny < 0) return COLOR_BL;
  return COLOR_BR;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function EpistemicMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedAct, setSelectedAct] = useState<EpistemicAct | null>(null);
  const [svgWidth, setSvgWidth] = useState(680);

  // Responsive width via ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      if (w > 0) setSvgWidth(w);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleNodeClick = useCallback(
    (act: EpistemicAct) => {
      setSelectedAct((prev) => (prev?.id === act.id ? null : act));
    },
    []
  );

  // ── D3 render ───────────────────────────────────────────────────────────────
  useEffect(() => {
    const svg = d3.select(svgRef.current!);
    svg.selectAll('*').remove();

    const W = svgWidth;
    const H = Math.round(W * ASPECT_RATIO);
    const cx = W * CX_FRAC;
    const cy = H * CY_FRAC;
    const scaleX = W * SCALE_FRAC;
    const scaleY = H * SCALE_FRAC;
    const arcR = (ARC_R_REF / ASPECT_W) * W;

    svg.attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H);

    // ── Arrow marker defs ────────────────────────────────────────────────────
    const defs = svg.append('defs');

    const makeArrow = (id: string, color: string) => {
      defs
        .append('marker')
        .attr('id', id)
        .attr('viewBox', '0 -4 8 8')
        .attr('refX', 7)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-4L8,0L0,4')
        .attr('fill', color);
    };

    const axisColor = 'rgba(255,255,255,0.3)';
    makeArrow('arrow-right', axisColor);
    makeArrow('arrow-left', axisColor);
    makeArrow('arrow-up', axisColor);
    makeArrow('arrow-down', axisColor);

    // ── Quadrant fills ───────────────────────────────────────────────────────
    const quadrants = [
      { x: 0, y: 0, w: cx, h: cy, fill: '#E24B4A', opacity: 0.04 },         // top-left
      { x: cx, y: 0, w: W - cx, h: cy, fill: '#1D9E75', opacity: 0.03 },    // top-right
      { x: 0, y: cy, w: cx, h: H - cy, fill: '#7F77DD', opacity: 0.03 },    // bottom-left
      { x: cx, y: cy, w: W - cx, h: H - cy, fill: '#378ADD', opacity: 0.025 }, // bottom-right
    ];

    const bgGroup = svg.append('g').attr('class', 'quadrant-fills');
    quadrants.forEach((q) => {
      bgGroup
        .append('rect')
        .attr('x', q.x)
        .attr('y', q.y)
        .attr('width', q.w)
        .attr('height', q.h)
        .attr('fill', q.fill)
        .attr('opacity', q.opacity);
    });

    // ── Responsive scale factor ──────────────────────────────────────────────
    const s = W / ASPECT_W; // 1.0 at reference, <1 on mobile

    // ── Quadrant corner labels ───────────────────────────────────────────────
    const monoFont = "'JetBrains Mono', monospace";
    const labelMuted = '#6b6760';
    const cornerPad = Math.max(6, 10 * s);
    const cornerFontSize = Math.max(6, 8.5 * s);

    const cornerLabels = [
      { text: 'INTENTIONAL · FALSE', x: cornerPad, y: cornerPad + cornerFontSize, anchor: 'start' },
      { text: 'INTENTIONAL · TRUE', x: W - cornerPad, y: cornerPad + cornerFontSize, anchor: 'end' },
      { text: 'UNINTENTIONAL · FALSE', x: cornerPad, y: H - cornerPad, anchor: 'start' },
      { text: 'UNINTENTIONAL · TRUE', x: W - cornerPad, y: H - cornerPad, anchor: 'end' },
    ];

    const cornerGroup = svg.append('g').attr('class', 'corner-labels');
    cornerLabels.forEach((cl) => {
      cornerGroup
        .append('text')
        .attr('x', cl.x)
        .attr('y', cl.y)
        .attr('text-anchor', cl.anchor)
        .attr('fill', labelMuted)
        .attr('font-family', monoFont)
        .attr('font-size', cornerFontSize)
        .attr('letter-spacing', '0.08em')
        .text(cl.text);
    });

    // ── Axes ─────────────────────────────────────────────────────────────────
    const axisGroup = svg.append('g').attr('class', 'axes');
    const axisExtend = 14; // extra px beyond scale for arrow tip room

    // X axis
    axisGroup
      .append('line')
      .attr('x1', cx - scaleX - axisExtend)
      .attr('y1', cy)
      .attr('x2', cx + scaleX + axisExtend)
      .attr('y2', cy)
      .attr('stroke', axisColor)
      .attr('stroke-width', 1)
      .attr('marker-end', 'url(#arrow-right)')
      .attr('marker-start', 'url(#arrow-left)');

    // Y axis
    axisGroup
      .append('line')
      .attr('x1', cx)
      .attr('y1', cy + scaleY + axisExtend)
      .attr('x2', cx)
      .attr('y2', cy - scaleY - axisExtend)
      .attr('stroke', axisColor)
      .attr('stroke-width', 1)
      .attr('marker-end', 'url(#arrow-up)')
      .attr('marker-start', 'url(#arrow-down)');

    // Axis end labels
    const axisLabelColor = '#a09b8c';
    const axisLabelSize = Math.max(7, 10.5 * s);
    const axisLabelOffset = axisExtend + 6;

    const axisLabels = [
      { text: 'Fictitious / False', x: cx - scaleX - axisLabelOffset, y: cy, anchor: 'end', baseline: 'middle' },
      { text: 'Factual / True', x: cx + scaleX + axisLabelOffset, y: cy, anchor: 'start', baseline: 'middle' },
      { text: 'Conscious / Intentional', x: cx, y: cy - scaleY - axisLabelOffset, anchor: 'middle', baseline: 'auto' },
      { text: 'Unconscious / Unintentional', x: cx, y: cy + scaleY + axisLabelOffset + axisLabelSize, anchor: 'middle', baseline: 'auto' },
    ];

    axisLabels.forEach((al) => {
      axisGroup
        .append('text')
        .attr('x', al.x)
        .attr('y', al.y)
        .attr('text-anchor', al.anchor)
        .attr('dominant-baseline', al.baseline)
        .attr('fill', axisLabelColor)
        .attr('font-family', monoFont)
        .attr('font-size', axisLabelSize)
        .text(al.text);
    });

    // ── Harm arc (full circle) ────────────────────────────────────────────────
    const arcGroup = svg.append('g').attr('class', 'harm-arc');

    arcGroup
      .append('circle')
      .attr('cx', cx)
      .attr('cy', cy)
      .attr('r', arcR)
      .attr('fill', 'none')
      .attr('stroke', '#D85A30')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4 3')
      .attr('opacity', 0.42);

    // Arc label near left end
    const arcLabelX = cx - arcR - 2;
    const arcLabelY = cy - 14;

    arcGroup
      .append('text')
      .attr('x', arcLabelX)
      .attr('y', arcLabelY)
      .attr('text-anchor', 'end')
      .attr('fill', '#D85A30')
      .attr('font-family', monoFont)
      .attr('font-size', Math.max(6, 8 * s))
      .attr('opacity', 0.7)
      .text('← harm boundary');

    arcGroup
      .append('text')
      .attr('x', arcLabelX)
      .attr('y', arcLabelY + 11 * s)
      .attr('text-anchor', 'end')
      .attr('fill', '#D85A30')
      .attr('font-family', monoFont)
      .attr('font-size', Math.max(6, 8 * s))
      .attr('opacity', 0.7)
      .text('outside = harmful');

    // ── Nodes with collision-aware labels ──────────────────────────────────────
    const nodeGroup = svg.append('g').attr('class', 'nodes');

    // Responsive node / label sizing
    const nodeR = Math.max(3, 5 * s);
    const nodeRSelected = Math.max(4, 7 * s);
    const harmRingR = Math.max(5, 9 * s);
    const labelFontSize = Math.max(7, 10.5 * s);
    const labelGap = Math.max(2, 3 * s);
    const charW = labelFontSize * 0.62; // monospace width estimate
    const labelH = labelFontSize * 1.2;

    // ── Pass 1: compute node positions and initial label bounding boxes ─────
    interface LabelLayout {
      act: EpistemicAct;
      px: number; py: number; // node pixel position
      lx: number; ly: number; // label top-left corner
      w: number; h: number;   // label dimensions
      anchor: 'start' | 'end';
      offsetX: number; offsetY: number; // offset from node for label placement
    }

    const layouts: LabelLayout[] = EPISTEMIC_ACTS.map((act) => {
      const px = cx + act.nx * scaleX;
      const py = cy - act.ny * scaleY;
      const r = selectedAct?.id === act.id ? nodeRSelected : nodeR;
      const w = act.label.length * charW;

      // Default: label to the right; flip for right-edge or far-left-bottom nodes
      const onRightEdge = act.nx > 0.65;
      const onLeftEdge = act.nx < -0.65;
      const placeLeft = onRightEdge || (onLeftEdge && act.ny < 0);

      const offsetX = placeLeft ? -r - labelGap : r + labelGap;
      const anchor: 'start' | 'end' = placeLeft ? 'end' : 'start';
      const lx = placeLeft ? px - r - labelGap - w : px + r + labelGap;
      const ly = py - labelH / 2;

      return { act, px, py, lx, ly, w, h: labelH, anchor, offsetX, offsetY: 0 };
    });

    // ── Pass 2: detect and resolve label overlaps ──────────────────────────
    const pad = 2 * s; // padding between labels

    function rectsOverlap(a: LabelLayout, b: LabelLayout): boolean {
      return !(a.lx + a.w + pad < b.lx || b.lx + b.w + pad < a.lx ||
               a.ly + a.h + pad < b.ly || b.ly + b.h + pad < a.ly);
    }

    // Sort by distance from center so outer labels get displaced first
    const sortedIndices = layouts
      .map((l, i) => ({ i, dist: Math.sqrt(l.act.nx ** 2 + l.act.ny ** 2) }))
      .sort((a, b) => b.dist - a.dist)
      .map((d) => d.i);

    // Try displacement strategies for overlapping labels
    for (const idx of sortedIndices) {
      const label = layouts[idx];
      let hasOverlap = false;

      for (let j = 0; j < layouts.length; j++) {
        if (j === idx) continue;
        if (rectsOverlap(label, layouts[j])) { hasOverlap = true; break; }
      }
      if (!hasOverlap) continue;

      // Strategy 1: flip to opposite side
      const r = selectedAct?.id === label.act.id ? nodeRSelected : nodeR;
      const wasLeft = label.anchor === 'end';
      const newAnchor: 'start' | 'end' = wasLeft ? 'start' : 'end';
      const newOffsetX = wasLeft ? r + labelGap : -r - labelGap;
      const newLx = wasLeft
        ? label.px + r + labelGap
        : label.px - r - labelGap - label.w;

      const saved = { lx: label.lx, anchor: label.anchor, offsetX: label.offsetX };
      label.lx = newLx;
      label.anchor = newAnchor;
      label.offsetX = newOffsetX;

      let stillOverlaps = false;
      for (let j = 0; j < layouts.length; j++) {
        if (j === idx) continue;
        if (rectsOverlap(label, layouts[j])) { stillOverlaps = true; break; }
      }

      if (!stillOverlaps) continue; // flip worked

      // Restore and try strategy 2: vertical offset with leader line
      label.lx = saved.lx;
      label.anchor = saved.anchor;
      label.offsetX = saved.offsetX;

      // Try offsets: above, then below, increasing distance
      const tryOffsets = [-labelH * 1.5, labelH * 1.5, -labelH * 2.5, labelH * 2.5, -labelH * 3.5, labelH * 3.5];
      for (const dy of tryOffsets) {
        label.ly = label.py - labelH / 2 + dy;
        label.offsetY = dy;

        let works = true;
        for (let j = 0; j < layouts.length; j++) {
          if (j === idx) continue;
          if (rectsOverlap(label, layouts[j])) { works = false; break; }
        }
        if (works) break;
      }
    }

    // ── Pass 3: render nodes, leader lines, and labels ─────────────────────
    layouts.forEach((layout) => {
      const { act, px, py, offsetX, offsetY } = layout;
      const color = nodeColor(act);
      const isSelected = selectedAct?.id === act.id;
      const r = isSelected ? nodeRSelected : nodeR;

      const g = nodeGroup
        .append('g')
        .attr('transform', `translate(${px},${py})`)
        .attr('cursor', 'pointer')
        .on('click', () => handleNodeClick(act));

      // Harm outer ring
      if (act.isHarmful) {
        g.append('circle')
          .attr('r', harmRingR)
          .attr('fill', 'none')
          .attr('stroke', COLOR_HARMFUL)
          .attr('stroke-width', 1)
          .attr('opacity', 0.45);
      }

      // Main circle
      g.append('circle')
        .attr('r', r)
        .attr('fill', color)
        .attr('fill-opacity', 0.85)
        .attr('stroke', color)
        .attr('stroke-width', isSelected ? 2 : 1)
        .attr('stroke-opacity', 1);

      // Leader line if label was vertically displaced
      if (Math.abs(offsetY) > labelH) {
        g.append('line')
          .attr('x1', 0)
          .attr('y1', 0)
          .attr('x2', offsetX * 0.6)
          .attr('y2', offsetY)
          .attr('stroke', 'rgba(255,255,255,0.12)')
          .attr('stroke-width', 0.75);
      }

      // Label
      const labelEl = g
        .append('text')
        .attr('x', offsetX)
        .attr('y', offsetY)
        .attr('text-anchor', layout.anchor)
        .attr('dominant-baseline', 'central')
        .attr('font-family', monoFont)
        .attr('font-size', labelFontSize)
        .attr('pointer-events', 'none')
        .attr('user-select', 'none');

      if (act.isNew) {
        labelEl
          .attr('fill', COLOR_NEW)
          .attr('font-style', 'italic')
          .attr('font-weight', '400');
      } else if (act.isHarmful) {
        labelEl
          .attr('fill', '#e8e4d9')
          .attr('font-weight', '500');
      } else {
        labelEl
          .attr('fill', '#a09b8c')
          .attr('font-weight', '400');
      }

      labelEl.text(act.label);
    });
  }, [svgWidth, selectedAct, handleNodeClick]);

  // ── Derived SVG height for layout ────────────────────────────────────────
  const svgHeight = Math.round(svgWidth * ASPECT_RATIO);

  // ── Detail panel ─────────────────────────────────────────────────────────
  const renderPanel = () => {
    if (!selectedAct) return null;
    const act = selectedAct;

    return (
      <div className="mt-4 rounded border border-white/10 bg-[#141310] p-4">
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-baseline gap-2">
          <h3 className="font-serif text-base font-semibold text-[#e8e4d9]">
            {act.label}
          </h3>
          {act.isHarmful && (
            <span className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider"
              style={{ background: 'rgba(216,90,48,0.18)', color: '#D85A30', border: '1px solid rgba(216,90,48,0.35)' }}>
              harmful
            </span>
          )}
          {act.isNew && (
            <span className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider"
              style={{ background: 'rgba(186,117,23,0.18)', color: '#BA7517', border: '1px solid rgba(186,117,23,0.35)' }}>
              added in review
            </span>
          )}
        </div>

        {/* Mode cards */}
        <div className="flex flex-wrap gap-3">
          {act.modes.map((mode) => (
            <div
              key={mode.tag}
              className="min-w-[180px] flex-1 rounded border border-white/8 bg-[#1c1b17] p-3"
              style={{ maxWidth: '320px' }}
            >
              <div
                className="mb-1.5 text-[10px] font-medium uppercase tracking-widest"
                style={{ color: '#6b6760', fontFamily: "'JetBrains Mono', monospace" }}
              >
                {mode.tag}
              </div>
              <p className="text-[13px] leading-relaxed text-[#a09b8c]">
                {mode.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <div ref={containerRef} className="w-full">
        <svg
          ref={svgRef}
          width={svgWidth}
          height={svgHeight}
          style={{ display: 'block', overflow: 'visible' }}
        />
      </div>

      {renderPanel()}

      {/* Footnote */}
      <p
        className="mt-3 text-[11px] leading-relaxed text-[#6b6760]"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        † scientific method and education are truth-seeking processes, not epistemic acts; placed here provisionally
      </p>
    </div>
  );
}
