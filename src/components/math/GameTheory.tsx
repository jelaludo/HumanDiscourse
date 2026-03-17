import { useRef, useState, useEffect, useCallback } from "react";
import * as d3 from "d3";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PayoffMatrix {
  ttReward: number; // truth vs truth  (row player)
  taReward: number; // truth vs attention (row player)
  atReward: number; // attention vs truth (row player)
  aaReward: number; // attention vs attention (row player)
}

interface RoundSnapshot {
  round: number;
  truthCount: number;
  attentionCount: number;
}

type SimStatus = "idle" | "running" | "finished";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TOTAL_AGENTS = 100;
const MAX_ROUNDS = 200;
const COLOR_TRUTH = "#7a8adf";
const COLOR_ATTENTION = "#c05a5a";

const PRESETS: Record<string, { label: string; matrix: PayoffMatrix }> = {
  social: {
    label: "Social Media",
    matrix: { ttReward: 3, taReward: 0, atReward: 7, aaReward: 1 },
  },
  academic: {
    label: "Academic Journal",
    matrix: { ttReward: 5, taReward: 0, atReward: 3, aaReward: 1 },
  },
  balanced: {
    label: "Balanced Platform",
    matrix: { ttReward: 4, taReward: 1, atReward: 5, aaReward: 2 },
  },
};

const DEFAULT_MATRIX: PayoffMatrix = {
  ttReward: 3,
  taReward: 0,
  atReward: 5,
  aaReward: 1,
};

// ---------------------------------------------------------------------------
// Simulation logic (pure, no React)
// ---------------------------------------------------------------------------

function simulateAll(matrix: PayoffMatrix): RoundSnapshot[] {
  const snapshots: RoundSnapshot[] = [];

  // Each agent has a strategy: true = truth-seeker, false = attention-seeker
  let agents: boolean[] = Array.from(
    { length: TOTAL_AGENTS },
    (_, i) => i < TOTAL_AGENTS / 2
  );

  // cumulative payoffs per agent
  let payoffs = new Array<number>(TOTAL_AGENTS).fill(0);

  snapshots.push({
    round: 0,
    truthCount: agents.filter(Boolean).length,
    attentionCount: agents.filter((a) => !a).length,
  });

  for (let r = 1; r <= MAX_ROUNDS; r++) {
    // Shuffle indices to form random pairs
    const indices = d3.shuffle(d3.range(TOTAL_AGENTS));

    for (let i = 0; i < indices.length - 1; i += 2) {
      const a = indices[i];
      const b = indices[i + 1];
      const aIsT = agents[a];
      const bIsT = agents[b];

      let payA: number;
      let payB: number;

      if (aIsT && bIsT) {
        payA = matrix.ttReward;
        payB = matrix.ttReward;
      } else if (aIsT && !bIsT) {
        payA = matrix.taReward;
        payB = matrix.atReward;
      } else if (!aIsT && bIsT) {
        payA = matrix.atReward;
        payB = matrix.taReward;
      } else {
        payA = matrix.aaReward;
        payB = matrix.aaReward;
      }

      payoffs[a] += payA;
      payoffs[b] += payB;
    }

    // Evolutionary step: compute mean payoff per strategy group
    let truthTotal = 0;
    let truthN = 0;
    let attentionTotal = 0;
    let attentionN = 0;

    for (let i = 0; i < TOTAL_AGENTS; i++) {
      if (agents[i]) {
        truthTotal += payoffs[i];
        truthN++;
      } else {
        attentionTotal += payoffs[i];
        attentionN++;
      }
    }

    const truthMean = truthN > 0 ? truthTotal / truthN : 0;
    const attentionMean = attentionN > 0 ? attentionTotal / attentionN : 0;

    // Each agent that is in the lower-performing group switches with probability
    // proportional to the performance gap (Fermi rule, simplified)
    const gap = Math.abs(truthMean - attentionMean);
    const switchProb = Math.min(0.8, gap / 20);

    const newAgents = agents.slice();
    for (let i = 0; i < TOTAL_AGENTS; i++) {
      const myMean = agents[i] ? truthMean : attentionMean;
      const otherMean = agents[i] ? attentionMean : truthMean;
      if (otherMean > myMean && Math.random() < switchProb) {
        newAgents[i] = !agents[i];
      }
    }

    agents = newAgents;
    payoffs = new Array<number>(TOTAL_AGENTS).fill(0);

    const truthCount = agents.filter(Boolean).length;
    snapshots.push({ round: r, truthCount, attentionCount: TOTAL_AGENTS - truthCount });

    // Early exit if one strategy takes over completely
    if (truthCount === 0 || truthCount === TOTAL_AGENTS) {
      break;
    }
  }

  return snapshots;
}

