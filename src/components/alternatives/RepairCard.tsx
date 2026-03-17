import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { RepairMechanism } from "../../data/types";
import { GLOSSARY } from "../../data/glossary";
import { linkifyGlossary } from "../../utils/linkifyGlossary";

interface RepairCardProps {
  mechanism: RepairMechanism;
}

export default function RepairCard({ mechanism }: RepairCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="bg-bg-surface border border-border-subtle rounded-lg p-4 hover:border-border-default transition-colors"
      style={{ borderColor: undefined }}
    >
      <h3 className="font-bold font-serif text-text-primary mb-2">
        {mechanism.name}
      </h3>

      <p className="text-text-secondary text-sm leading-relaxed mb-3">
        {linkifyGlossary(mechanism.description, GLOSSARY)}
      </p>

      {mechanism.examples.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {mechanism.examples.map((example, i) => {
            // Extract just the platform/tool name (before the semicolon)
            const label = example.split(";")[0].trim();
            return (
              <span
                key={i}
                className="bg-bg-elevated rounded-full font-mono text-xs text-text-muted px-2 py-0.5"
              >
                {label}
              </span>
            );
          })}
        </div>
      )}

      <button
        onClick={() => setExpanded((prev) => !prev)}
        className="text-xs font-mono text-text-muted hover:text-text-secondary transition-colors flex items-center gap-1"
      >
        <span
          style={{
            display: "inline-block",
            transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
          }}
        >
          ▶
        </span>
        {expanded ? "Hide analysis" : "Strengths & limitations"}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-wide mb-1" style={{ color: "#5a8a6b" }}>
                  Strengths
                </p>
                <ul className="space-y-1">
                  {mechanism.strengths.map((s, i) => (
                    <li key={i} className="text-xs leading-relaxed flex gap-1.5" style={{ color: "#5a8a6b" }}>
                      <span className="mt-0.5 shrink-0">+</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wide mb-1" style={{ color: "#c05a5a" }}>
                  Limitations
                </p>
                <ul className="space-y-1">
                  {mechanism.limitations.map((l, i) => (
                    <li key={i} className="text-xs leading-relaxed flex gap-1.5" style={{ color: "#c05a5a" }}>
                      <span className="mt-0.5 shrink-0">−</span>
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
