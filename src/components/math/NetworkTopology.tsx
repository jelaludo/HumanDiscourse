import { useRef, useEffect, useState, useCallback } from "react";
import * as d3 from "d3";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TopologyType = "random" | "scalefree" | "smallworld";

interface NodeDatum extends d3.SimulationNodeDatum {
  id: number;
  degree: number;
  spreadState: "none" | "source" | "reached";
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
// Topology colors for spread: yellow, green, teal
// ---------------------------------------------------------------------------

const SPREAD_COLORS: Record<TopologyType, { source: string; reached: string; label: string }> = {
  random:     { source: "#e8c842", reached: "#d4a030", label: "yellow" },   // shades of yellow
  scalefree:  { source: "#5a8a6b", reached: "#3d6b4a", label: "green" },    // shades of green
  smallworld: { source: "#4da6a6", reached: "#2d8080", label: "teal" },     // shades of teal
};

const GREYED_NODE = "#3a3832";
const GREYED_NODE_STROKE = "rgba(255,255,255,0.08)";
const PADDING = 20;

// ---------------------------------------------------------------------------
// Graph generators
// ---------------------------------------------------------------------------

const NODE_COUNT = 40;

function buildRandom(): GraphData {
  const nodes: NodeDatum[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
    id: i, degree: 0, spreadState: "none",
  }));
  const links: LinkDatum[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let j = i + 1; j < NODE_COUNT; j++) {
      if (Math.random() < 0.15) {
        links.push({ source: nodes[i], target: nodes[j] });
        nodes[i].degree++;
        nodes[j].degree++;
      }
    }
  }
  return { nodes, links };
}

function buildScaleFree(): GraphData {
  const nodes: NodeDatum[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
    id: i, degree: 0, spreadState: "none",
  }));
  const links: LinkDatum[] = [];

  links.push({ source: nodes[0], target: nodes[1] });
  links.push({ source: nodes[1], target: nodes[2] });
  links.push({ source: nodes[0], target: nodes[2] });
  nodes[0].degree = 2; nodes[1].degree = 2; nodes[2].degree = 2;

  for (let i = 3; i < NODE_COUNT; i++) {
    const existingNodes = nodes.slice(0, i);
    const totalDegree = existingNodes.reduce((s, n) => s + n.degree + 1, 0);
    const targets = new Set<number>();
    const m = Math.min(2, existingNodes.length);
    let attempts = 0;
    while (targets.size < m && attempts < 200) {
      attempts++;
      let pick = Math.random() * totalDegree;
      for (const n of existingNodes) {
        pick -= n.degree + 1;
        if (pick <= 0 && !targets.has(n.id)) {
          targets.add(n.id);
          break;
        }
      }
    }
    for (const tid of targets) {
      links.push({ source: nodes[i], target: nodes[tid] });
      nodes[i].degree++;
      nodes[tid].degree++;
    }
  }
  return { nodes, links };
}

function buildSmallWorld(): GraphData {
  const nodes: NodeDatum[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
    id: i, degree: 0, spreadState: "none",
  }));
  const K = 4;
  const p = 0.3;
  const edgeSet = new Set<string>();
  const links: LinkDatum[] = [];
  const edgeKey = (a: number, b: number) => a < b ? `${a}-${b}` : `${b}-${a}`;
  const addEdge = (a: number, b: number) => {
    if (a === b) return;
    const key = edgeKey(a, b);
    if (!edgeSet.has(key)) {
      edgeSet.add(key);
      links.push({ source: nodes[a], target: nodes[b] });
      nodes[a].degree++;
      nodes[b].degree++;
    }
  };

  for (let i = 0; i < NODE_COUNT; i++) {
    for (let k = 1; k <= K / 2; k++) {
      addEdge(i, (i + k) % NODE_COUNT);
    }
  }
  for (let i = 0; i < NODE_COUNT; i++) {
    for (let k = 1; k <= K / 2; k++) {
      if (Math.random() < p) {
        const j = (i + k) % NODE_COUNT;
        const key = edgeKey(i, j);
        if (edgeSet.has(key)) {
          edgeSet.delete(key);
          const idx = links.findIndex((l) => edgeKey(l.source.id, l.target.id) === key);
          if (idx !== -1) { links.splice(idx, 1); nodes[i].degree--; nodes[j].degree--; }
          let newJ: number;
          let lc = 0;
          do { newJ = Math.floor(Math.random() * NODE_COUNT); lc++; }
          while ((newJ === i || edgeSet.has(edgeKey(i, newJ))) && lc < 100);
          if (lc < 100) addEdge(i, newJ);
        }
      }
    }
  }
  return { nodes, links };
}

