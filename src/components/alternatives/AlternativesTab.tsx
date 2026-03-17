import RepairMechanisms from "./RepairMechanisms";
import DesignPrinciples from "./DesignPrinciples";
import KnowledgeOSVision from "./KnowledgeOSVision";

export default function AlternativesTab() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold font-serif text-text-primary mb-2">
          Alternatives
        </h1>
        <p className="text-text-secondary text-base leading-relaxed">
          Repair mechanisms, next-gen architectures, and the path forward
        </p>
      </div>

      {/* Three sections */}
      <div className="flex flex-col gap-12">
        <RepairMechanisms />
        <DesignPrinciples />
        <KnowledgeOSVision />
      </div>
    </div>
  );
}
