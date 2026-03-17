import { useState } from "react";
import { motion } from "framer-motion";
import { MENS_REA_LEVELS } from "../../data/epistemic";
import type { MensReaLevel } from "../../data/epistemic";

const gradientColors = MENS_REA_LEVELS.map((l) => l.color).join(", ");

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-full"
      style={{
        backgroundColor: "var(--bg-elevated)",
        color: "var(--text-muted)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <span style={{ color: "var(--text-muted)" }}>{label}:</span>
      <span style={{ color: "var(--text-secondary)" }}>{value}</span>
    </span>
  );
}

function LevelCard({ level, index }: { level: MensReaLevel; index: number }) {
  const [hovered, setHovered] = useState(false);
  const isWarning = level.id === "ideological-belief";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35, ease: "easeOut" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="rounded-lg p-4 flex flex-col gap-2 transition-all duration-200"
      style={{
        backgroundColor: isWarning
          ? `${level.color}0d`
          : "var(--bg-surface)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: hovered ? level.color : isWarning ? `${level.color}44` : "var(--border-subtle)",
        borderTopWidth: "3px",
        borderTopColor: level.color,
        boxShadow: hovered ? `0 0 0 1px ${level.color}33` : "none",
      }}
    >
      {/* Name */}
      <div className="flex items-start justify-between gap-2">
        <span
          className="font-bold font-serif text-sm leading-snug"
          style={{ color: "var(--text-primary)" }}
        >
          {level.name}
        </span>
        {isWarning && (
          <span
            className="font-mono text-xs px-1.5 py-0.5 rounded flex-shrink-0"
            style={{
              backgroundColor: `${level.color}22`,
              color: level.color,
              border: `1px solid ${level.color}44`,
            }}
          >
            ⚠ most dangerous
          </span>
        )}
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5">
        <Badge label="awareness" value={level.awareness} />
        <Badge label="intent" value={level.intent} />
      </div>

      {/* Example */}
      <p
        className="font-mono text-xs leading-relaxed"
        style={{ color: "var(--text-muted)" }}
      >
        e.g. {level.example}
      </p>

      {/* Description */}
      <p
        className="text-xs leading-relaxed"
        style={{ color: "var(--text-secondary)" }}
      >
        {level.description}
      </p>

      {/* Color swatch strip at bottom */}
      <div
        className="mt-auto h-0.5 rounded-full opacity-60"
        style={{ backgroundColor: level.color }}
      />
    </motion.div>
  );
}

export default function MensReaSpectrum() {
  return (
    <section className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h2
          className="text-2xl font-bold font-serif mb-1"
          style={{ color: "var(--text-primary)" }}
        >
          The Mens Rea Spectrum
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          From honest mistake to deliberate harm; awareness and intent determine culpability
        </p>
      </div>

      {/* Gradient bar */}
      <div className="mb-2 relative">
        <div
          className="w-full rounded-full"
          style={{
            height: "16px",
            background: `linear-gradient(to right, ${gradientColors})`,
          }}
        />
        {/* Tick marks */}
        <div className="flex justify-between mt-1 px-0.5">
          {MENS_REA_LEVELS.map((level) => (
            <span
              key={level.id}
              className="font-mono text-xs"
              style={{ color: level.color, fontSize: "0.6rem" }}
            >
              |
            </span>
          ))}
        </div>
      </div>

      {/* Labels under gradient */}
      <div className="flex justify-between mb-6">
        <span className="font-mono text-xs" style={{ color: "#185FA5" }}>
          innocent error
        </span>
        <span className="font-mono text-xs" style={{ color: "#C04828" }}>
          willful harm
        </span>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MENS_REA_LEVELS.map((level, i) => (
          <LevelCard key={level.id} level={level} index={i} />
        ))}
      </div>
    </section>
  );
}
