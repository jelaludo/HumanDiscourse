import { useRef, useEffect, useState, useCallback } from "react";
import * as d3 from "d3";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TopologyType = "random" | "scalefree" | "smallworld";

interface NodeDatum extends d3.SimulationNodeDatum {
  id: number;
  degree: number;
}

interface LinkDatum extends d3.SimulationLinkDatum<NodeDatum> {
  source: NodeDatum;
  target: NodeDatum;
}

interface GraphData {
  nodes: NodeDatum[];
  links: LinkDatum[];
}

// ---------------------------------------------------------------------------
// Spread colors per topology: base, light (source pulse), gradient range
// ---------------------------------------------------------------------------

const SPREAD_PALETTE: Record<TopologyType, { source: string; light: string; dark: string }> = {
  random:     { source: "#e8c842", light: "#f5e08a", dark: "#b89a20" },
  scalefree:  { source: "#5a8a6b", light: "#8abf9a", dark: "#2d5a3a" },
  smallworld: { source: "#4da6a6", light: "#7dd4d4", dark: "#1a6b6b" },
};

const GREYED_NODE = "#2a2924";
const LINK_IDLE = "rgba(255,255,255,0.05)";
const LINK_ACTIVE = "rgba(255,255,255,0.2)";
const PADDING = 20;

// ---------------------------------------------------------------------------
// Graph generators
// ---------------------------------------------------------------------------

const NODE_COUNT = 40;

function buildRandom(): GraphData {
  const nodes: NodeDatum[] = Array.from({ length: NODE_COUNT }, (_, i) => ({ id: i, degree: 0 }));
  const links: LinkDatum[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      if (Math.random() < 0.15) {
        links.push({ source: nodes[i], target: nodes[j] });
        nodes[i].degree++; nodes[j].degree++;
      }
    }
  }
  return { nodes, links };
}

function buildScaleFree(): GraphData {
  const nodes: NodeDatum[] = Array.from({ length: NODE_COUNT }, (_, i) => ({ id: i, degree: 0 }));
  const links: LinkDatum[] = [];
  links.push({ source: nodes[0], target: nodes[1] });
  links.push({ source: nodes[1], target: nodes[2] });
  links.push({ source: nodes[0], target: nodes[2] });
  nodes[0].degree = 2; nodes[1].degree = 2; nodes[2].degree = 2;
  for (let i = 3; i < NODE_COUNT; i++) {
    const existing = nodes.slice(0, i);
    const totalDeg = existing.reduce((s, n) => s + n.degree + 1, 0);
    const targets = new Set<number>();
    let att = 0;
    while (targets.size < 2 && att < 200) {
      att++;
      let pick = Math.random() * totalDeg;
      for (const n of existing) { pick -= n.degree + 1; if (pick <= 0 && !targets.has(n.id)) { targets.add(n.id); break; } }
    }
    for (const tid of targets) { links.push({ source: nodes[i], target: nodes[tid] }); nodes[i].degree++; nodes[tid].degree++; }
  }
  return { nodes, links };
}

function buildSmallWorld(): GraphData {
  const nodes: NodeDatum[] = Array.from({ length: NODE_COUNT }, (_, i) => ({ id: i, degree: 0 }));
  const K = 4; const p = 0.3;
  const edgeSet = new Set<string>();
  const links: LinkDatum[] = [];
  const ek = (a: number, b: number) => a < b ? `${a}-${b}` : `${b}-${a}`;
  const add = (a: number, b: number) => { if (a === b) return; const k = ek(a, b); if (!edgeSet.has(k)) { edgeSet.add(k); links.push({ source: nodes[a], target: nodes[b] }); nodes[a].degree++; nodes[b].degree++; } };
  for (let i = 0; i < NODE_COUNT; i++) for (let k = 1; k <= K / 2; k++) add(i, (i + k) % NODE_COUNT);
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let k = 1; k <= K / 2; k++) {
      if (Math.random() < p) {
        const j = (i + k) % NODE_COUNT; const key = ek(i, j);
        if (edgeSet.has(key)) {
          edgeSet.delete(key); const idx = links.findIndex((l) => ek(l.source.id, l.target.id) === key);
          if (idx !== -1) { links.splice(idx, 1); nodes[i].degree--; nodes[j].degree--; }
          let nj: number; let lc = 0;
          do { nj = Math.floor(Math.random() * NODE_COUNT); lc++; } while ((nj === i || edgeSet.has(ek(i, nj))) && lc < 100);
          if (lc < 100) add(i, nj);
        }
      }
    }
  }
  return { nodes, links };
}

