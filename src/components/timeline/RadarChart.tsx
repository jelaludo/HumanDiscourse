import {
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';
import type { Phase } from '../../data/types';

interface RadarChartProps {
  phase: Phase;
  comparisonPhase?: Phase;
}

export default function RadarChart({ phase, comparisonPhase }: RadarChartProps) {
  const data = [
    { axis: 'Permanence', value: phase.axes.permanence, cmp: comparisonPhase?.axes.permanence },
    { axis: 'Authority',  value: phase.axes.authority,  cmp: comparisonPhase?.axes.authority },
    { axis: 'Structure',  value: phase.axes.structure,  cmp: comparisonPhase?.axes.structure },
    { axis: 'Truth',      value: phase.axes.truth,      cmp: comparisonPhase?.axes.truth },
    { axis: 'Density',    value: phase.axes.density,    cmp: comparisonPhase?.axes.density },
  ];

  const fillColor = `${phase.color}4d`; // ~30% opacity
  const cmpFillColor = comparisonPhase ? `${comparisonPhase.color}26` : undefined; // ~15% opacity

  return (
    <div className="w-full" style={{ maxWidth: 320, aspectRatio: '1 / 1' }}>
      <h3 className="font-mono text-xs font-bold tracking-widest uppercase text-text-muted mb-1">
        Profile
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsRadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
          <PolarGrid stroke="rgba(255,255,255,0.06)" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: '#6b6760', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
          />
          <PolarRadiusAxis
            domain={[0, 10]}
            tick={false}
            axisLine={false}
            tickCount={6}
          />
          <Radar
            dataKey="value"
            stroke={phase.color}
            strokeWidth={2}
            fill={fillColor}
          />
          {comparisonPhase && (
            <Radar
              dataKey="cmp"
              stroke={comparisonPhase.color}
              strokeWidth={2}
              strokeDasharray="5 5"
              fill={cmpFillColor}
            />
          )}
        </RechartsRadarChart>
      </ResponsiveContainer>

      {/* Legend when comparing */}
      {comparisonPhase && (
        <div className="flex items-center gap-4 mt-2 px-1">
          <div className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: phase.color }}
            />
            <span className="font-mono text-xs text-text-muted">{phase.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 flex-shrink-0"
              style={{
                backgroundColor: comparisonPhase.color,
                borderTop: `2px dashed ${comparisonPhase.color}`,
                height: 0,
                display: 'inline-block',
              }}
            />
            <span className="font-mono text-xs text-text-muted">{comparisonPhase.name}</span>
          </div>
        </div>
      )}
    </div>
  );
}
