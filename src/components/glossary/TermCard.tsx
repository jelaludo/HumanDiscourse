import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { GlossaryTerm } from "../../data/types";
import GlossaryLink from "../shared/GlossaryLink";

const CATEGORY_COLORS: Record<string, string> = {
  concept:  "#7a8adf",
  thinker:  "#c9a84c",
  platform: "#6b9ab8",
  model:    "#5a8a6b",
};

const PHASE_COLORS: Record<number, string> = {
  1:  "#c9a84c",
  2:  "#c9a84c",
  3:  "#c9a84c",
  4:  "#6b9ab8",
  5:  "#6b9ab8",
  6:  "#d4845a",
  7:  "#c05a5a",
  8:  "#7a8adf",
  9:  "#5a8a6b",
  10: "#e8c842",
};

interface TermCardProps {
  term: GlossaryTerm;
  initiallyExpanded?: boolean;
  onNavigateToPhase?: (phase: number) => void;
}

export default function TermCard({
  term,
  initiallyExpanded = false,
  onNavigateToPhase,
}: TermCardProps) {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const color = CATEGORY_COLORS[term.category] ?? "#a09b8c";

  return (
    <div
      className="border rounded-lg transition-colors cursor-pointer select-none"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: expanded
          ? "var(--border-default)"
          : "var(--border-subtle)",
      }}
      onMouseEnter={(e) => {
        if (!expanded)
          (e.currentTarget as HTMLElement).style.borderColor =
            "var(--border-default)";
      }}
      onMouseLeave={(e) => {
        if (!expanded)
          (e.currentTarget as HTMLElement).style.borderColor =
            "var(--border-subtle)";
      }}
      onClick={() => setExpanded((v) => !v)}
    >
      {/* Collapsed header — always visible */}
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-serif font-bold text-text-primary text-base leading-snug">
              {term.term}
            </span>
            <span
              className="font-mono text-xs px-2 py-0.5 rounded-full flex-shrink-0"
              style={{
                backgroundColor: `${color}1a`,
                color,
                border: `1px solid ${color}33`,
              }}
            >
              {term.category}
            </span>
          </div>
          <p className="text-text-secondary text-sm mt-1 leading-relaxed line-clamp-2">
            {term.short}
          </p>
        </div>
        {/* Chevron */}
        <span
          className="text-text-muted flex-shrink-0 transition-transform mt-0.5"
          style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      {/* Expanded content */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="expanded"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
            // Stop click from collapsing when clicking links inside
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-4 pb-4 border-t"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <p className="text-text-secondary text-sm leading-relaxed pt-3">
                {term.long}
              </p>

              {/* Related terms */}
              {term.relatedTerms && term.relatedTerms.length > 0 && (
                <div className="mt-3">
                  <p className="font-mono text-xs text-text-muted uppercase tracking-wider mb-2">
                    Related Terms
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {term.relatedTerms.map((slug) => (
                      <GlossaryLink key={slug} slug={slug} />
                    ))}
                  </div>
                </div>
              )}

              {/* Related phases */}
              {term.relatedPhases && term.relatedPhases.length > 0 && (
                <div className="mt-3">
                  <p className="font-mono text-xs text-text-muted uppercase tracking-wider mb-2">
                    Related Phases
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {term.relatedPhases.map((phase) => (
                      <button
                        key={phase}
                        onClick={() => onNavigateToPhase?.(phase)}
                        className="flex items-center gap-1.5 font-mono text-xs px-2 py-1 rounded-full transition-opacity hover:opacity-80"
                        style={{
                          backgroundColor: `${PHASE_COLORS[phase] ?? "#a09b8c"}1a`,
                          color: PHASE_COLORS[phase] ?? "#a09b8c",
                          border: `1px solid ${PHASE_COLORS[phase] ?? "#a09b8c"}33`,
                        }}
                      >
                        <span
                          className="w-2 h-2 rounded-full inline-block flex-shrink-0"
                          style={{
                            backgroundColor: PHASE_COLORS[phase] ?? "#a09b8c",
                          }}
                        />
                        Phase {phase}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Source */}
              {term.source && (
                <p className="text-text-muted text-xs mt-3 italic">
                  Source: {term.source}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
