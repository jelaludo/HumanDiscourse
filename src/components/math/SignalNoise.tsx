import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { PHASES } from '../../data/phases';

// ─── Constants ────────────────────────────────────────────────────────────────

const MONO_FONT = "'JetBrains Mono', 'Fira Code', monospace";
const SERIF_FONT = "'Libre Baskerville', Georgia, 'Times New Roman', serif";

const COLOR_HEALTHY = '#5a8a6b';
const COLOR_DEGRADED = '#c05a5a';

// ─── Math helpers ─────────────────────────────────────────────────────────────

/** Raw signal: truth × density, both on 1–10 scale → result in [1, 100] */
function rawSignal(truth: number, density: number): number {
  return truth * density;
}

/**
 * Raw noise: low structure + low truth → more noise.
 * inverse_structure = (10 - structure); truth_penalty = (10 - truth) / 10
 * Produces values roughly in [0, 10].
 */
function rawNoise(structure: number, truth: number): number {
  return (10 - structure) * ((10 - truth) / 10);
}

/**
 * Shannon binary entropy approximation.
 * H = -p·log₂(p) - (1-p)·log₂(1-p)
 * where p = signal / (signal + noise).
 * Returns a value in [0, 1].
 */
function shannonEntropy(signal: number, noise: number): number {
  const total = signal + noise;
  if (total <= 0) return 0;
  const p = signal / total;
  if (p <= 0 || p >= 1) return 0;
  return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
}

