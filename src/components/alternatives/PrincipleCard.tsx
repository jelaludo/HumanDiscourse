import type { DesignPrinciple } from "../../data/types";

interface PrincipleCardProps {
  principle: DesignPrinciple;
}

export default function PrincipleCard({ principle }: PrincipleCardProps) {
  return (
    <div
      className="bg-bg-surface rounded-lg p-4 mb-3"
      style={{ borderLeft: "2px solid #e8c842" }}
    >
      <h3 className="font-bold font-serif text-text-primary mb-1">
        {principle.name}
      </h3>
      <p className="text-text-secondary text-sm leading-relaxed mb-2">
        {principle.description}
      </p>
      <p className="text-text-muted text-xs italic leading-relaxed">
        Inspired by: {principle.inspiration}
      </p>
    </div>
  );
}
