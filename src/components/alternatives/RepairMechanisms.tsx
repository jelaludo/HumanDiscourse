import { REPAIR_MECHANISMS } from "../../data/alternatives";
import RepairCard from "./RepairCard";

export default function RepairMechanisms() {
  return (
    <section>
      <h2 className="text-lg font-bold font-serif text-text-primary mb-4">
        Repair Mechanisms
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPAIR_MECHANISMS.map((mechanism) => (
          <RepairCard key={mechanism.id} mechanism={mechanism} />
        ))}
      </div>
    </section>
  );
}
