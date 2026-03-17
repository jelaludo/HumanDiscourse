import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { GlossaryTerm } from "../../data/types";
import GlossaryLink from "./GlossaryLink";
import { GLOSSARY } from "../../data/glossary";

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

const CATEGORY_COLORS: Record<string, string> = {
  concept:  "#7a8adf",
  thinker:  "#c9a84c",
  platform: "#6b9ab8",
  model:    "#5a8a6b",
};

interface GlossaryModalProps {
  term: GlossaryTerm;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToPhase?: (phase: number) => void;
}

export default function GlossaryModal({
  term,
  isOpen,
  onClose,
  onNavigateToPhase,
}: GlossaryModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;

  // Focus trap: auto-focus close button on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => closeButtonRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const categoryColor = CATEGORY_COLORS[term.category] ?? "#a09b8c";

  const content = (
    <>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif font-bold text-text-primary text-xl leading-snug">
            {term.term}
          </h2>
          <span
            className="inline-block font-mono text-xs px-2 py-0.5 rounded-full mt-1"
            style={{
              backgroundColor: `${categoryColor}22`,
              color: categoryColor,
              border: `1px solid ${categoryColor}44`,
            }}
          >
            {term.category}
          </span>
        </div>
        <button
          ref={closeButtonRef}
          onClick={onClose}
          aria-label="Close"
          className="text-text-muted hover:text-text-primary transition-colors flex-shrink-0 mt-0.5"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M5 5l10 10M15 5L5 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Long description */}
      <p className="text-text-secondary text-sm leading-relaxed mb-5">
        {term.long}
      </p>

      {/* Related terms */}
      {term.relatedTerms && term.relatedTerms.length > 0 && (
        <div className="mb-4">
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
        <div className="mb-2">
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
                  backgroundColor: `${PHASE_COLORS[phase] ?? "#a09b8c"}22`,
                  color: PHASE_COLORS[phase] ?? "#a09b8c",
                  border: `1px solid ${PHASE_COLORS[phase] ?? "#a09b8c"}44`,
                }}
                title={`Go to Phase ${phase}`}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block flex-shrink-0"
                  style={{ backgroundColor: PHASE_COLORS[phase] ?? "#a09b8c" }}
                />
                Phase {phase}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Source */}
      {term.source && (
        <p className="text-text-muted text-xs mt-4 italic">
          Source: {term.source}
        </p>
      )}
    </>
  );

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-modal-backdrop"
            style={{ zIndex: 100 }}
          />

          {isMobile ? (
            /* Mobile: bottom sheet */
            <motion.div
              key="bottom-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-bg-surface border-t border-border-default rounded-t-2xl overflow-y-auto"
              style={{ zIndex: 101, maxHeight: "80vh" }}
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-border-default" />
              </div>
              <div className="p-5">{content}</div>
            </motion.div>
          ) : (
            /* Desktop: centered card */
            <motion.div
              key="modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 flex items-center justify-center pointer-events-none"
              style={{ zIndex: 101 }}
            >
              <div
                className="bg-bg-surface border border-border-default rounded-xl p-6 w-full max-w-lg pointer-events-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {content}
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}

// Re-export GLOSSARY lookup helper for convenience
export function getTermBySlug(slug: string): GlossaryTerm | undefined {
  return GLOSSARY.find((t) => t.slug === slug);
}
