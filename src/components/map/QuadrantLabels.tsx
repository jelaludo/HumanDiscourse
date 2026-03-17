export default function QuadrantLabels() {
  return (
    <>
      {/* Top-right: high structure, high truth */}
      <div
        className="absolute text-xs italic text-text-muted text-right leading-tight pointer-events-none"
        style={{ top: 8, right: 16 }}
      >
        Structured +<br />Truth-seeking
      </div>

      {/* Top-left: low structure, high truth */}
      <div
        className="absolute text-xs italic text-text-muted text-left leading-tight pointer-events-none"
        style={{ top: 8, left: 64 }}
      >
        Unstructured +<br />Truth-seeking
      </div>

      {/* Bottom-right: high structure, low truth */}
      <div
        className="absolute text-xs italic text-text-muted text-right leading-tight pointer-events-none"
        style={{ bottom: 40, right: 16 }}
      >
        Structured +<br />Engagement-driven
      </div>

      {/* Bottom-left: low structure, low truth */}
      <div
        className="absolute text-xs italic text-text-muted text-left leading-tight pointer-events-none"
        style={{ bottom: 40, left: 64 }}
      >
        Unstructured +<br />Engagement-driven
      </div>
    </>
  );
}
