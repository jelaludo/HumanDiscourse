import { useState, lazy, Suspense } from 'react';

const MetcalfeLaw = lazy(() => import('./MetcalfeLaw'));
const NetworkTopology = lazy(() => import('./NetworkTopology'));
const GameTheory = lazy(() => import('./GameTheory'));
const SignalNoise = lazy(() => import('./SignalNoise'));

type MathSection = 'metcalfe' | 'topology' | 'game-theory' | 'signal-noise';

const SECTIONS: { id: MathSection; label: string; icon: string }[] = [
  { id: 'metcalfe',     label: "Metcalfe's Law",    icon: '⬡' },
  { id: 'topology',     label: 'Network Topology',   icon: '◎' },
  { id: 'game-theory',  label: 'Game Theory',        icon: '⚖' },
  { id: 'signal-noise', label: 'Signal / Noise',     icon: '〜' },
];

function Loading() {
  return (
    <div className="flex items-center justify-center py-20 text-text-muted font-mono text-sm animate-pulse">
      Loading visualization...
    </div>
  );
}

export default function MathTab() {
  const [active, setActive] = useState<MathSection>('metcalfe');

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <h1 className="text-3xl font-bold font-serif text-text-primary mb-1">
        The Math
      </h1>
      <p className="text-text-secondary mb-6">
        Interactive models behind the evolution of discourse
      </p>

      {/* Sub-nav pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setActive(s.id)}
            className={`
              px-4 py-2 rounded-lg font-mono text-sm transition-colors
              ${active === s.id
                ? 'bg-bg-elevated border border-border-default text-text-primary'
                : 'bg-bg-surface border border-border-subtle text-text-muted hover:text-text-secondary hover:border-border-default'
              }
            `}
          >
            <span className="mr-1.5">{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>

      {/* Active visualization */}
      <Suspense fallback={<Loading />}>
        {active === 'metcalfe'     && <MetcalfeLaw />}
        {active === 'topology'     && <NetworkTopology />}
        {active === 'game-theory'  && <GameTheory />}
        {active === 'signal-noise' && <SignalNoise />}
      </Suspense>
    </div>
  );
}
