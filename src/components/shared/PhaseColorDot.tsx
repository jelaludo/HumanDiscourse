import type { Phase } from '../../data/types';

interface PhaseColorDotProps {
  phase: Phase;
  size?: number;
  showNumber?: boolean;
}

export default function PhaseColorDot({ phase, size = 12, showNumber = false }: PhaseColorDotProps) {
  return (
    <span
      className="inline-flex items-center justify-center rounded-full flex-shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: phase.color,
      }}
    >
      {showNumber && (
        <span
          className="font-mono font-bold leading-none"
          style={{ fontSize: 8, color: '#0d0c0b' }}
        >
          {phase.id}
        </span>
      )}
    </span>
  );
}