function buildGraph(type: TopologyType): GraphData {
  switch (type) {
    case "random": return buildRandom();
    case "scalefree": return buildScaleFree();
    case "smallworld": return buildSmallWorld();
  }
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

function computeStats(nodes: NodeDatum[], links: LinkDatum[]) {
  const n = nodes.length;
  const e = links.length;
  const avgDegree = n > 0 ? (2 * e) / n : 0;
  const adj: Map<number, Set<number>> = new Map();
  for (const node of nodes) adj.set(node.id, new Set());
  for (const link of links) {
    adj.get(link.source.id)!.add(link.target.id);
    adj.get(link.target.id)!.add(link.source.id);
  }
  let clusterSum = 0;
  let clusterCount = 0;
  for (const node of nodes) {
    const neighbors = [...(adj.get(node.id) ?? [])];
    const k = neighbors.length;
    if (k < 2) continue;
    let triangles = 0;
    for (let i = 0; i < neighbors.length; i++) {
      for (let j = i + 1; j < neighbors.length; j++) {
        if (adj.get(neighbors[i])?.has(neighbors[j])) triangles++;
      }
    }
    clusterSum += (2 * triangles) / (k * (k - 1));
    clusterCount++;
  }
  const clustering = clusterCount > 0 ? clusterSum / clusterCount : 0;
  return { n, e, avgDegree, clustering };
}

// ---------------------------------------------------------------------------
// BFS
// ---------------------------------------------------------------------------

function bfsLayers(startId: number, nodes: NodeDatum[], links: LinkDatum[]): number[][] {
  const adj: Map<number, number[]> = new Map();
  for (const node of nodes) adj.set(node.id, []);
  for (const link of links) {
    adj.get(link.source.id)!.push(link.target.id);
    adj.get(link.target.id)!.push(link.source.id);
  }
  const visited = new Set<number>([startId]);
  const layers: number[][] = [[startId]];
  while (true) {
    const current = layers[layers.length - 1];
    const next: number[] = [];
    for (const id of current) {
      for (const nb of adj.get(id) ?? []) {
        if (!visited.has(nb)) { visited.add(nb); next.push(nb); }
      }
    }
    if (next.length === 0) break;
    layers.push(next);
  }
  return layers;
}

// ---------------------------------------------------------------------------
// Node visuals
// ---------------------------------------------------------------------------

function nodeColor(node: NodeDatum, topology: TopologyType): string {
  const colors = SPREAD_COLORS[topology];
  if (node.spreadState === "source") return colors.source;
  if (node.spreadState === "reached") return colors.reached;
  return GREYED_NODE;
}

function nodeRadius(degree: number, maxDegree: number): number {
  const t = maxDegree > 0 ? degree / maxDegree : 0;
  return 4 + t * 12;
}

// ---------------------------------------------------------------------------
// Descriptions
// ---------------------------------------------------------------------------

const DESCRIPTIONS: Record<TopologyType, string> = {
  random:
    "Erdos-Renyi random graph: each possible edge exists with probability p=0.15. Connectivity is relatively uniform; no single node dominates influence.",
  scalefree:
    "Barabasi-Albert scale-free graph: nodes attach preferentially to high-degree hubs, producing a power-law distribution. A few hub nodes concentrate enormous influence.",
  smallworld:
    "Watts-Strogatz small-world graph: a ring lattice with random rewiring (p=0.3). High local clustering coexists with short global path lengths; characteristic of academic and professional networks.",
};

const TOPOLOGY_LABELS: Record<TopologyType, string> = {
  random: "Random",
  scalefree: "Scale-Free",
  smallworld: "Small-World",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function NetworkTopology() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<d3.Simulation<NodeDatum, LinkDatum> | null>(null);
  const animationRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autoplayDoneRef = useRef(false);

  const [topology, setTopology] = useState<TopologyType>("random");
  const [graphData, setGraphData] = useState<GraphData>(() => buildGraph("random"));
  const [spreading, setSpreading] = useState(false);

  const stats = computeStats(graphData.nodes, graphData.links);
  const maxDegree = Math.max(...graphData.nodes.map((n) => n.degree), 1);

  // ------------------------------------------------------------------
  // Clear all pending timeouts
  // ------------------------------------------------------------------
  const clearTimers = useCallback(() => {
    for (const t of animationRef.current) clearTimeout(t);
    animationRef.current = [];
  }, []);

  // ------------------------------------------------------------------
  // Start spread (can be called externally or by autoplay)
  // ------------------------------------------------------------------
  const startSpread = useCallback((data: GraphData, topo: TopologyType) => {
    clearTimers();
    setSpreading(true);

    const { nodes, links } = data;
    // Reset all nodes to none
    const resetNodes = nodes.map((n) => ({ ...n, spreadState: "none" as const }));

    const startId = resetNodes[Math.floor(Math.random() * resetNodes.length)].id;
    const layers = bfsLayers(startId, resetNodes, links);

    setGraphData({ nodes: resetNodes, links });

    layers.forEach((layer, layerIndex) => {
      const timer = setTimeout(() => {
        setGraphData((cur) => {
          const updatedNodes = cur.nodes.map((n) => {
            if (layer.includes(n.id)) {
              return { ...n, spreadState: layerIndex === 0 ? ("source" as const) : ("reached" as const) };
            }
            return n;
          });
          return { nodes: updatedNodes, links: cur.links };
        });

        if (layerIndex === layers.length - 1) {
          setSpreading(false);
        }
      }, 800 + layerIndex * 400); // slight initial delay + 400ms per layer
      animationRef.current.push(timer);
    });
  }, [clearTimers]);

  // ------------------------------------------------------------------
  // Switch topology
  // ------------------------------------------------------------------
  const switchTopology = useCallback((t: TopologyType) => {
    clearTimers();
    setSpreading(false);
    autoplayDoneRef.current = false;
    setTopology(t);
    const newGraph = buildGraph(t);
    setGraphData(newGraph);
  }, [clearTimers]);

  // ------------------------------------------------------------------
  // D3 rendering
  // ------------------------------------------------------------------
  useEffect(() => {
    const svgEl = svgRef.current;
    const containerEl = containerRef.current;
    if (!svgEl || !containerEl) return;

    if (simulationRef.current) {
      simulationRef.current.stop();
      simulationRef.current = null;
    }

    const width = containerEl.clientWidth || 600;
    const height = Math.round(width * (3 / 4));

    const svg = d3.select(svgEl).attr("width", width).attr("height", height);
    svg.selectAll("*").remove();

    const { nodes, links } = graphData;

    // Spread nodes across the full area initially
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

    linkGroup
      .selectAll<SVGLineElement, LinkDatum>("line")
      .data(links)
      .join("line")
      .attr("stroke", "rgba(255,255,255,0.06)")
      .attr("stroke-width", 0.5);

    nodeGroup
      .selectAll<SVGCircleElement, NodeDatum>("circle")
      .data(nodes, (d) => d.id)
      .join("circle")
      .attr("r", (d) => nodeRadius(d.degree, maxDegree))
      .attr("fill", (d) => nodeColor(d, topology))
      .attr("stroke", GREYED_NODE_STROKE)
      .attr("stroke-width", 0.5)
      .call(
        d3.drag<SVGCircleElement, NodeDatum>()
          .on("start", (event, d) => {
            if (!event.active) simulationRef.current?.alphaTarget(0.3).restart();
            d.fx = d.x; d.fy = d.y;
          })
          .on("drag", (event, d) => { d.fx = event.x; d.fy = event.y; })
          .on("end", (event, d) => {
            if (!event.active) simulationRef.current?.alphaTarget(0);
            d.fx = null; d.fy = null;
          })
      );

    // Use stronger charge to fill space, with bounding box clamping
    const simulation = d3
      .forceSimulation<NodeDatum>(nodes)
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("charge", d3.forceManyBody<NodeDatum>().strength(-120))
      .force("link", d3.forceLink<NodeDatum, LinkDatum>(links).id((d) => d.id).distance(30).strength(0.4))
      .force("collide", d3.forceCollide<NodeDatum>((d) => nodeRadius(d.degree, maxDegree) + 2))
      .force("x", d3.forceX<NodeDatum>(width / 2).strength(0.03))
      .force("y", d3.forceY<NodeDatum>(height / 2).strength(0.03))
      .on("tick", () => {
        // Clamp to bounds
        for (const n of nodes) {
          const r = nodeRadius(n.degree, maxDegree);
          n.x = Math.max(PADDING + r, Math.min(width - PADDING - r, n.x ?? width / 2));
          n.y = Math.max(PADDING + r, Math.min(height - PADDING - r, n.y ?? height / 2));
        }

        svg.select<SVGGElement>("g.links").selectAll<SVGLineElement, LinkDatum>("line")
          .attr("x1", (d) => (d.source as NodeDatum).x ?? 0)
          .attr("y1", (d) => (d.source as NodeDatum).y ?? 0)
          .attr("x2", (d) => (d.target as NodeDatum).x ?? 0)
          .attr("y2", (d) => (d.target as NodeDatum).y ?? 0);

        svg.select<SVGGElement>("g.nodes").selectAll<SVGCircleElement, NodeDatum>("circle")
          .attr("cx", (d) => d.x ?? 0)
          .attr("cy", (d) => d.y ?? 0);
      });

    simulationRef.current = simulation;

    // Autoplay: start spread after simulation settles
    if (!autoplayDoneRef.current) {
      autoplayDoneRef.current = true;
      const autoTimer = setTimeout(() => {
        startSpread(graphData, topology);
      }, 1500);
      animationRef.current.push(autoTimer);
    }

    return () => { simulation.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topology, graphData.nodes.length]);

  // Update node colors when spread state changes
  useEffect(() => {
    if (!svgRef.current) return;
    d3.select(svgRef.current)
      .selectAll<SVGCircleElement, NodeDatum>("circle")
      .data(graphData.nodes, (d) => d.id)
      .transition()
      .duration(300)
      .attr("fill", (d) => nodeColor(d, topology));
  }, [graphData.nodes, maxDegree, topology]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      simulationRef.current?.stop();
      clearTimers();
    };
  }, [clearTimers]);

  return (
    <div className="bg-bg-surface border border-border-subtle rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-border-subtle">
        <h2 className="font-serif text-xl font-bold text-text-primary mb-1">
          Network Topology Explorer
        </h2>
        <p className="text-text-secondary text-sm">
          Watch how information spreads differently through each network structure.
        </p>
      </div>

      <div className="p-6 flex flex-col gap-5">
        {/* Topology toggle pills */}
        <div className="flex gap-2 flex-wrap">
          {(["random", "scalefree", "smallworld"] as TopologyType[]).map((t) => (
            <button
              key={t}
              onClick={() => switchTopology(t)}
              className={[
                "px-4 py-1.5 rounded-full text-sm font-mono border transition-colors duration-150",
                topology === t
                  ? "bg-text-primary text-bg-primary border-text-primary"
                  : "bg-transparent text-text-secondary border-border-default hover:text-text-primary hover:border-border-subtle",
              ].join(" ")}
            >
              {TOPOLOGY_LABELS[t]}
            </button>
          ))}

          <button
            onClick={() => startSpread(graphData, topology)}
            disabled={spreading}
            className={[
              "ml-auto px-4 py-1.5 rounded-full text-sm font-mono border transition-colors duration-150",
              spreading
                ? "opacity-50 cursor-not-allowed border-border-subtle text-text-muted"
                : "border-border-default text-text-primary hover:bg-bg-elevated",
            ].join(" ")}
          >
            {spreading ? "Spreading..." : "↻ Replay Spread"}
          </button>
        </div>

        {/* SVG graph */}
        <div ref={containerRef} className="w-full rounded-lg overflow-hidden bg-bg-primary border border-border-subtle">
          <svg ref={svgRef} className="w-full block" style={{ aspectRatio: "4/3" }} />
        </div>

        {/* Stats panel */}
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

        {/* Topology description */}
        <p className="text-text-secondary text-sm leading-relaxed border-l-2 border-border-default pl-4">
          {DESCRIPTIONS[topology]}
        </p>

        {/* Educational callout */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg p-4">
          <p className="text-text-secondary text-sm leading-relaxed italic">
            Network topology determines how ideas spread. Scale-free networks (like social media)
            concentrate influence in hubs; amplifying viral content. Small-world networks (like
            academic communities) balance local clustering with global reach. Random networks
            distribute influence more evenly but lack the tight communities that foster deep
            discussion.
          </p>
        </div>
      </div>
    </div>
  );
}
