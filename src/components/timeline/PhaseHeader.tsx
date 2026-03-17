import type { Phase } from '../../data/types';

interface PhaseHeaderProps {
  phase: Phase;
}

export default function PhaseHeader({ phase }: PhaseHeaderProps) {
  return (
    <div className="mb-4">
      <div
        className="font-mono text-xs font-bold tracking-widest uppercase mb-1"
        style={{ color: phase.color }}
      >
        {phase.tag}
      </div>
      <h2 className="font-serif text-3xl font-bold text-text-primary mb-1">
        {phase.name}
      </h2>
      <div className="text-text-secondary text-sm mb-2">
        {phase.era}
      </div>
      <p className="italic text-text-secondary text-base">
        {phase.core}
      </p>
    </div>
  );
}
