import type { Phase } from '../../data/types';

interface PhaseNodeProps {
  phase: Phase;
  isSelected: boolean;
  onSelect: (id: number) => void;
  dimmed?: boolean;
}

export default function PhaseNode({ phase, isSelected, onSelect, dimmed = false }: PhaseNodeProps) {
  const bgColor = isSelected
    ? phase.color
    : `${phase.color}33`; // ~20% opacity via hex alpha

  return (
    <button
      onClick={() => onSelect(phase.id)}
      className="flex flex-col items-center gap-1 flex-shrink-0 group"
      title={phase.name}
      style={{ opacity: dimmed ? 0.4 : 1, transition: 'opacity 200ms' }}
    >
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200 group-hover:scale-110 active:scale-105"
        style={{
          backgroundColor: bgColor,
          borderColor: phase.color,
        }}
      >
        <span
          className="font-mono text-sm font-bold"
          style={{ color: isSelected ? '#0d0c0b' : phase.color }}
        >
          {phase.id}
        </span>
      </div>
      <span
        className="font-mono text-xs text-text-muted max-w-[56px] text-center leading-tight truncate"
        style={{ color: isSelected ? phase.color : undefined }}
      >
        {phase.name}
      </span>
    </button>
  );
}
