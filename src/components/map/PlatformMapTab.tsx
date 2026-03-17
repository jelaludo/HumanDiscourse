import ScatterPlot from './ScatterPlot';
import QuadrantLabels from './QuadrantLabels';

export default function PlatformMapTab() {
  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold text-text-primary mb-1">
          Platform Map
        </h2>
        <p className="text-text-secondary text-sm">
          Structure vs Truth-seeking; bubble size encodes Permanence
        </p>
      </div>

      {/* Chart area with quadrant labels */}
      <div className="relative w-full">
        <QuadrantLabels />
        <ScatterPlot />
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <div className="w-3 h-3 rounded-full border-2 border-text-muted opacity-60" />
          <span>Bubble size = Permanence</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <span>Click a bubble to explore that phase</span>
        </div>
      </div>
    </div>
  );
}
