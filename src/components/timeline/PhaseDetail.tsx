import { AnimatePresence, motion } from 'framer-motion';
import type { Phase } from '../../data/types';
import PhaseHeader from './PhaseHeader';
import PhaseContent from './PhaseContent';
import MiniBarStrip from './MiniBarStrip';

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
        className="flex flex-col gap-8"
      >
        {/* Top row: header left, profile right on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6 lg:gap-10 items-start">
          <PhaseHeader phase={phase} />
          <PhaseContent phase={phase} />
        </div>

        {/* Axis scores bar strip: full width below */}
        <MiniBarStrip phase={phase} comparisonPhase={comparisonPhase} />
      </motion.div>
    </AnimatePresence>
  );
}