// ---------------------------------------------------------------------------
// Number input cell for the payoff matrix
// ---------------------------------------------------------------------------

function PayoffCell({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled: boolean;
}) {
  const [raw, setRaw] = useState(String(value));

  useEffect(() => {
    setRaw(String(value));
  }, [value]);

  return (
    <input
      type="number"
      min={0}
      max={10}
      step={1}
      disabled={disabled}
      value={raw}
      onChange={(e) => {
        setRaw(e.target.value);
        const n = parseFloat(e.target.value);
        if (!isNaN(n) && n >= 0) onChange(n);
      }}
      className="w-14 text-center bg-bg-elevated border border-border-default rounded px-1 py-1
                 font-mono text-sm text-text-primary
                 focus:outline-none focus:border-phase-violet
                 disabled:opacity-40 disabled:cursor-not-allowed"
    />
  );
}

// ---------------------------------------------------------------------------
// Matrix cell with hover tooltip
// ---------------------------------------------------------------------------

function MatrixCell({
  value,
  onChange,
  disabled,
  hint,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled: boolean;
  hint: string;
}) {
  const [showHint, setShowHint] = useState(false);

  return (
    <div
      className="flex justify-center relative"
      onMouseEnter={() => setShowHint(true)}
      onMouseLeave={() => setShowHint(false)}
    >
      <PayoffCell value={value} onChange={onChange} disabled={disabled} />
      {showHint && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50
                        bg-bg-elevated border border-border-default rounded-lg px-3 py-2
                        text-xs text-text-secondary font-serif leading-relaxed
                        w-56 shadow-lg pointer-events-none">
          {hint}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// D3 chart
// ---------------------------------------------------------------------------

const MARGIN = { top: 16, right: 20, bottom: 36, left: 44 };

function useChart(
  svgRef: React.RefObject<SVGSVGElement | null>,
  snapshots: RoundSnapshot[],
  currentRound: number,
  totalRounds: number
) {
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || snapshots.length === 0) return;

    const width = svgEl.clientWidth || 600;
    const height = svgEl.clientHeight || 260;
    const innerW = width - MARGIN.left - MARGIN.right;
    const innerH = height - MARGIN.top - MARGIN.bottom;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

    const xScale = d3
      .scaleLinear()
      .domain([0, totalRounds])
      .range([0, innerW]);

    const yScale = d3.scaleLinear().domain([0, 100]).range([innerH, 0]);

    // Background grid lines
    g.append("g")
      .attr("class", "grid")
      .selectAll("line")
      .data([0, 25, 50, 75, 100])
      .join("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", (d) => yScale(d))
      .attr("y2", (d) => yScale(d))
      .attr("stroke", "rgba(255,255,255,0.06)")
      .attr("stroke-width", 1);

    // X axis
    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(xScale)
          .ticks(Math.min(8, totalRounds))
          .tickSize(4)
      )
      .call((ax) => {
        ax.select(".domain").attr("stroke", "rgba(255,255,255,0.15)");
        ax.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.15)");
        ax.selectAll(".tick text")
          .attr("fill", "#6b6760")
          .attr("font-family", "JetBrains Mono, monospace")
          .attr("font-size", "11px");
      });

    // Y axis
    g.append("g")
      .call(
        d3
          .axisLeft(yScale)
          .ticks(5)
          .tickFormat((d) => `${d}%`)
          .tickSize(4)
      )
      .call((ax) => {
        ax.select(".domain").attr("stroke", "rgba(255,255,255,0.15)");
        ax.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.15)");
        ax.selectAll(".tick text")
          .attr("fill", "#6b6760")
          .attr("font-family", "JetBrains Mono, monospace")
          .attr("font-size", "11px");
      });

    // Axis labels
    g.append("text")
      .attr("x", innerW / 2)
      .attr("y", innerH + 30)
      .attr("text-anchor", "middle")
      .attr("fill", "#6b6760")
      .attr("font-size", "11px")
      .attr("font-family", "JetBrains Mono, monospace")
      .text("Round");

    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -34)
      .attr("text-anchor", "middle")
      .attr("fill", "#6b6760")
      .attr("font-size", "11px")
      .attr("font-family", "JetBrains Mono, monospace")
      .text("% of Population");

    // Only draw up to currentRound index
    const visible = snapshots.slice(0, currentRound + 1);

    if (visible.length < 2) return;

    const truthLine = d3
      .area<RoundSnapshot>()
      .x((d) => xScale(d.round))
      .y0(innerH)
      .y1((d) => yScale((d.truthCount / TOTAL_AGENTS) * 100))
      .curve(d3.curveMonotoneX);

    const attentionLine = d3
      .area<RoundSnapshot>()
      .x((d) => xScale(d.round))
      .y0(0)
      .y1((d) => yScale((d.truthCount / TOTAL_AGENTS) * 100))
      .curve(d3.curveMonotoneX);

    // Truth area (from bottom)
    g.append("path")
      .datum(visible)
      .attr("fill", COLOR_TRUTH)
      .attr("fill-opacity", 0.25)
      .attr("stroke", COLOR_TRUTH)
      .attr("stroke-width", 1.5)
      .attr("d", truthLine);

    // Attention area (from top)
    g.append("path")
      .datum(visible)
      .attr("fill", COLOR_ATTENTION)
      .attr("fill-opacity", 0.25)
      .attr("stroke", COLOR_ATTENTION)
      .attr("stroke-width", 1.5)
      .attr("d", attentionLine);

    // Cursor line at current round
    if (currentRound > 0 && currentRound < snapshots.length) {
      const cursorX = xScale(snapshots[currentRound].round);
      g.append("line")
        .attr("x1", cursorX)
        .attr("x2", cursorX)
        .attr("y1", 0)
        .attr("y2", innerH)
        .attr("stroke", "rgba(255,255,255,0.35)")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "3 3");
    }
  }, [svgRef, snapshots, currentRound, totalRounds]);
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function GameTheory() {
  const [matrix, setMatrix] = useState<PayoffMatrix>(DEFAULT_MATRIX);
  const [status, setStatus] = useState<SimStatus>("idle");
  const [snapshots, setSnapshots] = useState<RoundSnapshot[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [speed, setSpeed] = useState(40); // ms per tick (lower = faster)
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const snapshotsRef = useRef<RoundSnapshot[]>([]);
  const roundRef = useRef(0);

  const totalRounds = snapshots.length > 0 ? snapshots[snapshots.length - 1].round : MAX_ROUNDS;

  useChart(svgRef, snapshots, currentRound, totalRounds);

  const stopInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stopInterval();
    setStatus("idle");
    setSnapshots([]);
    setCurrentRound(0);
    snapshotsRef.current = [];
    roundRef.current = 0;
  }, [stopInterval]);

  // Reset whenever matrix changes while not running
  useEffect(() => {
    if (status !== "running") {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matrix]);

  const runSimulation = useCallback(() => {
    stopInterval();
    setStatus("running");
    setCurrentRound(0);

    const allSnapshots = simulateAll(matrix);
    snapshotsRef.current = allSnapshots;
    roundRef.current = 0;

    setSnapshots(allSnapshots);
    setCurrentRound(0);

    intervalRef.current = setInterval(() => {
      roundRef.current += 1;
      const snap = snapshotsRef.current;

      if (roundRef.current >= snap.length - 1) {
        setCurrentRound(snap.length - 1);
        stopInterval();
        setStatus("finished");
      } else {
        setCurrentRound(roundRef.current);
      }
    }, speed);
  }, [matrix, speed, stopInterval]);

  // Update speed without restarting
  useEffect(() => {
    if (status === "running" && intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        roundRef.current += 1;
        const snap = snapshotsRef.current;
        if (roundRef.current >= snap.length - 1) {
          setCurrentRound(snap.length - 1);
          stopInterval();
          setStatus("finished");
        } else {
          setCurrentRound(roundRef.current);
        }
      }, speed);
    }
    // intentionally only react to speed changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);

  useEffect(() => {
    return () => stopInterval();
  }, [stopInterval]);

  const applyPreset = (key: string) => {
    setActivePreset(key);
    setMatrix(PRESETS[key].matrix);
    // reset will fire from matrix change effect
  };

  const setMatrixField = (field: keyof PayoffMatrix, value: number) => {
    setActivePreset(null);
    setMatrix((prev) => ({ ...prev, [field]: value }));
  };

  // Current snapshot for stats
  const current = snapshots[currentRound];
  const truthPct = current
    ? Math.round((current.truthCount / TOTAL_AGENTS) * 100)
    : 50;
  const attentionPct = current ? 100 - truthPct : 50;

  // Determine equilibrium label
  let equilibriumLabel = "";
  let equilibriumColor = "#a09b8c";
  if (status === "finished" && current) {
    if (current.truthCount >= 90) {
      equilibriumLabel = "Nash Equilibrium: Truth Dominant";
      equilibriumColor = COLOR_TRUTH;
    } else if (current.attentionCount >= 90) {
      equilibriumLabel = "Nash Equilibrium: Attention Dominant";
      equilibriumColor = COLOR_ATTENTION;
    } else {
      equilibriumLabel = "Coexistence Equilibrium";
      equilibriumColor = "#c9a84c";
    }
  }

  const isRunning = status === "running";
  const hasRun = snapshots.length > 0;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="font-serif text-2xl font-bold text-text-primary mb-1">
          Game Theory Simulator
        </h2>
        <p className="text-text-secondary text-sm leading-relaxed">
          An iterated prisoner's dilemma between truth-seeking and
          attention-seeking agents. Platform incentive design determines which
          strategy wins.
        </p>
      </div>

      {/* Preset scenario buttons */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(PRESETS).map(([key, preset]) => (
          <button
            key={key}
            onClick={() => applyPreset(key)}
            disabled={isRunning}
            className={`px-3 py-1.5 rounded text-sm font-mono border transition-colors
              ${
                activePreset === key
                  ? "bg-bg-elevated border-border-default text-text-primary"
                  : "bg-bg-surface border-border-subtle text-text-secondary hover:border-border-default hover:text-text-primary"
              }
              disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {preset.label}
          </button>
        ))}
        <span className="text-text-muted text-xs self-center ml-1 font-mono">
          preset scenarios
        </span>
      </div>

      {/* Payoff matrix editor */}
      <div className="bg-bg-surface border border-border-subtle rounded-lg p-4">
        <h3 className="text-text-secondary text-xs font-mono uppercase tracking-wider mb-4">
          Payoff Matrix (row player reward)
        </h3>
        <div className="grid grid-cols-[1fr_auto_auto] gap-y-2 gap-x-4 items-center">
          {/* Header row */}
          <div />
          <div className="text-center text-xs font-mono text-phase-violet px-2">
            Truth-seeker
          </div>
          <div className="text-center text-xs font-mono text-phase-red px-2">
            Attention-seeker
          </div>

          {/* Truth-seeker row */}
          <div className="text-xs font-mono text-phase-violet text-right pr-2 whitespace-nowrap">
            Truth-seeker
          </div>
          <MatrixCell
            value={matrix.ttReward}
            onChange={(v) => setMatrixField("ttReward", v)}
            disabled={isRunning}
            hint="Mutual cooperation reward. When both share accurate content; both benefit equally. Higher = stronger incentive to cooperate."
          />
          <MatrixCell
            value={matrix.taReward}
            onChange={(v) => setMatrixField("taReward", v)}
            disabled={isRunning}
            hint="Sucker's payoff. A truth-seeker engaging with a sensationalist gets drowned out. Low values mean honest actors are punished."
          />

          {/* Attention-seeker row */}
          <div className="text-xs font-mono text-phase-red text-right pr-2 whitespace-nowrap">
            Attention-seeker
          </div>
          <MatrixCell
            value={matrix.atReward}
            onChange={(v) => setMatrixField("atReward", v)}
            disabled={isRunning}
            hint="Temptation to defect. Sensationalism against honest content grabs attention. High values create strong incentive to be outrageous."
          />
          <MatrixCell
            value={matrix.aaReward}
            onChange={(v) => setMatrixField("aaReward", v)}
            disabled={isRunning}
            hint="Mutual defection. When everyone posts outrage bait; nobody stands out. Low values reflect the race to the bottom."
          />
        </div>
      </div>

      {/* D3 chart */}
      <div className="bg-bg-surface border border-border-subtle rounded-lg p-3">
        {/* Legend */}
        <div className="flex gap-4 mb-2 px-1">
          <div className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: COLOR_TRUTH, opacity: 0.7 }}
            />
            <span className="text-xs font-mono text-text-secondary">
              Truth-seekers
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: COLOR_ATTENTION, opacity: 0.7 }}
            />
            <span className="text-xs font-mono text-text-secondary">
              Attention-seekers
            </span>
          </div>
        </div>

        <svg
          ref={svgRef}
          width="100%"
          height="260"
          className="block w-full"
          style={{ background: "transparent" }}
        >
          {!hasRun && (
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#6b6760"
              fontSize="13"
              fontFamily="JetBrains Mono, monospace"
            >
              Run simulation to see population dynamics
            </text>
          )}
        </svg>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4">
        <button
          onClick={runSimulation}
          disabled={isRunning}
          className="px-5 py-2 rounded bg-phase-violet text-bg-primary font-mono text-sm font-medium
                     hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          style={{ backgroundColor: COLOR_TRUTH }}
        >
          {status === "finished" ? "Run Again" : "Run Simulation"}
        </button>

        <button
          onClick={reset}
          disabled={!hasRun && status === "idle"}
          className="px-4 py-2 rounded border border-border-default text-text-secondary font-mono text-sm
                     hover:text-text-primary hover:border-border-default disabled:opacity-30 disabled:cursor-not-allowed
                     transition-colors"
        >
          Reset
        </button>

        {/* Speed slider */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-text-muted text-xs font-mono">Fast</span>
          <input
            type="range"
            min={10}
            max={200}
            step={10}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-24 accent-phase-violet"
          />
          <span className="text-text-muted text-xs font-mono">Slow</span>
        </div>
      </div>

      {/* Status bar */}
      {hasRun && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-bg-elevated border border-border-subtle rounded-lg px-4 py-3">
          <div className="font-mono text-sm text-text-secondary">
            Round{" "}
            <span className="text-text-primary font-medium">
              {current?.round ?? 0}
            </span>
            <span className="text-text-muted"> / {totalRounds}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-sm">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: COLOR_TRUTH }}
            />
            <span style={{ color: COLOR_TRUTH }}>{truthPct}%</span>
            <span className="text-text-muted text-xs ml-0.5">
              ({current?.truthCount ?? 50} agents)
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-sm">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: COLOR_ATTENTION }}
            />
            <span style={{ color: COLOR_ATTENTION }}>{attentionPct}%</span>
            <span className="text-text-muted text-xs ml-0.5">
              ({current?.attentionCount ?? 50} agents)
            </span>
          </div>

          {equilibriumLabel && (
            <div
              className="font-mono text-xs ml-auto"
              style={{ color: equilibriumColor }}
            >
              {equilibriumLabel}
            </div>
          )}
        </div>
      )}

      {/* Educational callout */}
      <div className="bg-bg-elevated border border-border-subtle rounded-lg px-5 py-4">
        <p className="text-text-secondary text-sm leading-relaxed font-serif">
          This simulation models discourse platforms as iterated games. When
          engagement rewards outweigh accuracy rewards (as on social media);
          attention-seeking becomes the dominant strategy. Platforms that make
          truth-seeking more rewarding than sensationalism can shift the
          equilibrium toward honest discourse. The key insight: platform
          incentive design determines which behavior wins.
        </p>
      </div>
    </div>
  );
}
