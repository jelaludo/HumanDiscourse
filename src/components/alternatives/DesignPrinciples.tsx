import { DESIGN_PRINCIPLES } from "../../data/alternatives";
import PrincipleCard from "./PrincipleCard";

export default function DesignPrinciples() {
  return (
    <section>
      <h2 className="text-lg font-bold font-serif text-text-primary mb-4">
        Design Principles for Resilient Knowledge Systems
      </h2>
      <div>
        {DESIGN_PRINCIPLES.map((principle) => (
          <PrincipleCard key={principle.id} principle={principle} />
        ))}
      </div>
    </section>
  );
}
