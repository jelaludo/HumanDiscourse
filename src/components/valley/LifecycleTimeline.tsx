import { useRef } from "react";
import { useInView } from "framer-motion";
import { LIFECYCLE_STAGES } from "../../data/valley";
import LifecycleStageNode from "./LifecycleStage";

const PHASE_RED = "#c05a5a";
const PHASE_GREEN = "#5a8a6b";

export default function LifecycleTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref}>
      {/* Desktop: horizontal timeline */}
      <div className="hidden md:block overflow-x-auto pb-4">
        <div className="flex items-start gap-0 min-w-max px-4">
          {LIFECYCLE_STAGES.map((stage, i) => {
            const isLast = i === LIFECYCLE_STAGES.length - 1;
            const isDanger = stage.stage >= 4;
            const lineColor = isDanger ? PHASE_RED : PHASE_GREEN;

            return (
              <div key={stage.stage} className="flex items-start">
                {/* Stage node */}
                <LifecycleStageNode
                  stage={stage}
                  index={i}
                  isVisible={isVisible}
                />

                {/* Connector line */}
                {!isLast && (
                  <div
                    className="w-12 h-0.5 mt-6 flex-shrink-0 transition-opacity duration-500"
                    style={{
                      backgroundColor: lineColor,
                      opacity: isVisible ? 0.5 : 0,
                      transitionDelay: `${i * 150 + 200}ms`,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile: vertical stack */}
      <div className="md:hidden flex flex-col gap-4">
        {LIFECYCLE_STAGES.map((stage, i) => {
          const isLast = i === LIFECYCLE_STAGES.length - 1;
          const isDanger = stage.stage >= 4;
          const lineColor = isDanger ? PHASE_RED : PHASE_GREEN;

          return (
            <div key={stage.stage} className="flex flex-col items-center">
              <LifecycleStageNode
                stage={stage}
                index={i}
                isVisible={isVisible}
              />
              {!isLast && (
                <div
                  className="w-0.5 h-6 mt-1 transition-opacity duration-500"
                  style={{
                    backgroundColor: lineColor,
                    opacity: isVisible ? 0.5 : 0,
                    transitionDelay: `${i * 150 + 200}ms`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mt-6 text-xs font-mono text-text-muted">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PHASE_GREEN }} />
          <span>Healthy growth</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PHASE_RED }} />
          <span>Epistemic danger zone</span>
        </div>
        <div className="text-text-muted italic">Click a stage to expand</div>
      </div>
    </div>
  );
}
