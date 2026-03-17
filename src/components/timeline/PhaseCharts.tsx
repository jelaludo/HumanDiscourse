import type { Phase } from '../../data/types';
import RadarChart from './RadarChart';
import MiniBarStrip from './MiniBarStrip';

interface PhaseChartsProps {
  phase: Phase;
  comparisonPhase?: Phase;
}

export default function PhaseCharts({ phase, comparisonPhase }: PhaseChartsProps) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
      <div className="flex-shrink-0 w-full sm:w-auto">
        <RadarChart phase={phase} comparisonPhase={comparisonPhase} />
      </div>
      <div className="flex-1">
        <MiniBarStrip phase={phase} comparisonPhase={comparisonPhase} />
      </div>
    </div>
  );
}
