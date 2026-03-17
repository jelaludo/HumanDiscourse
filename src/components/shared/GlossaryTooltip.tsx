import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { GlossaryTerm } from "../../data/types";

interface GlossaryTooltipProps {
  term: GlossaryTerm;
  anchorRect: DOMRect;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export default function GlossaryTooltip({
  term,
  anchorRect,
  onMouseEnter,
  onMouseLeave,
}: GlossaryTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Calculate position: prefer below-right, flip if near viewport edge.
  const tooltipWidth = 280;
  const tooltipEstimatedHeight = 100;
  const gap = 8;

  let left = anchorRect.left + window.scrollX;
  let top = anchorRect.bottom + window.scrollY + gap;

  // Flip left if near right edge
  if (left + tooltipWidth > window.innerWidth - 16) {
    left = Math.max(8, anchorRect.right + window.scrollX - tooltipWidth);
  }

  // Flip above if near bottom edge
  if (anchorRect.bottom + tooltipEstimatedHeight + gap > window.innerHeight) {
    top = anchorRect.top + window.scrollY - tooltipEstimatedHeight - gap;
  }

  // Auto-dismiss after 5s
  useEffect(() => {
    const timer = setTimeout(() => {
      // Signal parent to hide by triggering a synthetic mouseleave-like callback.
      // We rely on the parent's own dismissal timer; nothing to do here since parent
      // sets its own 5s auto-dismiss.
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  return createPortal(
    <div
      ref={tooltipRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        position: "absolute",
        left,
        top,
        width: tooltipWidth,
        zIndex: 50,
      }}
      className="bg-bg-elevated border border-border-default rounded-lg p-3 shadow-lg"
    >
      <p className="font-serif font-bold text-text-primary text-sm mb-1">
        {term.term}
      </p>
      <p className="text-text-secondary text-xs leading-relaxed">
        {term.short}
      </p>
    </div>,
    document.body
  );
}
