import { AnimatePresence, motion } from 'framer-motion';
import type { Phase } from '../../data/types';
import PhaseHeader from './PhaseHeader';
import PhaseContent from './PhaseContent';
import PhaseCharts from './PhaseCharts';

interface PhaseDetailProps {
  phase: Phase;
  comparisonPhase?: Phase;
}

export default function PhaseDetail({ phase, comparisonPhase }: PhaseDetailProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={phase.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        {/* Left column: header + content */}
        <div>
          <PhaseHeader phase={phase} />
          <PhaseContent phase={phase} />
        </div>

        {/* Right column: charts */}
        <div>
          <PhaseCharts phase={phase} comparisonPhase={comparisonPhase} />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
