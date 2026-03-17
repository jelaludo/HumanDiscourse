import type { ReactNode } from "react";
import type { GlossaryTerm } from "../data/types";
import GlossaryLink from "../components/shared/GlossaryLink";

/**
 * Scans a plain-text string for glossary term names (case-insensitive,
 * whole-word matching) and returns a ReactNode array where matched terms
 * are wrapped in GlossaryLink components. Longer terms are matched first
 * to avoid partial-term collisions.
 */
export function linkifyGlossary(
  text: string,
  glossary: GlossaryTerm[]
): ReactNode[] {
  if (!text || glossary.length === 0) return [text];

  // Sort by term length descending so longer terms match first
  const sorted = [...glossary].sort((a, b) => b.term.length - a.term.length);

  // Build a single regex that alternates all term names with word boundaries
  const escapedTerms = sorted.map((t) =>
    t.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const pattern = new RegExp(
    `\\b(${escapedTerms.join("|")})\\b`,
    "gi"
  );

  // Split text on matches
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let keyCounter = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const matchStart = match.index;
    const matchEnd = matchStart + match[0].length;

    // Push preceding plain text
    if (matchStart > lastIndex) {
      parts.push(text.slice(lastIndex, matchStart));
    }

    // Find the corresponding term (case-insensitive)
    const matchedText = match[0];
    const term = sorted.find(
      (t) => t.term.toLowerCase() === matchedText.toLowerCase()
    );

    if (term) {
      parts.push(
        <GlossaryLink key={`gl-${term.slug}-${keyCounter++}`} slug={term.slug}>
          {matchedText}
        </GlossaryLink>
      );
    } else {
      parts.push(matchedText);
    }

    lastIndex = matchEnd;
  }

  // Push any trailing plain text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}
