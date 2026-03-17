import { motion } from "framer-motion";
import { PROPAGANDA_TIMELINE, EPISTEMIC_ACTS } from "../../data/epistemic";
import type { PropagandaEra } from "../../data/epistemic";

const HARM_COLORS: Record<PropagandaEra["harmLevel"], string> = {
  low: "#185FA5",
  medium: "#BA7517",
  high: "#D85A30",
  extreme: "#C04828",
};

const HARM_LABELS: Record<PropagandaEra["harmLevel"], string> = {
  low: "low harm",
  medium: "medium harm",
  high: "high harm",
  extreme: "extreme harm",
};

/** Look up a label from EPISTEMIC_ACTS by id. Falls back to the raw id. */
function getActLabel(id: string): string {
  const act = EPISTEMIC_ACTS.find((a) => a.id === id);
  return act ? act.label : id;
}

interface EraCardProps {
  era: PropagandaEra;
  index: number;
}

function EraCard({ era, index }: EraCardProps) {
  const color = HARM_COLORS[era.harmLevel];

  return (
    <motion.div
      initial={{ opacity: 0, x: -28 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: "easeOut" }}
      className="flex gap-4"
    >
      {/* Timeline spine + dot */}
      <div className="flex flex-col items-center flex-shrink-0" style={{ width: "20px" }}>
        {/* Dot */}
        <div
          className="rounded-full flex-shrink-0 z-10 mt-4"
          style={{
            width: "12px",
            height: "12px",
            backgroundColor: color,
            boxShadow: `0 0 0 3px ${color}33`,
          }}
        />
        {/* Connector line below dot */}
        <div
          className="flex-1 w-px mt-1"
          style={{ backgroundColor: "var(--border-default)", minHeight: "24px" }}
        />
      </div>

      {/* Card */}
      <div
        className="flex-1 mb-8 rounded-lg overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
        }}
      >
        {/* Card header */}
        <div className="px-4 pt-4 pb-3">
          {/* Era date badge */}
          <div className="mb-2">
            <span
              className="font-mono text-xs px-2 py-0.5 rounded"
              style={{
                backgroundColor: `${color}26`,
                color: color,
                border: `1px solid ${color}33`,
              }}
            >
              {era.era}
            </span>
          </div>

          {/* Name */}
          <h3
            className="font-bold font-serif text-base leading-snug mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            {era.name}
          </h3>

          {/* Description */}
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {era.description}
          </p>
        </div>

        {/* Examples */}
        {era.examples.length > 0 && (
          <div className="px-4 pb-3">
            <div className="flex flex-wrap gap-1.5">
              {era.examples.map((example) => (
                <span
                  key={example}
                  className="font-mono text-xs px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-muted)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  {example}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Related epistemic acts */}
        {era.epistemicActIds.length > 0 && (
          <div className="px-4 pb-3">
            <p
              className="font-mono text-xs uppercase tracking-wider mb-1.5"
              style={{ color: "var(--text-muted)" }}
            >
              Related acts:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {era.epistemicActIds.map((actId) => (
                <span
                  key={actId}
                  className="font-mono text-xs px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: `${color}14`,
                    color: color,
                    border: `1px solid ${color}2a`,
                  }}
                >
                  {getActLabel(actId)}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Harm level bar at bottom */}
        <div
          className="px-4 py-2 flex items-center gap-2"
          style={{
            borderTop: "1px solid var(--border-subtle)",
            backgroundColor: `${color}0a`,
          }}
        >
          <div
            className="h-1 rounded-full flex-1"
            style={{ backgroundColor: "var(--bg-elevated)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                backgroundColor: color,
                width:
                  era.harmLevel === "low"
                    ? "25%"
                    : era.harmLevel === "medium"
                    ? "50%"
                    : era.harmLevel === "high"
                    ? "75%"
                    : "100%",
              }}
            />
          </div>
          <span
            className="font-mono text-xs flex-shrink-0"
            style={{ color: color }}
          >
            {HARM_LABELS[era.harmLevel]}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function PropagandaTimeline() {
  return (
    <section className="w-full">
      {/* Header */}
      <div className="mb-8">
        <h2
          className="text-2xl font-bold font-serif mb-1"
          style={{ color: "var(--text-primary)" }}
        >
          A Brief History of Propaganda
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          How information has been weaponized across history
        </p>
      </div>

      {/* Timeline container */}
      <div className="relative pl-2">
        {/* Background spine line */}
        <div
          className="absolute top-0 bottom-0"
          style={{
            left: "10px",
            width: "2px",
            backgroundColor: "var(--border-default)",
          }}
        />

        {/* Era cards */}
        <div>
          {PROPAGANDA_TIMELINE.map((era, i) => (
            <EraCard key={era.id} era={era} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
