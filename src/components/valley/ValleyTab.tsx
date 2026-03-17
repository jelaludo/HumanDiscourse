import LifecycleTimeline from "./LifecycleTimeline";
import FailureModeCards from "./FailureModeCards";
import BehavioralInvariants from "./BehavioralInvariants";

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-mono text-xs uppercase tracking-widest text-text-muted mb-1">
      {children}
    </h2>
  );
}

export default function ValleyTab() {
  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      {/* Page header */}
      <div className="mb-10">
        <h1 className="font-serif text-3xl md:text-4xl text-text-primary mb-2">
          The Valley
        </h1>
        <p className="text-text-secondary text-base md:text-lg max-w-2xl leading-relaxed">
          Why phases 6 and 7 represent the epistemic nadir of discourse platforms
        </p>
      </div>

      {/* Sections */}
      <div className="flex flex-col gap-12">
        {/* Section 1: Platform Lifecycle */}
        <section>
          <SectionHeading>Platform Lifecycle</SectionHeading>
          <div className="h-px bg-border-subtle mb-6" />
          <LifecycleTimeline />
        </section>

        {/* Section 2: Failure Modes */}
        <section>
          <SectionHeading>Failure Modes</SectionHeading>
          <div className="h-px bg-border-subtle mb-6" />
          <FailureModeCards />
        </section>

        {/* Section 3: Behavioral Invariants */}
        <section>
          <SectionHeading>Behavioral Invariants</SectionHeading>
          <div className="h-px bg-border-subtle mb-6" />
          <BehavioralInvariants />
        </section>
      </div>
    </div>
  );
}
