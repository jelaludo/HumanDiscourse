import { useEffect } from "react";
import type { TabId } from "../data/types";

const VALID_TABS: TabId[] = ["timeline", "map", "valley", "math", "alternatives", "epistemic", "glossary"];
const DEFAULT_TAB: TabId = "timeline";

/**
 * Parses window.location.hash into a tab + params object.
 *
 * Hash format: #/<tab>?<key>=<value>&<key>=<value>
 * Example:     #/timeline?phase=6&cmp=1
 */
export function parseHash(): { tab: TabId; params: Record<string, string> } {
  const hash = window.location.hash; // e.g. "#/timeline?phase=6"

  if (!hash || hash === "#" || hash === "#/") {
    return { tab: DEFAULT_TAB, params: {} };
  }

  // Strip leading "#/"
  const withoutHash = hash.startsWith("#/") ? hash.slice(2) : hash.slice(1);

  const [pathPart, queryPart] = withoutHash.split("?");
  const rawTab = pathPart.toLowerCase();
  const tab: TabId = VALID_TABS.includes(rawTab as TabId) ? (rawTab as TabId) : DEFAULT_TAB;

  const params: Record<string, string> = {};
  if (queryPart) {
    for (const pair of queryPart.split("&")) {
      const eqIdx = pair.indexOf("=");
      if (eqIdx === -1) continue;
      const key = decodeURIComponent(pair.slice(0, eqIdx));
      const value = decodeURIComponent(pair.slice(eqIdx + 1));
      if (key) params[key] = value;
    }
  }

  return { tab, params };
}

/**
 * Builds a hash string for the given tab and optional params.
 * Returns a string like "#/timeline?phase=6".
 */
export function buildHash(tab: TabId, params?: Record<string, string>): string {
  let hash = `#/${tab}`;
  if (params && Object.keys(params).length > 0) {
    const query = Object.entries(params)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join("&");
    hash += `?${query}`;
  }
  return hash;
}

/**
 * Navigates to the given tab with optional params by setting window.location.hash.
 */
export function navigate(tab: TabId, params?: Record<string, string>): void {
  window.location.hash = buildHash(tab, params);
}

/**
 * React hook that registers a callback on the browser's hashchange event.
 * The callback is called whenever the hash changes (e.g. back/forward navigation).
 */
export function useHashChange(callback: () => void): void {
  useEffect(() => {
    window.addEventListener("hashchange", callback);
    return () => {
      window.removeEventListener("hashchange", callback);
    };
  }, [callback]);
}
