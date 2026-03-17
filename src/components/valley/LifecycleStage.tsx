import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { LifecycleStage as LifecycleStageType } from "../../data/types";

interface LifecycleStageProps {
  stage: LifecycleStageType;
  index: number;
  isVisible: boolean;
}

const PHASE_GREEN = "#5a8a6b";
const PHASE_RED = "#c05a5a";

export default function LifecycleStage({ stage, index, isVisible }: LifecycleStageProps) {
  const [expanded, setExpanded] = useState(false);
  const isDanger = stage.stage >= 4;
  const color = isDanger ? PHASE_RED : PHASE_GREEN;

  return (
    <motion.div
      className="flex flex-col items-center gap-2 cursor-pointer"
      initial={{ opacity: 0, y: 12 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.4, delay: index * 0.15 }}
      onClick={() => setExpanded((v) => !v)}
      title={`Stage ${stage.stage}: ${stage.name}`}
    >
      {/* Circle */}
      <motion.div
        className="w-12 h-12 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-transform duration-200 hover:scale-110"
        style={{
          backgroundColor: isVisible ? `${color}33` : "transparent",
          borderColor: color,
        }}
        whileHover={{ scale: 1.1 }}
      >
        <span
          className="font-mono text-sm font-bold"
          style={{ color }}
        >
          {stage.stage}
        </span>
      </motion.div>

      {/* Stage name */}
      <span
        className="font-mono text-xs text-center leading-tight max-w-[72px]"
        style={{ color }}
      >
        {stage.name}
      </span>

      {/* Expandable content */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="details"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden w-48 md:w-56"
          >
            <div
              className="mt-2 p-3 rounded-lg border text-left"
              style={{
                backgroundColor: `${color}0d`,
                borderColor: `${color}44`,
              }}
            >
              {/* Characteristics */}
              <ul className="space-y-1 mb-2">
                {stage.characteristics.map((c, i) => (
                  <li key={i} className="text-xs text-text-secondary flex gap-1.5">
                    <span style={{ color }} className="flex-shrink-0 mt-0.5">•</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>

              {/* Examples */}
              {stage.examples && stage.examples.length > 0 && (
                <>
                  <div className="text-xs font-mono text-text-muted mb-1 mt-2">Examples</div>
                  <ul className="space-y-1">
                    {stage.examples.map((ex, i) => (
                      <li key={i} className="text-xs text-text-muted flex gap-1.5">
                        <span className="flex-shrink-0">›</span>
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
