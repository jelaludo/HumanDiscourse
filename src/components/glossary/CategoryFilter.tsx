import { useAppState } from "../../state/useAppState";
import { GLOSSARY } from "../../data/glossary";
import type { TermCategory } from "../../data/types";

const CATEGORIES: TermCategory[] = ["concept", "thinker", "platform", "model"];

const CATEGORY_COLORS: Record<TermCategory, string> = {
  concept:  "#7a8adf",
  thinker:  "#c9a84c",
  platform: "#6b9ab8",
  model:    "#5a8a6b",
};

// Pre-compute per-category counts
const CATEGORY_COUNTS = CATEGORIES.reduce<Record<TermCategory, number>>(
  (acc, cat) => {
    acc[cat] = GLOSSARY.filter((t) => t.category === cat).length;
    return acc;
  },
  {} as Record<TermCategory, number>
);

export default function CategoryFilter() {
  const { state, setGlossaryCategories } = useAppState();

  function toggle(cat: TermCategory) {
    const current = state.glossaryCategories;
    if (current.includes(cat)) {
      setGlossaryCategories(current.filter((c) => c !== cat));
    } else {
      setGlossaryCategories([...current, cat]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => {
        const active = state.glossaryCategories.includes(cat);
        const color = CATEGORY_COLORS[cat];
        return (
          <button
            key={cat}
            onClick={() => toggle(cat)}
            className="flex items-center gap-1.5 font-mono text-xs px-3 py-1.5 rounded-full border transition-all"
            style={
              active
                ? {
                    backgroundColor: `${color}22`,
                    borderColor: `${color}66`,
                    color,
                  }
                : {
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-muted)",
                  }
            }
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: active ? color : "var(--text-muted)" }}
            />
            {cat}
            <span
              className="ml-0.5 opacity-70"
              style={{ fontSize: "0.65rem" }}
            >
              {CATEGORY_COUNTS[cat]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
