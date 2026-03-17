import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';

// ─── Constants ────────────────────────────────────────────────────────────────

const NODE_COLOR = '#7a8adf';
const LINK_COLOR = 'rgba(255,255,255,0.07)';
const CURVE_COLOR = '#7a8adf';
const MAX_NODES = 30;
const MIN_NODES = 2;
const DEFAULT_NODES = 5;
const NODE_RADIUS = 7;
const PADDING = 20;

const MONO_FONT = "'JetBrains Mono', 'Fira Code', monospace";

const PLATFORM_MARKERS: { label: string; n: number }[] = [
  { label: 'Early forum', n: 5 },
  { label: 'Growing community', n: 12 },
  { label: 'Mass platform', n: 25 },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface SimNode extends d3.SimulationNodeDatum {
  id: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  source: SimNode;
  target: SimNode;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function connections(n: number): number {
  return (n * (n - 1)) / 2;
}

function buildLinks(nodes: SimNode[]): SimLink[] {
  const links: SimLink[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      links.push({ source: nodes[i], target: nodes[j] } as SimLink);
    }
  }
  return links;
}

// ─── Network Diagram ──────────────────────────────────────────────────────────

function NetworkDiagram({ nodeCount }: { nodeCount: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<SimNode, SimLink> | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 400, h: 400 });

  // Observe container size
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width, height } = entry.contentRect;
        setDims({ w: Math.max(width, 100), h: Math.max(height, 100) });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Bootstrap simulation once
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.append('g').attr('class', 'links');
    svg.append('g').attr('class', 'nodes');

    const sim = d3
      .forceSimulation<SimNode>()
      .force('charge', d3.forceManyBody<SimNode>().strength(-30))
      .force('center', d3.forceCenter(dims.w / 2, dims.h / 2))
      .force(
        'link',
        d3.forceLink<SimNode, SimLink>().id((d) => d.id).distance(20).strength(0.05),
      )
      .force('collision', d3.forceCollide<SimNode>(NODE_RADIUS + 2))
      .on('tick', () => {
        // Clamp nodes to stay within bounds
        const nodes = nodesRef.current;
        for (const n of nodes) {
          n.x = Math.max(PADDING, Math.min(dims.w - PADDING, n.x ?? dims.w / 2));
          n.y = Math.max(PADDING, Math.min(dims.h - PADDING, n.y ?? dims.h / 2));
        }

        svg
          .select<SVGGElement>('g.links')
          .selectAll<SVGLineElement, SimLink>('line')
          .attr('x1', (d) => (d.source as SimNode).x ?? 0)
          .attr('y1', (d) => (d.source as SimNode).y ?? 0)
          .attr('x2', (d) => (d.target as SimNode).x ?? 0)
          .attr('y2', (d) => (d.target as SimNode).y ?? 0);

        svg
          .select<SVGGElement>('g.nodes')
          .selectAll<SVGCircleElement, SimNode>('circle')
          .attr('cx', (d) => d.x ?? 0)
          .attr('cy', (d) => d.y ?? 0);
      });

    simulationRef.current = sim;

    return () => {
      sim.stop();
      simulationRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update center force + boundary clamping when dims change
  useEffect(() => {
    const sim = simulationRef.current;
    if (!sim) return;
    (sim.force('center') as d3.ForceCenter<SimNode>).x(dims.w / 2).y(dims.h / 2);
    sim.alpha(0.3).restart();
  }, [dims]);

  // Update nodes/links when nodeCount changes
  useEffect(() => {
    const sim = simulationRef.current;
    if (!sim) return;
    const svg = d3.select(svgRef.current);

    const currentIds = new Set(nodesRef.current.map((n) => n.id));
    const nextIds = new Set(Array.from({ length: nodeCount }, (_, i) => i));

    nodesRef.current = nodesRef.current.filter((n) => nextIds.has(n.id));

    // Spread new nodes across the full canvas area
    for (let id = 0; id < nodeCount; id++) {
      if (!currentIds.has(id)) {
        const angle = (id / nodeCount) * 2 * Math.PI;
        const r = Math.min(dims.w, dims.h) * 0.35;
        nodesRef.current.push({
          id,
          x: dims.w / 2 + Math.cos(angle) * r * (0.5 + Math.random() * 0.5),
          y: dims.h / 2 + Math.sin(angle) * r * (0.5 + Math.random() * 0.5),
        });
      }
    }

    const nodes = nodesRef.current;
    const links = buildLinks(nodes);

    // Continuous force scaling: more nodes → weaker charge but use radial force to fill space
    const t = (nodeCount - MIN_NODES) / (MAX_NODES - MIN_NODES); // 0..1
    const chargeStrength = -250 + t * 220; // -250 at 2 nodes → -30 at 30 nodes
    (sim.force('charge') as d3.ForceManyBody<SimNode>).strength(chargeStrength);

    const linkDist = 90 - t * 75; // 90 at 2 → 15 at 30
    const linkForce = sim.force('link') as d3.ForceLink<SimNode, SimLink>;
    linkForce.links(links).distance(linkDist).strength(0.02);

    // Add radial force to push nodes outward and fill the frame
    const spreadRadius = Math.min(dims.w, dims.h) * (0.3 + t * 0.1); // grows slightly with more nodes
    sim.force('radial', d3.forceRadial<SimNode>(spreadRadius, dims.w / 2, dims.h / 2).strength(0.05 + t * 0.08));

    // Links
    const linkSel = svg
      .select<SVGGElement>('g.links')
      .selectAll<SVGLineElement, SimLink>('line')
      .data(links, (d) => `${(d.source as SimNode).id}-${(d.target as SimNode).id}`);

    linkSel.exit().transition().duration(200).style('opacity', 0).remove();

    // Continuous link opacity: denser → more transparent
    const linkOpacity = 0.18 - t * 0.155; // 0.18 at 2 → 0.025 at 30

    linkSel
      .enter()
      .append('line')
      .style('opacity', 0)
      .attr('stroke', 'rgba(255,255,255,1)')
      .attr('stroke-width', 0.5)
      .transition()
      .duration(300)
      .style('opacity', linkOpacity);

    // Update existing link opacity too
    linkSel.transition().duration(300).style('opacity', linkOpacity);

    // Nodes
    const nodeSel = svg
      .select<SVGGElement>('g.nodes')
      .selectAll<SVGCircleElement, SimNode>('circle')
      .data(nodes, (d) => d.id);

    nodeSel.exit().transition().duration(200).attr('r', 0).remove();

    nodeSel
      .enter()
      .append('circle')
      .attr('r', 0)
      .attr('cx', (d) => d.x ?? dims.w / 2)
      .attr('cy', (d) => d.y ?? dims.h / 2)
      .attr('fill', NODE_COLOR)
      .attr('fill-opacity', 0.85)
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.2)
      .transition()
      .duration(300)
      .attr('r', NODE_RADIUS);

    sim.nodes(nodes);
    sim.alpha(0.8).restart();
  }, [nodeCount, dims]);

  return (
    <div ref={wrapperRef} className="w-full h-full min-h-[280px]">
      <svg
        ref={svgRef}
        width={dims.w}
        height={dims.h}
        style={{ display: 'block' }}
      />
    </div>
  );
}

