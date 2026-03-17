import { useMemo } from "react";
import { useAppState } from "../../state/useAppState";
import { GLOSSARY } from "../../data/glossary";
import GlossarySearch from "./GlossarySearch";
import CategoryFilter from "./CategoryFilter";
import TermList from "./TermList";

export default function GlossaryTab() {
  const { state, setTab, setPhase } = useAppState();

  const filteredTerms = useMemo(() => {
    const query = state.glossarySearch.trim().toLowerCase();
    const activeCats = state.glossaryCategories;

    let terms = GLOSSARY;

    // Filter by active categories (OR logic); if none selected, show all
    if (activeCats.length > 0) {
      terms = terms.filter((t) => activeCats.includes(t.category));
    }

    // Filter by search query (term name or short description)
    if (query) {
      terms = terms.filter(
        (t) =>
          t.term.toLowerCase().includes(query) ||
          t.short.toLowerCase().includes(query)
      );
    }

    // Sort alphabetically
    return [...terms].sort((a, b) => a.term.localeCompare(b.term));
  }, [state.glossarySearch, state.glossaryCategories]);

  function handleNavigateToPhase(phase: number) {
    setPhase(phase);
    setTab("timeline");
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-serif font-bold text-text-primary text-2xl mb-1">
          Glossary
        </h1>
        <p className="text-text-secondary text-sm">
          {GLOSSARY.length} terms across concepts, thinkers, platforms, and models.
        </p>
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <GlossarySearch />
        <CategoryFilter />
      </div>

      {/* Result count hint when filtering */}
      {(state.glossarySearch || state.glossaryCategories.length > 0) && (
        <p className="font-mono text-xs text-text-muted mb-3">
          {filteredTerms.length}{" "}
          {filteredTerms.length === 1 ? "term" : "terms"} found
        </p>
      )}

      {/* Term list */}
      <TermList
        terms={filteredTerms}
        onNavigateToPhase={handleNavigateToPhase}
      />
    </div>
  );
}
