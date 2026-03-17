import { useAppState } from "../../state/useAppState";

export default function GlossarySearch() {
  const { state, setGlossarySearch } = useAppState();

  return (
    <div className="relative flex-1">
      {/* Search icon */}
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle
            cx="6.5"
            cy="6.5"
            r="4.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M10 10l3.5 3.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <input
        type="text"
        value={state.glossarySearch}
        onChange={(e) => setGlossarySearch(e.target.value)}
        placeholder="Search terms..."
        className="w-full bg-bg-surface border border-border-default rounded-lg pl-9 pr-4 py-2 text-text-primary placeholder:text-text-muted text-sm outline-none focus:border-border-default transition-colors"
        style={{ minWidth: 0 }}
      />
      {state.glossarySearch && (
        <button
          onClick={() => setGlossarySearch("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
          aria-label="Clear search"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2 2l10 10M12 2L2 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