/** Interpolate between two hex colors by t in [0, 1] */
function lerpColor(hex1: string, hex2: string, t: number): string {
  const parse = (h: string) => {
    const v = parseInt(h.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  };
  const [r1, g1, b1] = parse(hex1);
  const [r2, g2, b2] = parse(hex2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}

// ─── Derived data type ────────────────────────────────────────────────────────

interface PhaseMetrics {
  id: number;
  name: string;
  color: string;
  signal: number;
  noise: number;
  snRatio: number;
  entropy: number;
}

function computeMetrics(externalNoise: number): PhaseMetrics[] {
  return PHASES.map((phase) => {
    const { truth, density, structure } = phase.axes;
    // Normalise signal to [0, 10] range for symmetry with noise
    const sig = rawSignal(truth, density) / 10;
    const baseNoise = rawNoise(structure, truth);
    // External noise hits low-structure phases harder (amplified by inverse structure)
    const noiseAmplifier = 1 + ((10 - structure) / 10) * 0.8;
    const totalNoise = baseNoise + externalNoise * noiseAmplifier;
    const snRatio = sig / Math.max(totalNoise, 0.5);
    const entropy = shannonEntropy(sig, totalNoise);
    return {
      id: phase.id,
      name: phase.name,
      color: phase.color,
      signal: sig,
      noise: totalNoise,
      snRatio,
      entropy,
    };
  });
}

// ─── Tooltip state ────────────────────────────────────────────────────────────

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  phase: PhaseMetrics | null;
}

// ─── Bar Chart ────────────────────────────────────────────────────────────────

interface BarChartProps {
  metrics: PhaseMetrics[];
  hoveredId: number | null;
  onHover: (id: number | null, x: number, y: number) => void;
}

function BarChart({ metrics, hoveredId, onHover }: BarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 600, h: 220 });

  // Observe container width
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width } = entry.contentRect;
        setDims({ w: Math.max(width, 200), h: 220 });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Render / update chart
  useEffect(() => {
    const margin = { top: 16, right: 12, bottom: 60, left: 44 };
    const innerW = dims.w - margin.left - margin.right;
    const innerH = dims.h - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);

    // First render: build skeleton groups
    const isFirstRender = svg.select('g.chart-root').empty();

    let root: d3.Selection<SVGGElement, unknown, null, undefined>;
    if (isFirstRender) {
      svg.selectAll('*').remove();

      // Diagonal stripe pattern for "revelatory truth" phases (1-3)
      const defs = svg.append('defs');
      defs.append('pattern')
        .attr('id', 'stripe-revelatory')
        .attr('patternUnits', 'userSpaceOnUse')
        .attr('width', 6)
        .attr('height', 6)
        .attr('patternTransform', 'rotate(45)')
        .append('line')
        .attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 6)
        .attr('stroke', 'rgba(255,255,255,0.15)')
        .attr('stroke-width', 2);

      root = svg
        .attr('width', dims.w)
        .attr('height', dims.h)
        .append('g')
        .attr('class', 'chart-root')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      // Highlight band for phases 6-7
      root.append('rect').attr('class', 'highlight-band');

      // Grid lines group
      root.append('g').attr('class', 'grid');

      // Axes
      root.append('g').attr('class', 'x-axis').attr('transform', `translate(0,${innerH})`);
      root.append('g').attr('class', 'y-axis');

      // Y axis label
      root
        .append('text')
        .attr('class', 'y-label')
        .attr('transform', 'rotate(-90)')
        .attr('x', -innerH / 2)
        .attr('y', -36)
        .attr('text-anchor', 'middle')
        .attr('fill', '#6b6760')
        .attr('font-family', MONO_FONT)
        .attr('font-size', 9)
        .text('S/N ratio');

      // Bars group
      root.append('g').attr('class', 'bars');

      // Stripe overlay group for revelatory-truth phases
      root.append('g').attr('class', 'stripes');
    } else {
      svg.attr('width', dims.w).attr('height', dims.h);
      root = svg
        .select<SVGGElement>('g.chart-root')
        .attr('transform', `translate(${margin.left},${margin.top})`);
    }

    // ── Scales ──
    const xScale = d3
      .scaleBand()
      .domain(metrics.map((m) => String(m.id)))
      .range([0, innerW])
      .padding(0.3);

    const maxSN = Math.max(...metrics.map((m) => m.snRatio), 1);
    const yScale = d3.scaleLinear().domain([0, maxSN * 1.1]).range([innerH, 0]).nice();

    // ── Highlight band for phases 6-7 ──
    const x6 = xScale('6') ?? 0;
    const x7 = xScale('7') ?? 0;
    const bandW = (xScale.bandwidth() + (x7 - x6)) * 1.1;

    root
      .select<SVGRectElement>('rect.highlight-band')
      .attr('x', x6 - xScale.bandwidth() * 0.15)
      .attr('y', 0)
      .attr('width', bandW)
      .attr('height', innerH)
      .attr('fill', COLOR_DEGRADED)
      .attr('fill-opacity', 0.06)
      .attr('rx', 4);

    // ── Grid ──
    root
      .select<SVGGElement>('g.grid')
      .call(
        d3.axisLeft(yScale).ticks(4).tickSize(-innerW).tickFormat(() => ''),
      )
      .call((g) => {
        g.select('.domain').remove();
        g.selectAll('line')
          .attr('stroke', 'rgba(255,255,255,0.06)')
          .attr('stroke-dasharray', '3,3');
      });

    // ── X axis ──
    root
      .select<SVGGElement>('g.x-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3.axisBottom(xScale).tickFormat((d) => {
          const m = metrics.find((m) => String(m.id) === d);
          return m ? m.name : d;
        }),
      )
      .call((g) => {
        g.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll<SVGTextElement, string>('text')
          .attr('fill', '#6b6760')
          .attr('font-family', MONO_FONT)
          .attr('font-size', 9)
          .attr('transform', 'rotate(-35)')
          .attr('text-anchor', 'end')
          .attr('dx', '-0.4em')
          .attr('dy', '0.4em');
      });

    // ── Y axis ──
    root
      .select<SVGGElement>('g.y-axis')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d3.format('.1f')))
      .call((g) => {
        g.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('text')
          .attr('fill', '#6b6760')
          .attr('font-family', MONO_FONT)
          .attr('font-size', 9);
      });

    // ── Y label position ──
    root
      .select<SVGTextElement>('text.y-label')
      .attr('x', -innerH / 2)
      .attr('y', -36);

    // ── Bars ──
    const barSel = root
      .select<SVGGElement>('g.bars')
      .selectAll<SVGRectElement, PhaseMetrics>('rect.bar')
      .data(metrics, (d) => d.id);

    // Enter
    barSel
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', (d) => xScale(String(d.id)) ?? 0)
      .attr('width', xScale.bandwidth())
      .attr('y', innerH)
      .attr('height', 0)
      .attr('rx', 3)
      .attr('fill', (d) => d.color)
      .attr('fill-opacity', (d) => (hoveredId === null || hoveredId === d.id ? 0.85 : 0.35))
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', (d) => (hoveredId === d.id ? 1.5 : 0))
      .attr('cursor', 'pointer')
      .on('mouseenter', function (event: MouseEvent, d: PhaseMetrics) {
        const rect = (event.target as SVGRectElement).getBoundingClientRect();
        onHover(d.id, rect.left + rect.width / 2, rect.top);
      })
      .on('mouseleave', function () {
        onHover(null, 0, 0);
      })
      .transition()
      .duration(500)
      .attr('y', (d) => yScale(d.snRatio))
      .attr('height', (d) => innerH - yScale(d.snRatio));

    // Update
    barSel
      .attr('x', (d) => xScale(String(d.id)) ?? 0)
      .attr('width', xScale.bandwidth())
      .attr('fill', (d) => d.color)
      .on('mouseenter', function (event: MouseEvent, d: PhaseMetrics) {
        const rect = (event.target as SVGRectElement).getBoundingClientRect();
        onHover(d.id, rect.left + rect.width / 2, rect.top);
      })
      .on('mouseleave', function () {
        onHover(null, 0, 0);
      })
      .transition()
      .duration(500)
      .attr('y', (d) => yScale(d.snRatio))
      .attr('height', (d) => innerH - yScale(d.snRatio))
      .attr('fill-opacity', (d) => (hoveredId === null || hoveredId === d.id ? 0.85 : 0.35))
      .attr('stroke-width', (d) => (hoveredId === d.id ? 1.5 : 0));

    barSel.exit().remove();

    // ── Stripe overlays for revelatory-truth phases (1-3) ──
    const revelatoryPhases = metrics.filter((m) => m.id <= 3);
    const stripeSel = root
      .select<SVGGElement>('g.stripes')
      .selectAll<SVGRectElement, PhaseMetrics>('rect.stripe')
      .data(revelatoryPhases, (d) => d.id);

    stripeSel.enter()
      .append('rect')
      .attr('class', 'stripe')
      .attr('x', (d) => xScale(String(d.id)) ?? 0)
      .attr('width', xScale.bandwidth())
      .attr('y', innerH)
      .attr('height', 0)
      .attr('rx', 3)
      .attr('fill', 'url(#stripe-revelatory)')
      .attr('pointer-events', 'none')
      .transition().duration(500)
      .attr('y', (d) => yScale(d.snRatio))
      .attr('height', (d) => innerH - yScale(d.snRatio));

    stripeSel
      .attr('x', (d) => xScale(String(d.id)) ?? 0)
      .attr('width', xScale.bandwidth())
      .transition().duration(500)
      .attr('y', (d) => yScale(d.snRatio))
      .attr('height', (d) => innerH - yScale(d.snRatio));

    stripeSel.exit().remove();
  }, [metrics, dims, hoveredId, onHover]);

  return (
    <div ref={wrapperRef} className="w-full">
      <svg ref={svgRef} style={{ display: 'block', overflow: 'visible' }} />
    </div>
  );
}

