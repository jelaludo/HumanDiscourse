import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
  createElement,
} from "react";
import type { TabId, TermCategory } from "../data/types";
import { parseHash, buildHash, useHashChange } from "./router";

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

export interface AppState {
  activeTab: TabId;
  selectedPhase: number;          // 1-10; persists across tab switches
  comparisonPhase: number | null;
  glossarySearch: string;
  glossaryCategories: TermCategory[];
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type AppAction =
  | { type: "SET_TAB"; tab: TabId }
  | { type: "SET_PHASE"; phase: number }
  | { type: "SET_COMPARISON_PHASE"; phase: number | null }
  | { type: "SET_GLOSSARY_SEARCH"; search: string }
  | { type: "SET_GLOSSARY_CATEGORIES"; categories: TermCategory[] };

// ---------------------------------------------------------------------------
// Helpers: derive URL params from state
// ---------------------------------------------------------------------------

function hashParamsForState(state: AppState): Record<string, string> {
  const params: Record<string, string> = {};

  if (state.activeTab === "timeline") {
    params["phase"] = String(state.selectedPhase);
    if (state.comparisonPhase !== null) {
      params["cmp"] = String(state.comparisonPhase);
    }
  }

  if (state.activeTab === "glossary") {
    if (state.glossarySearch) params["q"] = state.glossarySearch;
    if (state.glossaryCategories.length > 0) {
      params["cat"] = state.glossaryCategories.join(",");
    }
  }

  return params;
}

function stateFromHash(): Partial<AppState> {
  const { tab, params } = parseHash();

  const partial: Partial<AppState> = { activeTab: tab };

  if (tab === "timeline") {
    const phase = parseInt(params["phase"] ?? "", 10);
    if (!isNaN(phase) && phase >= 1 && phase <= 10) partial.selectedPhase = phase;
    const cmp = parseInt(params["cmp"] ?? "", 10);
    if (!isNaN(cmp) && cmp >= 1 && cmp <= 10) partial.comparisonPhase = cmp;
    else partial.comparisonPhase = null;
  }

  if (tab === "glossary") {
    if (params["q"]) partial.glossarySearch = params["q"];
    if (params["cat"]) {
      const cats = params["cat"].split(",").filter((c): c is TermCategory =>
        ["concept", "thinker", "platform", "model"].includes(c)
      );
      partial.glossaryCategories = cats;
    }
  }

  return partial;
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function buildInitialState(): AppState {
  const base: AppState = {
    activeTab: "timeline",
    selectedPhase: 1,
    comparisonPhase: null,
    glossarySearch: "",
    glossaryCategories: [],
  };

  return { ...base, ...stateFromHash() };
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_TAB":
      return { ...state, activeTab: action.tab };

    case "SET_PHASE":
      return { ...state, selectedPhase: action.phase };

    case "SET_COMPARISON_PHASE":
      return { ...state, comparisonPhase: action.phase };

    case "SET_GLOSSARY_SEARCH":
      return { ...state, glossarySearch: action.search };

    case "SET_GLOSSARY_CATEGORIES":
      return { ...state, glossaryCategories: action.categories };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface AppStateContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Convenience action helpers
  setTab: (tab: TabId) => void;
  setPhase: (phase: number) => void;
  setComparisonPhase: (phase: number | null) => void;
  setGlossarySearch: (search: string) => void;
  setGlossaryCategories: (categories: TermCategory[]) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

// Track whether we are currently applying a hash change so we don't create
// a feedback loop (state -> hash -> hashchange -> state -> ...).
let applyingHashChange = false;

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);

  // Sync state -> URL hash whenever state changes.
  useEffect(() => {
    if (applyingHashChange) return;
    const newHash = buildHash(state.activeTab, hashParamsForState(state));
    if (window.location.hash !== newHash) {
      window.location.hash = newHash;
    }
  }, [state]);

  // Sync URL hash -> state on back/forward navigation.
  const onHashChange = useCallback(() => {
    applyingHashChange = true;
    const partial = stateFromHash();

    if (partial.activeTab !== undefined) {
      dispatch({ type: "SET_TAB", tab: partial.activeTab });
    }
    if (partial.selectedPhase !== undefined) {
      dispatch({ type: "SET_PHASE", phase: partial.selectedPhase });
    }
    if (partial.comparisonPhase !== undefined) {
      dispatch({ type: "SET_COMPARISON_PHASE", phase: partial.comparisonPhase });
    }
    if (partial.glossarySearch !== undefined) {
      dispatch({ type: "SET_GLOSSARY_SEARCH", search: partial.glossarySearch });
    }
    if (partial.glossaryCategories !== undefined) {
      dispatch({ type: "SET_GLOSSARY_CATEGORIES", categories: partial.glossaryCategories });
    }

    // Reset flag after React has had a chance to process the dispatches.
    setTimeout(() => { applyingHashChange = false; }, 0);
  }, []);

  useHashChange(onHashChange);

  // Convenience helpers that also update the hash.
  const setTab = useCallback((tab: TabId) => dispatch({ type: "SET_TAB", tab }), []);
  const setPhase = useCallback((phase: number) => dispatch({ type: "SET_PHASE", phase }), []);
  const setComparisonPhase = useCallback((phase: number | null) => dispatch({ type: "SET_COMPARISON_PHASE", phase }), []);
  const setGlossarySearch = useCallback((search: string) => dispatch({ type: "SET_GLOSSARY_SEARCH", search }), []);
  const setGlossaryCategories = useCallback((categories: TermCategory[]) => dispatch({ type: "SET_GLOSSARY_CATEGORIES", categories }), []);

  const value: AppStateContextValue = {
    state,
    dispatch,
    setTab,
    setPhase,
    setComparisonPhase,
    setGlossarySearch,
    setGlossaryCategories,
  };

  return createElement(AppStateContext.Provider, { value }, children);
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}
