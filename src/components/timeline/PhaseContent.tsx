import type { Phase } from '../../data/types';

interface PhaseContentProps {
  phase: Phase;
}

export default function PhaseContent({ phase }: PhaseContentProps) {
  return (
    <div className="space-y-5">
      {/* Examples */}
      <section>
        <h3 className="font-mono text-xs font-bold tracking-widest uppercase text-text-muted mb-2">
          Examples
        </h3>
        <div className="flex flex-wrap gap-2">
          {phase.examples.map((ex) => (
            <span
              key={ex}
              className="bg-bg-elevated rounded-full font-mono text-xs text-text-secondary px-3 py-1"
            >
              {ex}
            </span>
          ))}
        </div>
      </section>

      {/* Architecture */}
      <section>
        <h3 className="font-mono text-xs font-bold tracking-widest uppercase text-text-muted mb-2">
          Architecture
        </h3>
        <pre
          className="font-mono text-sm text-text-secondary bg-bg-surface rounded-md px-4 py-3 overflow-x-auto border-l-2"
          style={{ borderLeftColor: phase.color }}
        >
          {phase.architecture.join('\n')}
        </pre>
      </section>

      {/* Analogy */}
      <section>
        <blockquote
          className="border-l-2 pl-4 italic font-serif text-text-secondary text-base"
          style={{ borderLeftColor: phase.color }}
        >
          {phase.analogy}
        </blockquote>
      </section>

      {/* Note */}
      <section>
        <p className="text-text-secondary text-sm leading-relaxed">
          {phase.note}
        </p>
      </section>
    </div>
  );
}