// ─── Value Curve ──────────────────────────────────────────────────────────────

function ValueCurve({ nodeCount }: { nodeCount: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 300, h: 220 });

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const { width } = entry.contentRect;
        setDims({ w: Math.max(width, 100), h: 220 });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const margin = { top: 16, right: 16, bottom: 36, left: 44 };
    const innerW = dims.w - margin.left - margin.right;
    const innerH = dims.h - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const g = svg
      .attr('width', dims.w)
      .attr('height', dims.h)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear().domain([1, MAX_NODES]).range([0, innerW]);
    const maxConn = connections(MAX_NODES);
    const yScale = d3.scaleLinear().domain([0, maxConn]).range([innerH, 0]);

    // Grid lines
    g.append('g')
      .attr('class', 'grid')
      .call(
        d3.axisLeft(yScale).ticks(4).tickSize(-innerW).tickFormat(() => ''),
      )
      .selectAll('line')
      .attr('stroke', 'rgba(255,255,255,0.06)')
      .attr('stroke-dasharray', '3,3');
    g.select('.grid .domain').remove();

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).ticks(6).tickFormat(d3.format('d')))
      .call((axis) => {
        axis.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)');
        axis.selectAll('text').attr('fill', '#6b6760').attr('font-family', MONO_FONT).attr('font-size', 10);
        axis.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)');
      });

    g.append('text')
      .attr('x', innerW / 2)
      .attr('y', innerH + 32)
      .attr('text-anchor', 'middle')
      .attr('fill', '#6b6760')
      .attr('font-family', MONO_FONT)
      .attr('font-size', 10)
      .text('nodes');

    // Y axis
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d3.format('d')))
      .call((axis) => {
        axis.select('.domain').attr('stroke', 'rgba(255,255,255,0.15)');
        axis.selectAll('text').attr('fill', '#6b6760').attr('font-family', MONO_FONT).attr('font-size', 10);
        axis.selectAll('line').attr('stroke', 'rgba(255,255,255,0.15)');
      });

    // Curve data
    const curveData = d3.range(1, MAX_NODES + 1).map((n) => ({ n, c: connections(n) }));

    const lineGen = d3
      .line<{ n: number; c: number }>()
      .x((d) => xScale(d.n))
      .y((d) => yScale(d.c))
      .curve(d3.curveCatmullRom);

    const areaGen = d3
      .area<{ n: number; c: number }>()
      .x((d) => xScale(d.n))
      .y0(innerH)
      .y1((d) => yScale(d.c))
      .curve(d3.curveCatmullRom);

    g.append('path').datum(curveData).attr('fill', CURVE_COLOR).attr('fill-opacity', 0.06).attr('d', areaGen);
    g.append('path').datum(curveData).attr('fill', 'none').attr('stroke', CURVE_COLOR).attr('stroke-width', 2).attr('d', lineGen);

    // Platform markers
    PLATFORM_MARKERS.forEach(({ label, n }) => {
      const cx = xScale(n);
      const cy = yScale(connections(n));
      g.append('line').attr('x1', cx).attr('y1', cy - 4).attr('x2', cx).attr('y2', innerH).attr('stroke', 'rgba(255,255,255,0.12)').attr('stroke-dasharray', '3,3');
      g.append('text').attr('x', cx).attr('y', cy - 8).attr('text-anchor', n > 20 ? 'end' : n > 8 ? 'middle' : 'start').attr('fill', '#6b6760').attr('font-family', MONO_FONT).attr('font-size', 9).text(label);
    });

    // Current position dot
    const cx = xScale(nodeCount);
    const cy = yScale(connections(nodeCount));
    g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 5).attr('fill', CURVE_COLOR).attr('stroke', '#fff').attr('stroke-width', 1.5).attr('stroke-opacity', 0.6);
    g.append('text').attr('x', cx + 8).attr('y', cy - 6).attr('fill', CURVE_COLOR).attr('font-family', MONO_FONT).attr('font-size', 10).attr('font-weight', '600').text(`${connections(nodeCount)}`);
  }, [nodeCount, dims]);

  return (
    <div ref={wrapperRef} className="w-full">
      <svg ref={svgRef} style={{ display: 'block', overflow: 'visible' }} />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MetcalfeLaw() {
  const [nodeCount, setNodeCount] = useState(DEFAULT_NODES);

  const handleSlider = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setNodeCount(Number(e.target.value));
  }, []);

  const connCount = connections(nodeCount);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Main visualization area */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Network diagram */}
        <div
          className="flex-1 bg-bg-surface border border-border-subtle rounded-xl overflow-hidden"
          style={{ minHeight: 360 }}
        >
          <div className="px-4 pt-3 pb-1 flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase tracking-widest">
              Network Graph
            </span>
            <span className="text-xs font-mono text-text-secondary">
              K<sub>{nodeCount}</sub> · {connCount} links
            </span>
          </div>
          <div style={{ height: 340 }}>
            <NetworkDiagram nodeCount={nodeCount} />
          </div>
        </div>

        {/* Value curve */}
        <div className="lg:w-72 xl:w-80 bg-bg-surface border border-border-subtle rounded-xl overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <span className="text-xs font-mono text-text-muted uppercase tracking-widest">
              Value Curve
            </span>
          </div>
          <div className="px-2 pb-4">
            <ValueCurve nodeCount={nodeCount} />
          </div>
        </div>
      </div>

      {/* Slider controls */}
      <div className="bg-bg-surface border border-border-subtle rounded-xl px-6 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <label htmlFor="metcalfe-slider" className="font-mono text-sm text-text-secondary">
            Network Size:{' '}
            <span className="text-text-primary font-semibold">{nodeCount} nodes</span>
          </label>
          <span className="font-mono text-sm text-text-secondary">
            Connections:{' '}
            <span className="text-phase-violet font-semibold">{connCount.toLocaleString()}</span>
          </span>
        </div>

        <input
          id="metcalfe-slider"
          type="range"
          min={MIN_NODES}
          max={MAX_NODES}
          value={nodeCount}
          onChange={handleSlider}
          className="w-full accent-phase-violet"
          style={{ appearance: 'auto', height: '4px', cursor: 'pointer' }}
        />

        <div className="flex justify-between mt-1">
          <span className="font-mono text-xs text-text-muted">{MIN_NODES}</span>
          <span className="font-mono text-xs text-text-muted">{MAX_NODES}</span>
        </div>
      </div>

      {/* Educational callout */}
      <div className="bg-bg-elevated border border-border-subtle rounded-xl px-6 py-5">
        <p className="text-text-secondary text-sm leading-relaxed font-serif">
          <span className="text-text-primary font-semibold">Metcalfe&apos;s Law</span> states that
          the value of a network is proportional to n²; where n is the number of users. This
          explains why platforms become powerful; and why leaving them is costly. Each new
          participant creates connections with every existing member.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 items-center">
          <div className="bg-bg-surface border border-border-subtle rounded-lg px-4 py-2 font-mono text-sm text-text-primary">
            V ∝ n(n−1)/2
          </div>
          <div className="font-mono text-xs text-text-muted">
            n = {nodeCount} → V = {connCount.toLocaleString()} connections
          </div>
        </div>
      </div>
    </div>
  );
}