// ─── Entropy Chart ────────────────────────────────────────────────────────────

interface EntropyChartProps {
  metrics: PhaseMetrics[];
  hoveredId: number | null;
  onHover: (id: number | null, x: number, y: number) => void;
}

function EntropyChart({ metrics, hoveredId, onHover }: EntropyChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 600, h: 180 });

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width } = entry.contentRect;
        setDims({ w: Math.max(width, 200), h: 180 });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const margin = { top: 16, right: 12, bottom: 40, left: 44 };
    const innerW = dims.w - margin.left - margin.right;
    const innerH = dims.h - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    const isFirstRender = svg.select('g.entropy-root').empty();

    let root: d3.Selection<SVGGElement, unknown, null, undefined>;
    if (isFirstRender) {
      svg.selectAll('*').remove();
      root = svg
        .attr('width', dims.w)
        .attr('height', dims.h)
        .append('g')
        .attr('class', 'entropy-root')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      root.append('defs');
      root.append('g').attr('class', 'grid');
      root.append('g').attr('class', 'x-axis').attr('transform', `translate(0,${innerH})`);
      root.append('g').attr('class', 'y-axis');
      root
        .append('text')
        .attr('class', 'y-label')
        .attr('transform', 'rotate(-90)')
        .attr('text-anchor', 'middle')
        .attr('fill', '#6b6760')
        .attr('font-family', MONO_FONT)
        .attr('font-size', 9)
        .text('entropy (bits)');
      root.append('path').attr('class', 'entropy-area');
      root.append('path').attr('class', 'entropy-line');
      root.append('g').attr('class', 'dots');
    } else {
      svg.attr('width', dims.w).attr('height', dims.h);
      root = svg
        .select<SVGGElement>('g.entropy-root')
        .attr('transform', `translate(${margin.left},${margin.top})`);
    }

    // ── Scales ──
    const xScale = d3
      .scaleLinear()
      .domain([1, 10])
      .range([0, innerW]);

    const yScale = d3.scaleLinear().domain([0, 1]).range([innerH, 0]);

    // ── Gradient definition ──
    const defs = root.select<SVGDefsElement>('defs');
    defs.selectAll('*').remove();
    const gradId = 'entropy-gradient';
    const grad = defs
      .append('linearGradient')
      .attr('id', gradId)
      .attr('x1', '0%')
      .attr('x2', '100%');

    metrics.forEach((m, i) => {
      const t = m.entropy; // 0 = healthy, 1 = degraded
      const color = lerpColor(COLOR_HEALTHY, COLOR_DEGRADED, t);
      grad
        .append('stop')
        .attr('offset', `${(i / (metrics.length - 1)) * 100}%`)
        .attr('stop-color', color);
    });

    // ── Area fill gradient ──
    const areaGradId = 'entropy-area-gradient';
    const areaGrad = defs
      .append('linearGradient')
      .attr('id', areaGradId)
      .attr('x1', '0%')
      .attr('x2', '0%')
      .attr('y1', '0%')
      .attr('y2', '100%');
    areaGrad.append('stop').attr('offset', '0%').attr('stop-color', COLOR_DEGRADED).attr('stop-opacity', 0.15);
    areaGrad.append('stop').attr('offset', '100%').attr('stop-color', COLOR_DEGRADED).attr('stop-opacity', 0);

    // ── Grid ──
    root
      .select<SVGGElement>('g.grid')
      .call(
        d3.axisLeft(yScale).ticks(4).tickSize(-innerW).tickFormat(() => ''),
      )
      .call((g) => {
        g.select('.domain').remove();
        g.selectAll('line')
          .attr('stroke', 'rgba(255,255,255,0.06)')
          .attr('stroke-dasharray', '3,3');
      });

    // ── X axis ──
    root
      .select<SVGGElement>('g.x-axis')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3.axisBottom(xScale).ticks(10).tickFormat((d) => {
          const m = metrics.find((m) => m.id === +d);
          return m ? String(m.id) : '';
        }),
      )
      .call((g) => {
        g.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('text')
          .attr('fill', '#6b6760')
          .attr('font-family', MONO_FONT)
          .attr('font-size', 9);
      });

    // ── Y axis ──
    root
      .select<SVGGElement>('g.y-axis')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d3.format('.1f')))
      .call((g) => {
        g.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)');
        g.selectAll('text')
          .attr('fill', '#6b6760')
          .attr('font-family', MONO_FONT)
          .attr('font-size', 9);
      });

    root
      .select<SVGTextElement>('text.y-label')
      .attr('x', -innerH / 2)
      .attr('y', -36);

    // ── Line & area generators ──
    const lineGen = d3
      .line<PhaseMetrics>()
      .x((d) => xScale(d.id))
      .y((d) => yScale(d.entropy))
      .curve(d3.curveCatmullRom);

    const areaGen = d3
      .area<PhaseMetrics>()
      .x((d) => xScale(d.id))
      .y0(innerH)
      .y1((d) => yScale(d.entropy))
      .curve(d3.curveCatmullRom);

    // ── Area ──
    root
      .select<SVGPathElement>('path.entropy-area')
      .datum(metrics)
      .transition()
      .duration(500)
      .attr('fill', `url(#${areaGradId})`)
      .attr('d', areaGen);

    // ── Line ──
    root
      .select<SVGPathElement>('path.entropy-line')
      .datum(metrics)
      .transition()
      .duration(500)
      .attr('fill', 'none')
      .attr('stroke', `url(#${gradId})`)
      .attr('stroke-width', 2.5)
      .attr('d', lineGen);

    // ── Dots ──
    const dotSel = root
      .select<SVGGElement>('g.dots')
      .selectAll<SVGCircleElement, PhaseMetrics>('circle.dot')
      .data(metrics, (d) => d.id);

    dotSel
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', (d) => xScale(d.id))
      .attr('cy', (d) => yScale(d.entropy))
      .attr('r', 0)
      .attr('fill', (d) => d.color)
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.6)
      .attr('fill-opacity', (d) => (hoveredId === null || hoveredId === d.id ? 0.9 : 0.3))
      .attr('cursor', 'pointer')
      .on('mouseenter', function (event: MouseEvent, d: PhaseMetrics) {
        const rect = (event.target as SVGCircleElement).getBoundingClientRect();
        onHover(d.id, rect.left + rect.width / 2, rect.top);
      })
      .on('mouseleave', function () {
        onHover(null, 0, 0);
      })
      .transition()
      .duration(500)
      .attr('r', 5);

    dotSel
      .on('mouseenter', function (event: MouseEvent, d: PhaseMetrics) {
        const rect = (event.target as SVGCircleElement).getBoundingClientRect();
        onHover(d.id, rect.left + rect.width / 2, rect.top);
      })
      .on('mouseleave', function () {
        onHover(null, 0, 0);
      })
      .transition()
      .duration(500)
      .attr('cx', (d) => xScale(d.id))
      .attr('cy', (d) => yScale(d.entropy))
      .attr('fill', (d) => d.color)
      .attr('r', (d) => (hoveredId === d.id ? 7 : 5))
      .attr('fill-opacity', (d) => (hoveredId === null || hoveredId === d.id ? 0.9 : 0.3));

    dotSel.exit().remove();
  }, [metrics, dims, hoveredId, onHover]);

  return (
    <div ref={wrapperRef} className="w-full">
      <svg ref={svgRef} style={{ display: 'block', overflow: 'visible' }} />
    </div>
  );
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

