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

/** Maps a score (1-10) to a color: red → yellow → green → teal → blue */
function scoreColor(score: number): string {
  const stops = [
    { at: 1,  r: 192, g: 90,  b: 90  }, // #c05a5a red
    { at: 3,  r: 210, g: 150, b: 80  }, // warm orange
    { at: 5,  r: 201, g: 168, b: 76  }, // #c9a84c gold
    { at: 7,  r: 90,  g: 138, b: 107 }, // #5a8a6b green
    { at: 9,  r: 107, g: 154, b: 184 }, // #6b9ab8 slate blue
    { at: 10, r: 122, g: 138, b: 223 }, // #7a8adf violet-blue
  ];

  const clamped = Math.max(1, Math.min(10, score));

  // Find surrounding stops
  let lo = stops[0];
  let hi = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (clamped >= stops[i].at && clamped <= stops[i + 1].at) {
      lo = stops[i];
      hi = stops[i + 1];
      break;
    }
  }

  const t = hi.at === lo.at ? 0 : (clamped - lo.at) / (hi.at - lo.at);
  const r = Math.round(lo.r + (hi.r - lo.r) * t);
  const g = Math.round(lo.g + (hi.g - lo.g) * t);
  const b = Math.round(lo.b + (hi.b - lo.b) * t);

  return `rgb(${r}, ${g}, ${b})`;
}

export default function MiniBarStrip({ phase, comparisonPhase }: MiniBarStripProps) {
  return (
    <div className="flex flex-col gap-2.5 max-w-2xl">
      {AXIS_LABELS.map(({ key, label }) => {
        const score = phase.axes[key];
        const fillPct = (score / 10) * 100;
        const color = scoreColor(score);
        const cmpScore = comparisonPhase?.axes[key];
        const cmpFillPct = cmpScore !== undefined ? (cmpScore / 10) * 100 : undefined;
        const cmpColor = cmpScore !== undefined ? scoreColor(cmpScore) : undefined;

        return (
          <div key={key} className="flex flex-col gap-0.5">
            {/* Primary bar */}
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-text-muted w-24 flex-shrink-0">
                {label}
              </span>
              <div className="flex-1 h-3 rounded-full bg-bg-surface overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${fillPct}%`, backgroundColor: color }}
                />
              </div>
              <span
                className="font-mono text-sm font-bold w-6 text-right flex-shrink-0"
                style={{ color }}
              >
                {score}
              </span>
            </div>

            {/* Comparison bar */}
            {comparisonPhase && cmpScore !== undefined && cmpFillPct !== undefined && cmpColor && (
              <div className="flex items-center gap-3">
                <span className="w-24 flex-shrink-0" />
                <div className="flex-1 h-2 rounded-full bg-bg-surface overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${cmpFillPct}%`, backgroundColor: cmpColor, opacity: 0.6 }}
                  />
                </div>
                <span
                  className="font-mono text-xs w-6 text-right flex-shrink-0"
                  style={{ color: cmpColor, opacity: 0.7 }}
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
