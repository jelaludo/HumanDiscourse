import { useRef, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import GlossaryLink from "../shared/GlossaryLink";

const ACCENT_COLOR = "#7a8adf";

interface Invariant {
  name: string;
  summary: string;
  thinker?: ReactNode;
}

const INVARIANTS: Invariant[] = [
  {
    name: "Status Signaling",
    summary: "Humans use discourse to signal intelligence, group affiliation, and moral virtue",
    thinker: (
      <GlossaryLink slug="thorstein-veblen">Thorstein Veblen</GlossaryLink>
    ),
  },
  {
    name: "Tribal Identity",
    summary: "Individuals favor information that supports group identity over accuracy",
    thinker: (
      <GlossaryLink slug="jonathan-haidt">Jonathan Haidt</GlossaryLink>
    ),
  },
  {
    name: "Cognitive Effort Minimization",
    summary: "Humans prefer simple narratives and emotionally salient information",
    thinker: (
      <GlossaryLink slug="daniel-kahneman">Daniel Kahneman</GlossaryLink>
    ),
  },
  {
    name: "Revealed vs Stated Preferences",
    summary:
      "People claim to value truth and nuance; actual behavior reveals preference for tribal reinforcement",
  },
  {
    name: "Confirmation Bias",
    summary: "Individuals prefer information confirming existing beliefs",
  },
  {
    name: "Group Polarization",
    summary: "Groups discussing topics move toward more extreme positions",
    thinker: (
      <GlossaryLink slug="cass-sunstein">Cass Sunstein</GlossaryLink>
    ),
  },
  {
    name: "Social Conformity",
    summary: "People often conform to group opinions even when incorrect",
    thinker: (
      <GlossaryLink slug="solomon-asch">Solomon Asch</GlossaryLink>
    ),
  },
  {
    name: "Information Cascades",
    summary: "Individuals copy earlier signals even when those signals are wrong",
  },
];

export default function BehavioralInvariants() {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref}>
      <p className="text-sm text-text-secondary mb-4 leading-relaxed">
        Stable psychological patterns that shape discourse outcomes across all eras and platforms
      </p>
      <div className="flex flex-col gap-2">
        {INVARIANTS.map((item, i) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -12 }}
            animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
            className="bg-bg-surface border-l-2 p-3 rounded-r-md flex gap-3 items-baseline"
            style={{ borderLeftColor: ACCENT_COLOR }}
          >
            <span className="font-mono text-xs text-text-muted flex-shrink-0 w-4 select-none mt-0.5">
              {i + 1}.
            </span>
            <div className="text-sm leading-relaxed">
              <span className="font-bold text-text-primary">{item.name}</span>
              <span className="text-text-muted mx-1.5">—</span>
              <span className="text-text-secondary">{item.summary}</span>
              {item.thinker && (
                <span className="text-text-muted ml-1">
                  ({item.thinker})
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