function Tooltip({ state }: { state: TooltipState }) {
  if (!state.visible || !state.phase) return null;
  const { phase } = state;
  return (
    <div
      style={{
        position: 'fixed',
        left: state.x,
        top: state.y - 8,
        transform: 'translate(-50%, -100%)',
        zIndex: 50,
        pointerEvents: 'none',
      }}
      className="bg-bg-elevated border border-border-default rounded-lg px-3 py-2 shadow-xl min-w-[170px]"
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className="inline-block w-2 h-2 rounded-full flex-shrink-0"
          style={{ background: phase.color }}
        />
        <span className="font-mono text-xs text-text-primary font-semibold">
          Phase {phase.id}: {phase.name}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <Row label="Signal" value={phase.signal.toFixed(2)} color="#5a8a6b" />
        <Row label="Noise" value={phase.noise.toFixed(2)} color="#c05a5a" />
        <Row label="S/N ratio" value={phase.snRatio.toFixed(3)} color={phase.color} />
        <Row label="Entropy" value={phase.entropy.toFixed(3)} color="#a09b8c" />
      </div>
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex justify-between items-center gap-3">
      <span className="font-mono text-[10px] text-text-muted">{label}</span>
      <span className="font-mono text-[10px] font-semibold" style={{ color }}>
        {value}
      </span>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SignalNoise() {
  const [externalNoise, setExternalNoise] = useState(0);
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    phase: null,
  });

  const metrics = computeMetrics(externalNoise);

  const handleHover = useCallback(
    (id: number | null, x: number, y: number) => {
      if (id === null) {
        setTooltip((prev) => ({ ...prev, visible: false, phase: null }));
      } else {
        const phase = metrics.find((m) => m.id === id) ?? null;
        setTooltip({ visible: true, x, y, phase });
      }
    },
    [metrics],
  );

  const handleSlider = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setExternalNoise(Number(e.target.value));
  }, []);

  // Summary stats for the metric row
  const bestPhase = metrics.reduce((a, b) => (a.snRatio > b.snRatio ? a : b));
  const worstPhase = metrics.reduce((a, b) => (a.snRatio < b.snRatio ? a : b));
  const avgEntropy = metrics.reduce((sum, m) => sum + m.entropy, 0) / metrics.length;

  return (
    <div className="w-full flex flex-col gap-6">

      {/* ── Bar chart ─────────────────────────────────────────────────────── */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest">
            Signal-to-Noise Ratio
          </span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-text-muted">
              best:{' '}
              <span className="font-semibold" style={{ color: bestPhase.color }}>
                {bestPhase.name}
              </span>
            </span>
            <span className="text-xs font-mono text-text-muted">
              worst:{' '}
              <span className="font-semibold" style={{ color: worstPhase.color }}>
                {worstPhase.name}
              </span>
            </span>
          </div>
        </div>
        <div className="px-2 pb-4">
          <BarChart
            metrics={metrics}
            hoveredId={tooltip.phase?.id ?? null}
            onHover={handleHover}
          />
        </div>
      </div>

      {/* ── Noise slider ──────────────────────────────────────────────────── */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl px-6 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <label htmlFor="noise-slider" className="font-mono text-sm text-text-secondary">
            Add External Noise:{' '}
            <span className="text-text-primary font-semibold">{externalNoise.toFixed(1)}</span>
            <span className="text-text-muted text-xs ml-1">(misinformation, outrage, spam)</span>
          </label>
          <span className="font-mono text-sm text-text-secondary">
            Avg entropy:{' '}
            <span
              className="font-semibold"
              style={{ color: lerpColor(COLOR_HEALTHY, COLOR_DEGRADED, avgEntropy) }}
            >
              {avgEntropy.toFixed(3)}
            </span>
          </span>
        </div>

        <input
          id="noise-slider"
          type="range"
          min={0}
          max={10}
          step={0.1}
          value={externalNoise}
          onChange={handleSlider}
          className="w-full"
          style={{
            appearance: 'auto',
            height: '4px',
            cursor: 'pointer',
            accentColor: COLOR_DEGRADED,
          }}
        />

        <div className="flex justify-between mt-1">
          <span className="font-mono text-xs text-text-muted">0 — clean</span>
          <span className="font-mono text-xs text-text-muted">10 — maximal noise</span>
        </div>

        {/* Noise level indicator pills */}
        {externalNoise > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {metrics
              .slice()
              .sort((a, b) => a.snRatio - b.snRatio)
              .slice(0, 3)
              .map((m) => (
                <span
                  key={m.id}
                  className="text-xs font-mono px-2 py-0.5 rounded-full border"
                  style={{
                    color: m.color,
                    borderColor: m.color + '55',
                    background: m.color + '18',
                  }}
                >
                  Ph.{m.id} S/N {m.snRatio.toFixed(2)}
                </span>
              ))}
            <span className="text-xs font-mono text-text-muted self-center">
              most degraded
            </span>
          </div>
        )}
      </div>

      {/* ── Entropy chart ─────────────────────────────────────────────────── */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-mono text-text-muted uppercase tracking-widest">
            Shannon Entropy by Phase
          </span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs font-mono text-text-muted">
              <span
                className="inline-block w-3 h-0.5 rounded"
                style={{ background: COLOR_HEALTHY }}
              />
              low entropy
            </span>
            <span className="flex items-center gap-1 text-xs font-mono text-text-muted">
              <span
                className="inline-block w-3 h-0.5 rounded"
                style={{ background: COLOR_DEGRADED }}
              />
              high entropy
            </span>
          </div>
        </div>
        <div className="px-2 pb-4">
          <EntropyChart
            metrics={metrics}
            hoveredId={tooltip.phase?.id ?? null}
            onHover={handleHover}
          />
        </div>
      </div>

      {/* ── Summary metric row ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Highest S/N',
            value: bestPhase.snRatio.toFixed(2),
            sub: bestPhase.name,
            color: COLOR_HEALTHY,
          },
          {
            label: 'Lowest S/N',
            value: worstPhase.snRatio.toFixed(2),
            sub: worstPhase.name,
            color: COLOR_DEGRADED,
          },
          {
            label: 'Peak entropy',
            value: Math.max(...metrics.map((m) => m.entropy)).toFixed(3),
            sub: `Phase ${metrics.reduce((a, b) => (a.entropy > b.entropy ? a : b)).id}`,
            color: lerpColor(COLOR_HEALTHY, COLOR_DEGRADED, 0.8),
          },
          {
            label: 'Noise floor',
            value: externalNoise.toFixed(1),
            sub: externalNoise === 0 ? 'baseline' : 'added',
            color: lerpColor(COLOR_HEALTHY, COLOR_DEGRADED, externalNoise / 10),
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-bg-surface border border-border-subtle rounded-lg px-4 py-3"
          >
            <div className="font-mono text-[10px] text-text-muted mb-1 uppercase tracking-wide">
              {stat.label}
            </div>
            <div className="font-mono text-lg font-semibold" style={{ color: stat.color }}>
              {stat.value}
            </div>
            <div className="font-mono text-[10px] text-text-muted mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Educational callout ───────────────────────────────────────────── */}
      <div
        className="bg-bg-elevated border border-border-subtle rounded-xl px-6 py-5"
        style={{ borderLeft: `3px solid ${COLOR_HEALTHY}44` }}
      >
        <p
          className="text-text-secondary text-sm leading-relaxed"
          style={{ fontFamily: SERIF_FONT }}
        >
          <span className="text-text-primary font-semibold">Shannon entropy</span> measures
          information uncertainty. When signal and noise are balanced (entropy ≈ 1); it becomes
          impossible to distinguish truth from noise. Phases 6 and 7 (social media, chat platforms)
          sit near peak entropy; the information environment is maximally confusing. High-structure
          platforms like scholastic systems or knowledge graphs push entropy toward zero by
          amplifying signal over noise.
        </p>
        <p
          className="text-text-muted text-xs leading-relaxed mt-3 flex items-center gap-2"
          style={{ fontFamily: SERIF_FONT }}
        >
          <svg width="20" height="12" className="flex-shrink-0"><rect width="20" height="12" rx="2" fill="#c9a84c" opacity="0.7" /><line x1="0" y1="0" x2="20" y2="12" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" /><line x1="0" y1="6" x2="14" y2="12" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" /><line x1="6" y1="0" x2="20" y2="6" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" /></svg>
          Striped bars (phases 1–3) indicate revelatory or dogmatic truth; high signal scores reflect canonical authority and internal consistency, not empirical verification.
        </p>

        {/* Formula strip */}
        <div className="mt-4 flex flex-wrap gap-3 items-center">
          <div className="bg-bg-surface border border-border-subtle rounded-lg px-4 py-2 font-mono text-xs text-text-primary">
            H = −p·log₂(p) − (1−p)·log₂(1−p)
          </div>
          <div className="font-mono text-xs text-text-muted">
            p = signal / (signal + noise)
          </div>
        </div>
      </div>

      {/* Tooltip (portal-like, fixed positioning) */}
      <Tooltip state={tooltip} />
    </div>
  );
}
