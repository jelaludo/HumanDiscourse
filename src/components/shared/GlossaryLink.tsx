import { useState, useRef, useCallback, type ReactNode } from "react";
import { GLOSSARY } from "../../data/glossary";
import GlossaryTooltip from "./GlossaryTooltip";
import GlossaryModal from "./GlossaryModal";

export interface GlossaryLinkProps {
  slug: string;
  children?: ReactNode;
}

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 1024;
}

export default function GlossaryLink({ slug, children }: GlossaryLinkProps) {
  const term = GLOSSARY.find((t) => t.slug === slug);
  const spanRef = useRef<HTMLSpanElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipRect, setTooltipRect] = useState<DOMRect | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Whether pointer is over the trigger or the tooltip itself
  const overTriggerRef = useRef(false);
  const overTooltipRef = useRef(false);

  const showTooltip = useCallback(() => {
    if (!spanRef.current) return;
    setTooltipRect(spanRef.current.getBoundingClientRect());
    setTooltipVisible(true);
    // Auto-dismiss after 5s
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => {
      setTooltipVisible(false);
    }, 5000);
  }, []);

  const maybeHideTooltip = useCallback(() => {
    // Small delay to allow moving mouse from trigger to tooltip
    setTimeout(() => {
      if (!overTriggerRef.current && !overTooltipRef.current) {
        setTooltipVisible(false);
        if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      }
    }, 80);
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (isMobileDevice()) return;
    overTriggerRef.current = true;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      showTooltip();
    }, 300);
  }, [showTooltip]);

  const handleMouseLeave = useCallback(() => {
    if (isMobileDevice()) return;
    overTriggerRef.current = false;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    maybeHideTooltip();
  }, [maybeHideTooltip]);

  const handleTooltipMouseEnter = useCallback(() => {
    overTooltipRef.current = true;
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
  }, []);

  const handleTooltipMouseLeave = useCallback(() => {
    overTooltipRef.current = false;
    maybeHideTooltip();
  }, [maybeHideTooltip]);

  const handleClick = useCallback(() => {
    if (isMobileDevice()) {
      setModalOpen(true);
    }
  }, []);

  if (!term) {
    // Slug not found; render children or slug as plain text
    return <span>{children ?? slug}</span>;
  }

  const displayText = children ?? term.term;

  return (
    <>
      <span
        ref={spanRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className="cursor-pointer"
        style={{
          color: "#8a9ec7",
          textDecorationLine: "underline",
          textDecorationStyle: "dotted",
          textDecorationColor: "#8a9ec7",
          textUnderlineOffset: "3px",
        }}
      >
        {displayText}
      </span>

      {tooltipVisible && tooltipRect && (
        <GlossaryTooltip
          term={term}
          anchorRect={tooltipRect}
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
        />
      )}

      <GlossaryModal
        term={term}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
