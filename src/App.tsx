import { AppStateProvider } from "./state/useAppState";
import TabBar from "./components/layout/TabBar";
import TabRouter from "./components/layout/TabRouter";

export default function App() {
  return (
    <AppStateProvider>
      {/*
        Full-viewport flex column.
        On desktop: TabBar is the top nav bar, content fills the rest.
        On mobile:  TabBar is fixed to the bottom; content gets pb-16 so it
                    isn't hidden behind the bar.
      */}
      <div className="flex flex-col min-h-svh bg-bg-primary text-text-primary">
        {/* Tab bar; renders as top bar on desktop, fixed bottom bar on mobile */}
        <TabBar />

        {/*
          Main scrollable content area.
          pb-16 on mobile accounts for the 56px (h-14) fixed bottom tab bar
          plus a small buffer; safe-area inset is handled inside TabBar itself.
        */}
        <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          <TabRouter />
        </main>
      </div>
    </AppStateProvider>
  );
}
