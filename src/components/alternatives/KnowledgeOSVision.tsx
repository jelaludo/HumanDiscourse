import { PHASES } from "../../data/phases";

const BRIGHT_GOLD = "#e8c842";

export default function KnowledgeOSVision() {
  const phase10 = PHASES[9]; // id=10, index=9

  return (
    <section>
      <h2 className="text-lg font-bold font-serif text-text-primary mb-4">
        The Knowledge OS Vision
      </h2>

      <div
        className="rounded-lg p-6"
        style={{
          background: "linear-gradient(135deg, rgba(232,200,66,0.06) 0%, rgba(232,200,66,0.02) 100%)",
          border: `1px solid rgba(232,200,66,0.25)`,
        }}
      >
        {/* Tag + name */}
        <div className="flex items-center gap-3 mb-3">
          <span
            className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded"
            style={{
              color: BRIGHT_GOLD,
              border: `1px solid rgba(232,200,66,0.4)`,
              background: "rgba(232,200,66,0.08)",
            }}
          >
            {phase10.tag}
          </span>
          <span
            className="font-bold font-serif text-lg"
            style={{ color: BRIGHT_GOLD }}
          >
            {phase10.name}
          </span>
        </div>

        {/* Core property */}
        <p
          className="text-xl font-serif italic mb-5 leading-snug"
          style={{ color: BRIGHT_GOLD }}
        >
          "{phase10.core}"
        </p>

        {/* Architecture diagram */}
        <div
          className="rounded p-4 mb-5 font-mono text-sm leading-relaxed"
          style={{
            background: "rgba(232,200,66,0.05)",
            borderLeft: `3px solid ${BRIGHT_GOLD}`,
          }}
        >
          {phase10.architecture.map((line, i) => (
            <div key={i} style={{ color: BRIGHT_GOLD }}>
              {line}
            </div>
          ))}
        </div>

        {/* Description */}
        <p className="text-text-secondary text-sm leading-relaxed mb-4">
          {phase10.note}
        </p>

        {/* Analogy blockquote */}
        <blockquote
          className="border-l-2 pl-4 text-sm italic text-text-secondary"
          style={{ borderColor: `rgba(232,200,66,0.4)` }}
        >
          {phase10.analogy}
        </blockquote>

        {/* Examples */}
        <div className="mt-4 flex flex-wrap gap-2">
          {phase10.examples.map((ex, i) => (
            <span
              key={i}
              className="text-xs font-mono px-2 py-0.5 rounded-full"
              style={{
                color: BRIGHT_GOLD,
                background: "rgba(232,200,66,0.1)",
                border: "1px solid rgba(232,200,66,0.2)",
              }}
            >
              {ex}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
