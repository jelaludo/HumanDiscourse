const PREVIEW_CARDS = [
  {
    name: "Metcalfe's Law",
    description: "Watch network value grow as n² with each new connection",
  },
  {
    name: "Network Topology",
    description:
      "Explore how echo chambers and hub dominance emerge from different network structures",
  },
  {
    name: "Game Theory",
    description:
      "Simulate truth-seeking vs attention-seeking agents and watch Nash equilibria shift",
  },
  {
    name: "Signal-to-Noise",
    description:
      "Visualize Shannon entropy and information density across all 10 phases",
  },
];

export default function MathTab() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col items-center text-center">
      {/* Icon */}
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-6"
        aria-hidden="true"
      >
        <text
          x="50%"
          y="54%"
          dominantBaseline="middle"
          textAnchor="middle"
          fontSize="52"
          fontFamily="serif"
          fill="var(--text-muted)"
        >
          Σ
        </text>
      </svg>

      {/* Heading */}
      <h1 className="text-3xl font-bold font-serif text-text-primary mb-2">
        The Math
      </h1>

      {/* Subtitle */}
      <p className="text-text-secondary mb-10">
        Interactive explorations coming in Phase 2
      </p>

      {/* Preview cards grid */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 opacity-60">
        {PREVIEW_CARDS.map((card) => (
          <div
            key={card.name}
            className="relative bg-bg-surface border border-border-subtle rounded-lg p-4 text-left"
          >
            {/* Coming Soon badge */}
            <span className="absolute top-3 right-3 text-xs font-mono text-text-muted bg-bg-elevated px-2 py-0.5 rounded-full">
              Coming Soon
            </span>

            <h3 className="font-bold text-text-primary mb-1 pr-24">
              {card.name}
            </h3>
            <p className="text-text-secondary text-sm leading-relaxed">
              {card.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
