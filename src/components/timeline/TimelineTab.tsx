import { useEffect, useState } from 'react';
import { useAppState } from '../../state/useAppState';
import { PHASES } from '../../data/phases';
import PhaseStrip from './PhaseStrip';
import PhaseDetail from './PhaseDetail';

export default function TimelineTab() {
  const { state, setPhase, setComparisonPhase } = useAppState();
  const [compareMode, setCompareMode] = useState(false);

  const selectedPhase = PHASES.find((p) => p.id === state.selectedPhase) ?? PHASES[0];
  const comparisonPhase = state.comparisonPhase != null
    ? PHASES.find((p) => p.id === state.comparisonPhase)
    : undefined;

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't steal keys from inputs / textareas
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      if (e.key === 'ArrowLeft') {
        setPhase(Math.max(1, state.selectedPhase - 1));
      } else if (e.key === 'ArrowRight') {
        setPhase(Math.min(10, state.selectedPhase + 1));
      } else if (e.key === 'Escape') {
        if (compareMode) {
          setComparisonPhase(null);
          setCompareMode(false);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.selectedPhase, compareMode, setPhase, setComparisonPhase]);

  function handleToggleCompareMode() {
    const next = !compareMode;
    setCompareMode(next);
    if (!next) {
      setComparisonPhase(null);
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Phase strip */}
      <div className="mb-6">
        <PhaseStrip
          selectedPhaseId={selectedPhase.id}
          onSelectPhase={setPhase}
          comparisonPhaseId={state.comparisonPhase}
          onSelectComparison={setComparisonPhase}
          compareMode={compareMode}
          onToggleCompareMode={handleToggleCompareMode}
        />
      </div>

      {/* Divider with phase color accent */}
      <div
        className="h-px mb-6 rounded-full"
        style={{ backgroundColor: selectedPhase.color, opacity: 0.3 }}
      />

      {/* Phase detail */}
      <PhaseDetail phase={selectedPhase} comparisonPhase={comparisonPhase} />
    </div>
  );
}
