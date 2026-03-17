import { PHASES } from '../../data/phases';
import PhaseNode from './PhaseNode';

interface PhaseStripProps {
  selectedPhaseId: number;
  onSelectPhase: (id: number) => void;
  comparisonPhaseId?: number | null;
  onSelectComparison?: (id: number | null) => void;
  compareMode?: boolean;
  onToggleCompareMode?: () => void;
}

export default function PhaseStrip({
  selectedPhaseId,
  onSelectPhase,
  comparisonPhaseId,
  onSelectComparison,
  compareMode = false,
  onToggleCompareMode,
}: PhaseStripProps) {
  function handlePhaseClick(id: number) {
    if (!compareMode) {
      onSelectPhase(id);
      return;
    }
    // In compare mode: clicking the primary phase does nothing; clicking any other sets comparison
    if (id === selectedPhaseId) return;
    onSelectComparison?.(id);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto pb-2">
        <div
          className="flex gap-4 px-1 py-2 min-w-max snap-x snap-mandatory"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {PHASES.map((phase) => {
            const isComparison = compareMode && phase.id === comparisonPhaseId;
            return (
              <div key={phase.id} className="relative" style={{ scrollSnapAlign: 'start' }}>
                <PhaseNode
                  phase={phase}
                  isSelected={phase.id === selectedPhaseId}
                  onSelect={handlePhaseClick}
                  dimmed={compareMode && phase.id !== selectedPhaseId && phase.id !== comparisonPhaseId}
                />
                {/* Comparison badge */}
                {isComparison && (
                  <span
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center font-mono text-[9px] font-bold border border-bg-primary"
                    style={{ backgroundColor: phase.color, color: '#0d0c0b' }}
                    title="Comparison phase"
                  >
                    B
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Compare controls */}
      <div className="flex items-center gap-2 px-1">
        <button
          onClick={onToggleCompareMode}
          className={[
            'font-mono text-xs px-3 py-1 rounded border transition-colors duration-150',
            compareMode
              ? 'bg-text-primary text-bg-primary border-text-primary'
              : 'bg-transparent text-text-muted border-border-subtle hover:border-text-muted hover:text-text-secondary',
          ].join(' ')}
        >
          {compareMode ? 'Comparing' : 'Compare'}
        </button>

        {compareMode && comparisonPhaseId != null && (
          <button
            onClick={() => onSelectComparison?.(null)}
            className="font-mono text-xs px-3 py-1 rounded border border-border-subtle text-text-muted hover:text-text-secondary hover:border-text-muted transition-colors duration-150"
          >
            Clear comparison
          </button>
        )}

        {compareMode && (
          <span className="font-mono text-xs text-text-muted">
            {comparisonPhaseId == null
              ? 'Click a phase to compare'
              : `Comparing phase ${selectedPhaseId} vs ${comparisonPhaseId}`}
          </span>
        )}
      </div>
    </div>
  );
}
