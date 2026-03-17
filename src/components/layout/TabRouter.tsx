import { Suspense, lazy } from "react";
import { useAppState } from "../../state/useAppState";

// Lazy-load each tab so the bundle splits per-tab.
const TimelineTab     = lazy(() => import("../timeline/TimelineTab"));
const MapTab          = lazy(() => import("../map/PlatformMapTab"));
const ValleyTab       = lazy(() => import("../valley/ValleyTab"));
const MathTab         = lazy(() => import("../math/MathTab"));
const AlternativesTab = lazy(() => import("../alternatives/AlternativesTab"));
const GlossaryTab     = lazy(() => import("../glossary/GlossaryTab"));

function TabFallback() {
  return (
    <div className="p-4 text-text-muted font-mono text-sm animate-pulse">
      Loading...
    </div>
  );
}

export default function TabRouter() {
  const { state } = useAppState();

  return (
    <Suspense fallback={<TabFallback />}>
      {state.activeTab === "timeline"     && <TimelineTab />}
      {state.activeTab === "map"          && <MapTab />}
      {state.activeTab === "valley"       && <ValleyTab />}
      {state.activeTab === "math"         && <MathTab />}
      {state.activeTab === "alternatives" && <AlternativesTab />}
      {state.activeTab === "glossary"     && <GlossaryTab />}
    </Suspense>
  );
}
