import { useState } from 'react';
import EpistemicMap from './EpistemicMap';
import MensReaSpectrum from './MensReaSpectrum';
import PropagandaTimeline from './PropagandaTimeline';

type Section = 'map' | 'mensrea' | 'propaganda';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'map',        label: 'Epistemic Map' },
  { id: 'mensrea',    label: 'Mens Rea Spectrum' },
  { id: 'propaganda', label: 'Propaganda History' },
];

export default function EpistemicTab() {
  const [active, setActive] = useState<Section>('map');

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <h1 className="text-3xl font-bold font-serif text-text-primary mb-1">
        Epistemic Acts
      </h1>
      <p className="text-text-secondary mb-6">
        How information is used, misused, and weaponized; from white lies to state propaganda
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
            {s.label}
          </button>
        ))}
      </div>

      {/* Active section */}
      {active === 'map'        && <EpistemicMap />}
      {active === 'mensrea'    && <MensReaSpectrum />}
      {active === 'propaganda' && <PropagandaTimeline />}
    </div>
  );
}
