import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { FAILURE_MODES } from "../../data/valley";
import FailureModeCard from "./FailureModeCard";

export default function FailureModeCards() {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {FAILURE_MODES.map((mode, i) => (
        <motion.div
          key={mode.id}
          initial={{ opacity: 0, y: 16 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.4, delay: i * 0.08 }}
        >
          <FailureModeCard mode={mode} />
        </motion.div>
      ))}
    </div>
  );
}
