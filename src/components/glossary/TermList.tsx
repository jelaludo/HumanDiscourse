import type { GlossaryTerm } from "../../data/types";
import TermCard from "./TermCard";

interface TermListProps {
  terms: GlossaryTerm[];
  onNavigateToPhase?: (phase: number) => void;
}

export default function TermList({ terms, onNavigateToPhase }: TermListProps) {
  if (terms.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-text-muted font-mono text-sm">No matching terms.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {terms.map((term) => (
        <TermCard
          key={term.slug}
          term={term}
          onNavigateToPhase={onNavigateToPhase}
        />
      ))}
    </div>
  );
}