function buildGraph(type: TopologyType): GraphData {
  switch (type) { case "random": return buildRandom(); case "scalefree": return buildScaleFree(); case "smallworld": return buildSmallWorld(); }
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

function computeStats(nodes: NodeDatum[], links: LinkDatum[]) {
  const n = nodes.length; const e = links.length;
  const avgDegree = n > 0 ? (2 * e) / n : 0;
  const adj: Map<number, Set<number>> = new Map();
  for (const nd of nodes) adj.set(nd.id, new Set());
  for (const lk of links) { adj.get(lk.source.id)!.add(lk.target.id); adj.get(lk.target.id)!.add(lk.source.id); }
  let cs = 0; let cc = 0;
  for (const nd of nodes) {
    const nb = [...(adj.get(nd.id) ?? [])]; const k = nb.length; if (k < 2) continue;
    let tri = 0; for (let i = 0; i < nb.length; i++) for (let j = i + 1; j < nb.length; j++) if (adj.get(nb[i])?.has(nb[j])) tri++;
    cs += (2 * tri) / (k * (k - 1)); cc++;
  }
  return { n, e, avgDegree, clustering: cc > 0 ? cs / cc : 0 };
}

// ---------------------------------------------------------------------------
// BFS with edge tracking
// ---------------------------------------------------------------------------

interface BFSResult {
  layers: number[][];
  edgesByLayer: Array<{ from: number; to: number }[]>;
}

function bfsWithEdges(startId: number, nodes: NodeDatum[], links: LinkDatum[]): BFSResult {
  const adj: Map<number, number[]> = new Map();
  for (const nd of nodes) adj.set(nd.id, []);
  for (const lk of links) { adj.get(lk.source.id)!.push(lk.target.id); adj.get(lk.target.id)!.push(lk.source.id); }

  const visited = new Set<number>([startId]);
  const layers: number[][] = [[startId]];
  const edgesByLayer: Array<{ from: number; to: number }[]> = [[]];

  while (true) {
    const current = layers[layers.length - 1];
    const next: number[] = [];
    const edges: { from: number; to: number }[] = [];
    for (const id of current) {
      for (const nb of adj.get(id) ?? []) {
        if (!visited.has(nb)) { visited.add(nb); next.push(nb); edges.push({ from: id, to: nb }); }
      }
    }
    if (next.length === 0) break;
    layers.push(next);
    edgesByLayer.push(edges);
  }
  return { layers, edgesByLayer };
}

function nodeRadius(degree: number, maxDegree: number): number {
  return 4 + (maxDegree > 0 ? degree / maxDegree : 0) * 12;
}

// ---------------------------------------------------------------------------
// Descriptions
// ---------------------------------------------------------------------------

const DESCRIPTIONS: Record<TopologyType, string> = {
  random: "Erdos-Renyi random graph: each possible edge exists with probability p=0.15. Connectivity is relatively uniform; no single node dominates influence.",
  scalefree: "Barabasi-Albert scale-free graph: nodes attach preferentially to high-degree hubs, producing a power-law distribution. A few hub nodes concentrate enormous influence.",
  smallworld: "Watts-Strogatz small-world graph: a ring lattice with random rewiring (p=0.3). High local clustering coexists with short global path lengths; characteristic of academic and professional networks.",
};

const TOPOLOGY_LABELS: Record<TopologyType, string> = {
  random: "Random", scalefree: "Scale-Free", smallworld: "Small-World",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function NetworkTopology() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<d3.Simulation<NodeDatum, LinkDatum> | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autoplayDoneRef = useRef(false);
  const graphRef = useRef<GraphData | null>(null);

  const [topology, setTopology] = useState<TopologyType>("random");
  const [graphData, setGraphData] = useState<GraphData>(() => buildGraph("random"));
  const [spreading, setSpreading] = useState(false);

  graphRef.current = graphData;
  const stats = computeStats(graphData.nodes, graphData.links);
  const maxDegree = Math.max(...graphData.nodes.map((n) => n.degree), 1);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  }, []);

  // ------------------------------------------------------------------
  // Spread animation driven entirely in D3
  // ------------------------------------------------------------------
  const startSpread = useCallback((topo: TopologyType, force?: boolean) => {
    const svgEl = svgRef.current;
    const data = graphRef.current;
    if (!svgEl || !data) return;
    if (!force && spreading) return;

    clearTimers();
    setSpreading(true);

    const svg = d3.select(svgEl);
    const palette = SPREAD_PALETTE[topo];
    const { nodes, links } = data;
    const md = Math.max(...nodes.map((n) => n.degree), 1);

    const startId = nodes[Math.floor(Math.random() * nodes.length)].id;
    const { layers, edgesByLayer } = bfsWithEdges(startId, nodes, links);
    const totalLayers = layers.length;

    // Reset all nodes to grey
    svg.selectAll<SVGCircleElement, NodeDatum>("circle")
      .transition().duration(200)
      .attr("fill", GREYED_NODE)
      .attr("stroke", "rgba(255,255,255,0.05)")
      .attr("stroke-width", 0.5);

    // Reset all links
    svg.selectAll<SVGLineElement, LinkDatum>("line")
      .transition().duration(200)
      .attr("stroke", LINK_IDLE)
      .attr("stroke-width", 0.5);

    // Remove old particles and pulse rings
    svg.selectAll(".spread-particle, .pulse-ring").remove();

    // Node lookup for positions
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    // Gradient: layer 0 = palette.source (bright), deeper layers → palette.dark
    const layerColor = (li: number) => {
      if (li === 0) return palette.source;
      const t = Math.min(li / Math.max(totalLayers - 1, 1), 1);
      return d3.interpolateRgb(palette.light, palette.dark)(t);
    };

    layers.forEach((layer, li) => {
      const delay = 800 + li * 500;

      const timer = setTimeout(() => {
        const color = layerColor(li);

        // Animate the edges for this layer: highlight + show travelling particles
        const layerEdges = edgesByLayer[li] ?? [];
        for (const edge of layerEdges) {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) continue;

          // Highlight the edge
          svg.selectAll<SVGLineElement, LinkDatum>("line")
            .filter((d) => {
              const sId = (d.source as NodeDatum).id;
              const tId = (d.target as NodeDatum).id;
              return (sId === edge.from && tId === edge.to) || (sId === edge.to && tId === edge.from);
            })
            .transition().duration(300)
            .attr("stroke", color)
            .attr("stroke-width", 1.5)
            .attr("stroke-opacity", 0.6);

          // Animated particle travelling along the edge
          const x1 = fromNode.x ?? 0; const y1 = fromNode.y ?? 0;
          const x2 = toNode.x ?? 0; const y2 = toNode.y ?? 0;

          svg.append("circle")
            .attr("class", "spread-particle")
            .attr("cx", x1).attr("cy", y1)
            .attr("r", 3)
            .attr("fill", palette.light)
            .attr("opacity", 0.9)
            .transition().duration(350).ease(d3.easeCubicOut)
            .attr("cx", x2).attr("cy", y2)
            .attr("r", 1.5)
            .attr("opacity", 0)
            .remove();
        }

        // Color the nodes in this layer
        for (const nodeId of layer) {
          svg.selectAll<SVGCircleElement, NodeDatum>("circle")
            .filter((d) => d.id === nodeId)
            .each(function () {
              const node = d3.select(this);

              if (li === 0) {
                // Source: pulsating ring effect
                const nd = nodeMap.get(nodeId);
                const r = nodeRadius(nd?.degree ?? 0, md);

                // Pulse ring
                const ring = svg.append("circle")
                  .attr("class", "pulse-ring")
                  .attr("cx", nd?.x ?? 0).attr("cy", nd?.y ?? 0)
                  .attr("r", r)
                  .attr("fill", "none")
                  .attr("stroke", palette.source)
                  .attr("stroke-width", 2)
                  .attr("opacity", 0.8);

                // Repeat pulse 3 times
                function pulse(count: number) {
                  if (count <= 0) { ring.remove(); return; }
                  ring
                    .attr("r", r).attr("opacity", 0.8).attr("stroke-width", 2)
                    .transition().duration(600).ease(d3.easeCubicOut)
                    .attr("r", r + 18).attr("opacity", 0).attr("stroke-width", 0.5)
                    .on("end", () => pulse(count - 1));
                }
                pulse(3);

                // Color the source node bright
                node.transition().duration(200)
                  .attr("fill", palette.source)
                  .attr("stroke", palette.light)
                  .attr("stroke-width", 2);
              } else {
                // Reached node: grow + flash bright, then settle to layer gradient color
                const nd = nodeMap.get(nodeId);
                const baseR = nodeRadius(nd?.degree ?? 0, md);
                node
                  .transition().duration(150)
                  .attr("r", baseR + 5)
                  .attr("fill", palette.light)
                  .attr("stroke", palette.light)
                  .attr("stroke-width", 2)
                  .transition().duration(500)
                  .attr("r", baseR)
                  .attr("fill", color)
                  .attr("stroke", color)
                  .attr("stroke-width", 1);
              }
            });
        }

        if (li === totalLayers - 1) {
          setSpreading(false);
        }
      }, delay);
      timersRef.current.push(timer);
    });
  }, [spreading, clearTimers]);

  // ------------------------------------------------------------------
  // Switch topology
  // ------------------------------------------------------------------
  const switchTopology = useCallback((t: TopologyType) => {
    clearTimers();
    setSpreading(false);
    autoplayDoneRef.current = false;
    setTopology(t);
    setGraphData(buildGraph(t));
  }, [clearTimers]);

  // ------------------------------------------------------------------
  // D3 force layout rendering
  // ------------------------------------------------------------------
  useEffect(() => {
    const svgEl = svgRef.current;
    const containerEl = containerRef.current;
    if (!svgEl || !containerEl) return;

    if (simulationRef.current) { simulationRef.current.stop(); simulationRef.current = null; }

    const width = containerEl.clientWidth || 600;
    const height = Math.round(width * (3 / 4));

    const svg = d3.select(svgEl).attr("width", width).attr("height", height);
    svg.selectAll("*").remove();

    const { nodes, links } = graphData;

    // Position nodes in a spread pattern
    for (const node of nodes) {
      if (node.x === undefined) {
        const angle = (node.id / NODE_COUNT) * 2 * Math.PI;
        const r = Math.min(width, height) * 0.38;
        node.x = width / 2 + Math.cos(angle) * r * (0.6 + Math.random() * 0.4);
        node.y = height / 2 + Math.sin(angle) * r * (0.6 + Math.random() * 0.4);
      }
    }

    const linkGroup = svg.append("g").attr("class", "links");
    const nodeGroup = svg.append("g").attr("class", "nodes");

    linkGroup.selectAll<SVGLineElement, LinkDatum>("line")
      .data(links).join("line")
      .attr("stroke", LINK_IDLE).attr("stroke-width", 0.5);

    nodeGroup.selectAll<SVGCircleElement, NodeDatum>("circle")
      .data(nodes, (d) => d.id).join("circle")
      .attr("r", (d) => nodeRadius(d.degree, maxDegree))
      .attr("fill", GREYED_NODE)
      .attr("stroke", "rgba(255,255,255,0.05)")
      .attr("stroke-width", 0.5)
      .call(
        d3.drag<SVGCircleElement, NodeDatum>()
          .on("start", (event, d) => { if (!event.active) simulationRef.current?.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
          .on("drag", (event, d) => { d.fx = event.x; d.fy = event.y; })
          .on("end", (event, d) => { if (!event.active) simulationRef.current?.alphaTarget(0); d.fx = null; d.fy = null; })
      );

    const simulation = d3.forceSimulation<NodeDatum>(nodes)
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("charge", d3.forceManyBody<NodeDatum>().strength(-120))
      .force("link", d3.forceLink<NodeDatum, LinkDatum>(links).id((d) => d.id).distance(30).strength(0.4))
      .force("collide", d3.forceCollide<NodeDatum>((d) => nodeRadius(d.degree, maxDegree) + 2))
      .force("x", d3.forceX<NodeDatum>(width / 2).strength(0.03))
      .force("y", d3.forceY<NodeDatum>(height / 2).strength(0.03))
      .on("tick", () => {
        for (const n of nodes) {
          const r = nodeRadius(n.degree, maxDegree);
          n.x = Math.max(PADDING + r, Math.min(width - PADDING - r, n.x ?? width / 2));
          n.y = Math.max(PADDING + r, Math.min(height - PADDING - r, n.y ?? height / 2));
        }
        svg.select<SVGGElement>("g.links").selectAll<SVGLineElement, LinkDatum>("line")
          .attr("x1", (d) => (d.source as NodeDatum).x ?? 0).attr("y1", (d) => (d.source as NodeDatum).y ?? 0)
          .attr("x2", (d) => (d.target as NodeDatum).x ?? 0).attr("y2", (d) => (d.target as NodeDatum).y ?? 0);
        svg.select<SVGGElement>("g.nodes").selectAll<SVGCircleElement, NodeDatum>("circle")
          .attr("cx", (d) => d.x ?? 0).attr("cy", (d) => d.y ?? 0);
      });

    simulationRef.current = simulation;

    // Autoplay spread after layout settles (force=true bypasses spreading guard)
    if (!autoplayDoneRef.current) {
      autoplayDoneRef.current = true;
      const t = setTimeout(() => startSpread(topology, true), 2000);
      timersRef.current.push(t);
    }

    return () => { simulation.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topology, graphData.nodes.length]);

  useEffect(() => {
    return () => { simulationRef.current?.stop(); clearTimers(); };
  }, [clearTimers]);

  return (
    <div className="bg-bg-surface border border-border-subtle rounded-xl overflow-hidden">
      <div className="px-6 pt-6 pb-4 border-b border-border-subtle">
        <h2 className="font-serif text-xl font-bold text-text-primary mb-1">Network Topology Explorer</h2>
        <p className="text-text-secondary text-sm">Watch how information spreads differently through each network structure.</p>
      </div>

      <div className="p-6 flex flex-col gap-5">
        <div className="flex gap-2 flex-wrap">
          {(["random", "scalefree", "smallworld"] as TopologyType[]).map((t) => (
            <button key={t} onClick={() => switchTopology(t)}
              className={["px-4 py-1.5 rounded-full text-sm font-mono border transition-colors duration-150",
                topology === t ? "bg-text-primary text-bg-primary border-text-primary" : "bg-transparent text-text-secondary border-border-default hover:text-text-primary"].join(" ")}>
              {TOPOLOGY_LABELS[t]}
            </button>
          ))}
          <button onClick={() => startSpread(topology, true)} disabled={spreading}
            className={["ml-auto px-4 py-1.5 rounded-full text-sm font-mono border transition-colors duration-150",
              spreading ? "opacity-50 cursor-not-allowed border-border-subtle text-text-muted" : "border-border-default text-text-primary hover:bg-bg-elevated"].join(" ")}>
            {spreading ? "Spreading..." : "↻ Replay"}
          </button>
        </div>

        <div ref={containerRef} className="w-full rounded-lg overflow-hidden bg-bg-primary border border-border-subtle">
          <svg ref={svgRef} className="w-full block" style={{ aspectRatio: "4/3" }} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Nodes", value: stats.n.toString() },
            { label: "Edges", value: stats.e.toString() },
            { label: "Avg Degree", value: stats.avgDegree.toFixed(2) },
            { label: "Clustering", value: stats.clustering.toFixed(3) },
          ].map(({ label, value }) => (
            <div key={label} className="bg-bg-elevated border border-border-subtle rounded-lg p-3 flex flex-col gap-1">
              <span className="text-text-muted text-xs font-mono uppercase tracking-wide">{label}</span>
              <span className="text-text-primary text-lg font-mono">{value}</span>
            </div>
          ))}
        </div>

        <p className="text-text-secondary text-sm leading-relaxed border-l-2 border-border-default pl-4">{DESCRIPTIONS[topology]}</p>

        <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
          <p className="text-text-secondary text-sm leading-relaxed italic">
            Network topology determines how ideas spread. Scale-free networks (like social media)
            concentrate influence in hubs; amplifying viral content. Small-world networks (like
            academic communities) balance local clustering with global reach. Random networks
            distribute influence more evenly but lack the tight communities that foster deep discussion.
          </p>
        </div>
      </div>
    </div>
  );
}
