import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  LabelList,
} from 'recharts';
import { PHASES } from '../../data/phases';
import { scatterX, scatterY, scatterR } from '../../data/helpers';
import { navigate } from '../../state/router';
import PhaseTooltip from './PhaseTooltip';
import type { Phase } from '../../data/types';

// Map permanence value (1-10) to bubble radius in pixels (12-40px).
function permanenceToRadius(permanence: number): number {
  const minP = 1, maxP = 10;
  const minR = 12, maxR = 40;
  return minR + ((permanence - minP) / (maxP - minP)) * (maxR - minR);
}

// Recharts scatter data point shape.
interface ScatterPoint {
  x: number;
  y: number;
  z: number; // radius in pixels
  phase: Phase;
}

const scatterData: ScatterPoint[] = PHASES.map((phase) => ({
  x: scatterX(phase),
  y: scatterY(phase),
  z: permanenceToRadius(scatterR(phase)),
  phase,
}));

// Custom dot renderer that draws a circle with phase number label.
interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: ScatterPoint;
}

function CustomDot({ cx = 0, cy = 0, payload }: CustomDotProps) {
  if (!payload) return null;

  const r = payload.z;
  const color = payload.phase.color;
  const fillColor = color + '99'; // 60% opacity via hex alpha

  const handleClick = () => {
    navigate('timeline', { phase: String(payload.phase.id) });
  };

  return (
    <g
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
      aria-label={`Phase ${payload.phase.id}: ${payload.phase.name}`}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={fillColor}
        stroke={color}
        strokeWidth={2}
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize={r >= 20 ? 11 : 9}
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="600"
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {payload.phase.id}
      </text>
    </g>
  );
}

const axisTickStyle = {
  fill: '#6b6760',
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: 12,
};

export default function ScatterPlot() {
  return (
    <ResponsiveContainer width="100%" aspect={4 / 3}>
      <ScatterChart margin={{ top: 20, right: 30, bottom: 30, left: 20 }}>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" />

        <XAxis
          type="number"
          dataKey="x"
          domain={[0, 10]}
          ticks={[0, 2, 4, 6, 8, 10]}
          tick={axisTickStyle}
          label={{
            value: 'Structure →',
            position: 'insideBottom',
            offset: -15,
            fill: '#6b6760',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
          }}
        />

        <YAxis
          type="number"
          dataKey="y"
          domain={[0, 10]}
          ticks={[0, 2, 4, 6, 8, 10]}
          tick={axisTickStyle}
          label={{
            value: 'Truth →',
            angle: -90,
            position: 'insideLeft',
            offset: 10,
            fill: '#6b6760',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
          }}
        />

        {/* Quadrant dividers */}
        <ReferenceLine
          x={5}
          stroke="rgba(255,255,255,0.15)"
          strokeDasharray="4 4"
        />
        <ReferenceLine
          y={5}
          stroke="rgba(255,255,255,0.15)"
          strokeDasharray="4 4"
        />

        <Tooltip
          content={<PhaseTooltip />}
          cursor={false}
        />

        <Scatter
          data={scatterData}
          shape={<CustomDot />}
        >
          {scatterData.map((entry) => (
            <Cell key={`cell-${entry.phase.id}`} fill={entry.phase.color + '99'} />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
