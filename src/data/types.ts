export interface AxisScores {
  permanence: number;   // 0-10
  authority: number;    // 0-10
  structure: number;    // 0-10
  truth: number;        // 0-10
  density: number;      // 0-10
}

export interface Phase {
  id: number;                    // 1-10
  tag: string;                   // "PHASE 01"
  era: string;                   // "~470 BCE"
  name: string;                  // "Oral Dialogue"
  core: string;                  // one-line thesis
  examples: string[];
  mediums?: string[];
  architecture: string[];        // structural flow lines
  analogy: string;
  note: string;
  axes: AxisScores;
  color: string;                 // hex accent
}

export type TermCategory = "concept" | "thinker" | "platform" | "model";

export interface GlossaryTerm {
  slug: string;
  term: string;
  category: TermCategory;
  short: string;           // tooltip; 1-2 sentences
  long: string;            // modal body
  relatedTerms?: string[];
  relatedPhases?: number[];
  source?: string;
}

export interface FailureMode {
  id: string;
  name: string;
  description: string;
  mechanism: string;
  examples: string[];
  relatedTerms?: string[];
}

export interface LifecycleStage {
  stage: number;           // 1-5
  name: string;
  characteristics: string[];
  examples?: string[];
}

export interface RepairMechanism {
  id: string;
  name: string;
  description: string;
  examples: string[];
  strengths: string[];
  limitations: string[];
  relatedTerms?: string[];
}

export interface DesignPrinciple {
  id: string;
  name: string;
  description: string;
  inspiration: string;
}

export type TabId = "timeline" | "map" | "valley" | "math" | "alternatives" | "epistemic" | "glossary";
