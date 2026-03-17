import type { TabId } from "../../data/types";
import { navigate } from "../../state/router";
import { useAppState } from "../../state/useAppState";

// ---------------------------------------------------------------------------
// Icon components (simple inline SVGs, 20×20)
// ---------------------------------------------------------------------------

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2a6 6 0 0 1 6 6c0 4-6 10-6 10S4 12 4 8a6 6 0 0 1 6-6Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function TriangleAlertIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M10 3 L18 17 H2 Z" stroke="currentColor" strokeWidth="1.5"
        strokeLinejoin="round" />
      <path d="M10 9v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="14.5" r="0.75" fill="currentColor" />
    </svg>
  );
}

function SigmaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M14 4H6l5 6-5 6h8" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LightbulbIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2a6 6 0 0 1 3.5 10.8V14a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-1.2A6 6 0 0 1 10 2Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7.5 15h5M8.5 17h3" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg">
      <path d="M4 3h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4V3Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 16h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 3v13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Tab definitions
// ---------------------------------------------------------------------------

interface TabDef {
  id: TabId;
  label: string;
  Icon: () => ReturnType<typeof ClockIcon>;
}

const TABS: TabDef[] = [
  { id: "timeline",     label: "Timeline",     Icon: ClockIcon },
  { id: "map",          label: "Map",          Icon: MapPinIcon },
  { id: "valley",       label: "The Valley",   Icon: TriangleAlertIcon },
  { id: "math",         label: "The Math",     Icon: SigmaIcon },
  { id: "alternatives", label: "Alternatives", Icon: LightbulbIcon },
  { id: "epistemic",    label: "Epistemic",    Icon: EyeIcon },
  { id: "glossary",     label: "Glossary",     Icon: BookIcon },
];

const ACTIVE_COLOR = "text-phase-gold";
const INACTIVE_COLOR = "text-text-muted";

// ---------------------------------------------------------------------------
// TabBar component
// ---------------------------------------------------------------------------

export default function TabBar() {
  const { state } = useAppState();
  const { activeTab } = state;

  function handleTabClick(tab: TabId) {
    navigate(tab);
  }

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Mobile / Tablet: fixed bottom bar (below lg)                        */}
      {/* ------------------------------------------------------------------ */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg-surface border-t border-border-subtle"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        aria-label="Tab navigation"
      >
        <div className="flex h-14">
          {TABS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => handleTabClick(id)}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "flex flex-1 flex-col items-center justify-center gap-0.5",
                  "transition-colors duration-150 focus:outline-none",
                  isActive ? ACTIVE_COLOR : INACTIVE_COLOR,
                  !isActive && "hover:text-text-secondary",
                ].filter(Boolean).join(" ")}
              >
                <Icon />
                <span className="text-[10px] leading-none font-mono">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ------------------------------------------------------------------ */}
      {/* Desktop: horizontal top bar (lg and above)                          */}
      {/* ------------------------------------------------------------------ */}
      <nav
        className="hidden lg:flex bg-bg-surface border-b border-border-subtle"
        aria-label="Tab navigation"
      >
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => handleTabClick(id)}
              aria-current={isActive ? "page" : undefined}
              className={[
                "flex items-center gap-2 px-5 py-3",
                "border-b-2 transition-colors duration-150 focus:outline-none",
                isActive
                  ? "border-phase-gold text-phase-gold"
                  : "border-transparent text-text-muted hover:text-text-secondary hover:border-border-default",
              ].join(" ")}
            >
              <Icon />
              <span className="text-sm font-mono">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
