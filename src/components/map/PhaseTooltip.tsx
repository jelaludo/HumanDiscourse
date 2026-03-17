import type { Phase } from '../../data/types';

interface TooltipPayloadItem {
  payload?: {
    phase?: Phase;
  };
}

interface PhaseTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

const AXIS_LABELS: Record<keyof Phase['axes'], string> = {
  structure:   'Structure',
  truth:       'Truth-seeking',
  permanence:  'Permanence',
  authority:   'Authority',
  density:     'Density',
};

export default function PhaseTooltip({ active, payload }: PhaseTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const phase = payload[0]?.payload?.phase;
  if (!phase) return null;

  return (
    <div
      className="bg-bg-elevated border border-border-default rounded-lg p-3 shadow-xl"
      style={{ minWidth: 200, maxWidth: 260 }}
    >
      {/* Header */}
      <div className="mb-2">
        <div className="font-serif font-bold text-text-primary text-sm leading-tight">
          {phase.name}
        </div>
        <div className="font-mono text-text-muted text-xs mt-0.5">
          {phase.tag} · {phase.era}
        </div>
      </div>

      {/* Axis scores */}
      <div className="space-y-1 mb-2">
        {(Object.keys(AXIS_LABELS) as Array<keyof Phase['axes']>).map((key) => (
          <div key={key} className="flex items-center justify-between gap-3">
            <span className="font-mono text-text-muted text-xs">
              {AXIS_LABELS[key]}
            </span>
            <div className="flex items-center gap-1">
              {/* Mini bar */}
              <div className="w-16 h-1 bg-bg-surface rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${phase.axes[key] * 10}%`,
                    backgroundColor: phase.color,
                    opacity: 0.8,
                  }}
                />
              </div>
              <span className="font-mono text-text-secondary text-xs w-4 text-right">
                {phase.axes[key]}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Click hint */}
      <div className="font-mono text-text-muted text-xs border-t border-border-subtle pt-2 mt-2">
        Click to explore →
      </div>
    </div>
  );
}
