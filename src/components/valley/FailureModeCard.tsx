import type { FailureMode } from "../../data/types";
import { GLOSSARY } from "../../data/glossary";
import { linkifyGlossary } from "../../utils/linkifyGlossary";

interface FailureModeCardProps {
  mode: FailureMode;
}

export default function FailureModeCard({ mode }: FailureModeCardProps) {
  // Extract platform names from examples (text before the colon or full string)
  const platformBadges = mode.examples.map((ex) => {
    const colonIdx = ex.indexOf(":");
    if (colonIdx > -1) {
      return ex.slice(0, colonIdx).trim();
    }
    // Truncate long strings
    return ex.length > 40 ? ex.slice(0, 40) + "…" : ex;
  });

  return (
    <div className="bg-bg-surface border border-border-subtle rounded-lg p-4 hover:border-border-default transition-colors duration-200 flex flex-col gap-3">
      {/* Name */}
      <div className="font-serif text-base font-bold text-text-primary">
        {mode.name}
      </div>

      {/* Description with glossary links */}
      <p className="text-sm text-text-secondary leading-relaxed">
        {linkifyGlossary(mode.description, GLOSSARY)}
      </p>

      {/* Mechanism */}
      <div className="text-sm leading-relaxed">
        <span className="font-mono text-xs text-text-muted mr-2">Mechanism:</span>
        <span className="text-text-secondary">{mode.mechanism}</span>
      </div>

      {/* Example platform badges */}
      {platformBadges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {platformBadges.map((badge, i) => (
            <span
              key={i}
              className="inline-block text-xs font-mono px-2 py-0.5 rounded-full border border-border-subtle text-text-muted bg-bg-elevated"
            >
              {badge}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
