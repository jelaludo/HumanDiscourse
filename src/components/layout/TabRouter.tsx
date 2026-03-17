import { Suspense, lazy } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAppState } from "../../state/useAppState";
import { useReducedMotion } from "../../hooks/useReducedMotion";

// Lazy-load each tab so the bundle splits per-tab.
const TimelineTab     = lazy(() => import("../timeline/TimelineTab"));
const MapTab          = lazy(() => import("../map/PlatformMapTab"));
const ValleyTab       = lazy(() => import("../valley/ValleyTab"));
const MathTab         = lazy(() => import("../math/MathTab"));
const AlternativesTab = lazy(() => import("../alternatives/AlternativesTab"));
const EpistemicTab    = lazy(() => import("../epistemic/EpistemicTab"));
const GlossaryTab     = lazy(() => import("../glossary/GlossaryTab"));

function TabFallback() {
  return (
    <div className="p-4 text-text-muted font-mono text-sm animate-pulse">
      Loading...
    </div>
  );
}

function ActiveTab({ activeTab }: { activeTab: string }) {
  if (activeTab === "timeline")     return <TimelineTab />;
  if (activeTab === "map")          return <MapTab />;
  if (activeTab === "valley")       return <ValleyTab />;
  if (activeTab === "math")         return <MathTab />;
  if (activeTab === "alternatives") return <AlternativesTab />;
  if (activeTab === "epistemic")    return <EpistemicTab />;
  if (activeTab === "glossary")     return <GlossaryTab />;
  return null;
}

export default function TabRouter() {
  const { state } = useAppState();
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return (
      <Suspense fallback={<TabFallback />}>
        <ActiveTab activeTab={state.activeTab} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<TabFallback />}>
      <AnimatePresence mode="wait">
        <motion.div
          key={state.activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <ActiveTab activeTab={state.activeTab} />
        </motion.div>
      </AnimatePresence>
    </Suspense>
  );
}
