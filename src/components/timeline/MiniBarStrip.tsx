import type { Phase } from '../../data/types';

interface MiniBarStripProps {
  phase: Phase;
  comparisonPhase?: Phase;
}

const AXIS_LABELS: Array<{ key: keyof Phase['axes']; label: string }> = [
  { key: 'permanence', label: 'Permanence' },
  { key: 'authority',  label: 'Authority' },
  { key: 'structure',  label: 'Structure' },
  { key: 'truth',      label: 'Truth' },
  { key: 'density',    label: 'Density' },
];

export default function MiniBarStrip({ phase, comparisonPhase }: MiniBarStripProps) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-mono text-xs font-bold tracking-widest uppercase text-text-muted mb-1">
        Axis Scores
      </h3>
      {AXIS_LABELS.map(({ key, label }) => {
        const score = phase.axes[key];
        const fillPct = (score / 10) * 100;
        const cmpScore = comparisonPhase?.axes[key];
        const cmpFillPct = cmpScore !== undefined ? (cmpScore / 10) * 100 : undefined;

        return (
          <div key={key} className="flex flex-col gap-0.5">
            {/* Primary bar */}
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-text-muted w-20 flex-shrink-0">
                {label}
              </span>
              <div className="flex-1 h-2 rounded-full bg-bg-surface overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${fillPct}%`,
                    backgroundColor: phase.color,
                  }}
                />
              </div>
              <span className="font-mono text-xs text-text-secondary w-4 text-right flex-shrink-0">
                {score}
              </span>
            </div>

            {/* Comparison bar */}
            {comparisonPhase && cmpScore !== undefined && cmpFillPct !== undefined && (
              <div className="flex items-center gap-2">
                <span className="w-20 flex-shrink-0" />
                <div className="flex-1 h-2 rounded-full bg-bg-surface overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${cmpFillPct}%`,
                      backgroundColor: comparisonPhase.color,
                      opacity: 0.6,
                    }}
                  />
                </div>
                <span
                  className="font-mono text-xs w-4 text-right flex-shrink-0"
                  style={{ color: comparisonPhase.color, opacity: 0.7 }}
                >
                  {cmpScore}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
