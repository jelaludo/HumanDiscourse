export interface EpistemicMode {
  tag: string;
  text: string;
}

export interface EpistemicAct {
  id: string;
  label: string;
  nx: number;
  ny: number;
  isHarmful: boolean;
  isNew: boolean;
  modes: EpistemicMode[];
}

export interface MensReaLevel {
  id: string;
  name: string;
  awareness: string;
  intent: string;
  example: string;
  description: string;
  color: string;
}

export interface PropagandaEra {
  id: string;
  era: string;
  name: string;
  description: string;
  epistemicActIds: string[];
  examples: string[];
  harmLevel: "low" | "medium" | "high" | "extreme";
}

export const EPISTEMIC_ACTS: EpistemicAct[] = [
  // OUTSIDE ARC — harmful
  {
    id: "altfacts",
    label: "alternate facts",
    nx: -0.24,
    ny: 0.60,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Propaganda term", text: "Orwellian rebranding of lies as a competing epistemic framework. The framing asserts two contradictory factual accounts can simultaneously be valid. Coined 2017." },
      { tag: "Legit edge case", text: "Genuine empirical uncertainty produces competing accounts. This phrase is almost never used in that context." },
    ],
  },
  {
    id: "charass",
    label: "character assassination",
    nx: -0.82,
    ny: 0.92,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "Political weapon", text: "Destroy credibility to neutralize opposition without engaging their arguments. The person becomes the refutation." },
      { tag: "Deserved collapse", text: "Some reputations fall because they should; based on genuine record. Mechanism is identical; justice differs." },
    ],
  },
  {
    id: "coverup",
    label: "cover-up",
    nx: -0.66,
    ny: 0.90,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "Institutional", text: "Coordinated suppression of damaging truth; Watergate, corporate liability, clergy abuse. Sustained, hierarchical." },
      { tag: "Spectrum", text: "Hiding embarrassment vs. hiding active harm; both are cover-ups. Severity differs enormously." },
    ],
  },
  {
    id: "propaganda",
    label: "propaganda",
    nx: -0.86,
    ny: 0.78,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "State control", text: "Coordinated narrative management to manufacture consent, eliminate dissent, or dehumanize target groups." },
      { tag: "Ubiquitous form", text: "Advertising uses identical techniques at lower stakes. The line between marketing and propaganda is genuinely contested." },
    ],
  },
  {
    id: "lies",
    label: "lies",
    nx: -0.50,
    ny: 0.63,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "Harmful default", text: "Deliberate false assertion to deceive, at cost to the deceived. The paradigm case of epistemic harm." },
      { tag: "Moral context flips it", text: "You lie to the Nazis about who's in your attic. Intent and stakes can invert the moral calculus entirely." },
    ],
  },
  {
    id: "meritless",
    label: "meritless lawsuits",
    nx: -0.38,
    ny: 0.84,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "SLAPP tactic", text: "Strategic lawsuit against public participation. The filing IS the punishment; time, money, reputational toll; regardless of outcome." },
      { tag: "Sincere mistake", text: "Lawyers sometimes file sincerely believed cases courts dismiss. Not always cynical." },
    ],
  },
  {
    id: "defamation",
    label: "defamation",
    nx: -0.58,
    ny: 0.76,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "Legal harm", text: "False statement of fact damaging to reputation. Civil and sometimes criminal exposure." },
      { tag: "Used to silence", text: "The mere threat of defamation suits chills speech without requiring a verdict. Often that is the point." },
    ],
  },
  {
    id: "whistle",
    label: "whistleblowing",
    nx: 0.76,
    ny: 0.75,
    isHarmful: true,
    isNew: false,
    modes: [
      { tag: "Truth with designed harm", text: "Exposing institutional wrongdoing; harms the institution and its powerful members. By design. Outside the arc because it inflicts real harm on people who usually deserve it." },
      { tag: "Weaponized", text: "Selective leaks timed for political damage rather than public interest. Same mechanism, different motive." },
    ],
  },
  {
    id: "kanttruth",
    label: "Kantian truth-telling",
    nx: 0.50,
    ny: 0.84,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Kant's extreme", text: "Revealing the hiding place of an innocent to someone who means them harm. Truthful, intentional, devastating. The moral duty to truth becomes the instrument of destruction." },
      { tag: "Philosophical tension", text: "Kant argued you must not lie even to a murderer. Most ethicists reject this; but the case illuminates where truth-as-duty breaks." },
    ],
  },
  {
    id: "crueltruth",
    label: "weaponized truth",
    nx: 0.28,
    ny: 0.76,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Truth as weapon", text: "Telling the bride at the altar that her husband is cheating. The information is true; the timing is chosen to maximize damage. Truth deployed for cruelty, not for justice." },
      { tag: "Motive test", text: "The distinction between whistleblowing and cruelty is often just motive. Same act, different intent, completely different moral status." },
    ],
  },

  // INSIDE ARC — intentional false
  {
    id: "adhom",
    label: "ad hominem",
    nx: -0.10,
    ny: 0.67,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Fallacy", text: "Attacking the person rather than the argument. Logically invalid, rhetorically effective." },
      { tag: "Sometimes valid", text: "Speaker credibility is sometimes the argument; undisclosed conflicts of interest, documented pattern of deception." },
    ],
  },
  {
    id: "satire",
    label: "satire / fiction",
    nx: -0.56,
    ny: 0.50,
    isHarmful: false,
    isNew: true,
    modes: [
      { tag: "Consensual false", text: "Both parties know it isn't true. Disclosure changes the moral status entirely." },
      { tag: "Misread risk", text: "Satire taken as sincere becomes misinformation. The Onion headlines screenshotted out of context." },
    ],
  },
  {
    id: "spin",
    label: "spin",
    nx: -0.36,
    ny: 0.43,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "PR framing", text: "Selective emphasis of true facts to shape perception. No technical lies required." },
      { tag: "Gradient", text: "All communication involves framing. The line between spin and legitimate perspective is genuinely contested." },
    ],
  },
  {
    id: "halftruth",
    label: "half-truth",
    nx: -0.46,
    ny: 0.36,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Strategic omission", text: "True as stated, false in implication. Often harder to counter than an outright lie; it cannot be directly falsified." },
      { tag: "Compression", text: "All communication omits context. Intent to deceive is the distinguishing variable." },
    ],
  },
  {
    id: "mistruth",
    label: "mistruth",
    nx: -0.54,
    ny: 0.27,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Conviction without verification", text: "Said with confidence, unchecked. Not a deliberate lie; but not innocent either." },
      { tag: "Euphemism for lie", text: "'Mistruth' softens what is functionally the same act. The word choice itself is a kind of spin." },
    ],
  },
  {
    id: "stretched",
    label: "stretched truth",
    nx: -0.12,
    ny: 0.48,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Exaggeration", text: "True core, inflated for effect. Sales, politics, storytelling all depend on this." },
      { tag: "Legal threshold", text: "Where stretched truth ends and fraud begins is often exactly what courts have to decide." },
    ],
  },
  {
    id: "omission",
    label: "omission",
    nx: -0.06,
    ny: 0.34,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Strategic", text: "Withholding information that would change the listener's conclusion if they had it." },
      { tag: "Structural", text: "Journalism, medicine, and law all have professional standards about what specifically must not be omitted." },
    ],
  },
  {
    id: "whitelie",
    label: "white lie",
    nx: -0.08,
    ny: 0.18,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Prosocial", text: "'You look great.' Low stakes, high frequency. Social lubrication." },
      { tag: "Paternalistic edge", text: "Deciding what others can handle is its own form of disrespect." },
    ],
  },
  {
    id: "plausible",
    label: "plausible deniability",
    nx: -0.34,
    ny: 0.05,
    isHarmful: false,
    isNew: true,
    modes: [
      { tag: "Meta-move", text: "Deliberately manufacturing the appearance of unintentionality. A vector on this map, not a fixed point." },
      { tag: "Institutional design", text: "Organizations structure chains of command specifically to produce arms-length deniability. The architecture is the act." },
    ],
  },
  {
    id: "bullshit",
    label: "bullshit (Frankfurt)",
    nx: -0.04,
    ny: 0.08,
    isHarmful: false,
    isNew: true,
    modes: [
      { tag: "Core definition", text: "The bullshitter doesn't care whether what they say is true. Truth-value is irrelevant to the persuasive goal. Distinct from lying, which requires knowing the truth and inverting it." },
      { tag: "Dominant mode", text: "Most political speech and advertising operates here. Neither true nor false; purely instrumental." },
    ],
  },
  {
    id: "motivreasoning",
    label: "motivated reasoning",
    nx: -0.10,
    ny: -0.05,
    isHarmful: false,
    isNew: true,
    modes: [
      { tag: "Self-serving belief", text: "Choosing what to believe based on what you want to be true. Feels like reasoning, functions like rationalization." },
      { tag: "On the boundary", text: "Sits exactly on the intentionality axis. You're choosing; but telling yourself you aren't." },
    ],
  },

  // INSIDE ARC — intentional true
  {
    id: "slippery",
    label: "slippery slope",
    nx: 0.12,
    ny: 0.70,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Fallacy", text: "Asserting inevitable catastrophic outcomes from a first step, without evidence." },
      { tag: "Legitimate warning", text: "Sometimes the slope is real. Incremental normalization of harm is precisely how authoritarianism works." },
    ],
  },
  {
    id: "honestdebate",
    label: "honest debate",
    nx: 0.40,
    ny: 0.42,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Epistemic ideal", text: "Good-faith exchange where participants genuinely update on evidence. Rare but real." },
      { tag: "Theater", text: "Formal debate formats incentivize winning over truth-seeking. The adversarial structure can corrupt the epistemic function." },
    ],
  },
  {
    id: "truthpower",
    label: "speaking truth to power",
    nx: 0.62,
    ny: 0.34,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Principled dissent", text: "Telling powerful people what they don't want to hear, at personal cost." },
      { tag: "Self-applied label", text: "Anyone can claim to be speaking truth to power. The phrase validates nothing about the content." },
    ],
  },

  // UNINTENTIONAL FALSE
  {
    id: "conspiracy",
    label: "conspiracy theories",
    nx: -0.64,
    ny: -0.30,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Harmless fringe", text: "Dolphins guarding Atlantis. Nobody gets hurt." },
      { tag: "Dangerous incitement", text: "Coordinated narratives designed to mobilize violence against specific groups." },
      { tag: "Upgraded to truth", text: "COINTELPRO. MK-Ultra. Tuskegee. Tobacco research. Not all conspiracies stay theories." },
    ],
  },
  {
    id: "heuristics",
    label: "heuristics limitations",
    nx: -0.32,
    ny: -0.45,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Cognitive shortcuts", text: "Mental shortcuts that work most of the time and fail predictably in the other 10%." },
      { tag: "Exploitable", text: "Heuristic failures can be systematically induced. Most manipulation is applied heuristics exploitation." },
    ],
  },
  {
    id: "incorrecthunch",
    label: "incorrect hunch",
    nx: -0.18,
    ny: -0.54,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Pattern noise", text: "Seeing signal in noise. The predictive brain fails in predictable ways." },
      { tag: "Directionally useful", text: "A hunch wrong in detail can still be right in structure." },
    ],
  },
  {
    id: "honestmistake",
    label: "honest mistake",
    nx: -0.38,
    ny: -0.65,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Sincere error", text: "Stated in good faith, wrong in fact. No intent to deceive." },
      { tag: "Negligence threshold", text: "'Honest mistake' shades into 'willful ignorance' at some point." },
    ],
  },
  {
    id: "biases",
    label: "biases",
    nx: -0.18,
    ny: -0.72,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Structural distortion", text: "Systematic errors in perception, memory, reasoning. Not chosen; built in." },
      { tag: "Attack surface", text: "Others exploit your biases against you. Bias is the vulnerability that manipulation targets." },
    ],
  },
  {
    id: "confabulation",
    label: "confabulation",
    nx: -0.38,
    ny: -0.82,
    isHarmful: false,
    isNew: true,
    modes: [
      { tag: "Neurological", text: "The brain fills memory gaps with plausible fictions, experienced as genuine memories." },
      { tag: "Normal range", text: "Everyone confabulates to some degree. Eyewitness testimony is unreliable for exactly this reason." },
    ],
  },
  {
    id: "outlier_f",
    label: "outlier (false)",
    nx: -0.50,
    ny: -0.18,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "False outlier", text: "A data point that looks wrong because the model is wrong, not the data." },
      { tag: "Noise", text: "Or it's just noise. Distinguishing them is the actual work." },
    ],
  },

  // OUTSIDE ARC (bottom) — unintentional false, harmful
  {
    id: "covidpanic",
    label: "covid panic",
    nx: -0.44,
    ny: -0.90,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Sincere catastrophism", text: "Real mortality (millions dead) with radically heterogeneous risk; comorbidity and age drove nearly all severe outcomes. That heterogeneous risk was presented as universal existential threat. Early radical uncertainty was real; its persistence long after data arrived was not." },
      { tag: "Moral dimension", text: "Questioning severity became socially impermissible even as IFR estimates stabilized at 2–5x a bad flu season, not orders of magnitude worse. The panic became a loyalty test, not an empirical claim; dissent was reframed as negligence." },
    ],
  },
  {
    id: "religiousharm",
    label: "religious harm practices",
    nx: -0.72,
    ny: -0.66,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Sincere belief, real damage", text: "FGM, child marriage, denying girls education, faith healing over medicine. Practiced by people who genuinely believe they are doing right." },
      { tag: "Cultural defense", text: "The sincerity of belief does not reduce the measurable harm. The gap between intent and impact is the entire problem." },
    ],
  },
  {
    id: "superstition",
    label: "superstition with consequences",
    nx: -0.56,
    ny: -0.82,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Belief as harm vector", text: "Refusing blood transfusions, faith healing instead of medicine, ritual practices causing physical injury. The belief is sincere; the consequences are measurable." },
      { tag: "Institutional protection", text: "Religious and cultural exemptions legally shield harmful practices from intervention. The harm is sanctioned." },
    ],
  },
  {
    id: "nocebo",
    label: "nocebo effect",
    nx: -0.22,
    ny: -0.94,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Proven mechanism", text: "Expecting harm produces real physiological harm. The false belief directly causes the negative outcome it predicts. Clinically documented." },
      { tag: "Information as pathogen", text: "Side effect warnings increase side effect reporting. The information itself becomes the vector of damage." },
    ],
  },
  {
    id: "usefulmyth",
    label: "useful myth",
    nx: -0.78,
    ny: -0.58,
    isHarmful: true,
    isNew: true,
    modes: [
      { tag: "Wrong but sticky", text: "Boiling frog, tulip mania's exaggerated scale, 'Einstein failed math,' '10% of your brain.' The parable is useful; the fact is wrong. Persists because the lesson feels more important than the truth." },
      { tag: "Epistemic erosion", text: "Each accepted myth lowers the evidence threshold. People become confident in 'facts' they never verified, corroding the habit of checking." },
    ],
  },

  // UNINTENTIONAL TRUE
  {
    id: "correcthunch",
    label: "correct hunch",
    nx: 0.55,
    ny: -0.45,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Expert intuition", text: "Implicit knowledge surfacing as intuition. Compressed experience, pattern recognition below explicit awareness." },
      { tag: "Lucky noise", text: "Sometimes the hunch was right for the wrong reasons." },
    ],
  },
  {
    id: "outlier_t",
    label: "outlier (true)",
    nx: 0.46,
    ny: -0.18,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "True outlier", text: "A valid data point genuinely outside the distribution. Often the most important data." },
      { tag: "Becomes signal", text: "Outliers that cluster over time become the new model." },
    ],
  },
  {
    id: "scimethod",
    label: "scientific method\u2020",
    nx: 0.36,
    ny: -0.36,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Process not act", text: "A truth-seeking mode, not a communicative act." },
      { tag: "Social reality", text: "Peer review pressures, replication crises, funding capture. The ideal and the institution diverge." },
    ],
  },
  {
    id: "education",
    label: "education\u2020",
    nx: 0.30,
    ny: -0.26,
    isHarmful: false,
    isNew: false,
    modes: [
      { tag: "Process not act", text: "A mode of knowledge transmission, not an epistemic act per se." },
      { tag: "Political dimension", text: "Education transmits what a society decides is worth knowing. Always a political act too." },
    ],
  },
];

export const MENS_REA_LEVELS: MensReaLevel[] = [
  {
    id: "honest-mistake",
    name: "Honest Mistake",
    awareness: "Absent",
    intent: "Truth",
    example: "Pre-germ-theory medicine",
    description: "Sincere belief in false information. No awareness of error; genuine pursuit of truth with flawed tools.",
    color: "#185FA5",
  },
  {
    id: "structural-bias",
    name: "Structural Bias",
    awareness: "Absent",
    intent: "None",
    example: "Algorithmic amplification",
    description: "Systemic distortion without individual awareness or intent. The structure produces harm; no single actor is culpable.",
    color: "#534AB7",
  },
  {
    id: "cultish-closure",
    name: "Cultish Closure",
    awareness: "None permitted",
    intent: "Reproduction",
    example: "Totalitarian education",
    description: "Questioning is forbidden. The system reproduces itself by eliminating the conditions for doubt.",
    color: "#993C1D",
  },
  {
    id: "ideological-belief",
    name: "Ideological True Belief",
    awareness: "Partial",
    intent: "\"The good\"",
    example: "Lysenkoist scientists",
    description: "The most dangerous zone. The actor sincerely believes they are protecting truth while suppressing it. Partial awareness makes self-correction almost impossible.",
    color: "#BA7517",
  },
  {
    id: "strategic-manipulation",
    name: "Strategic Manipulation",
    awareness: "Full",
    intent: "Advantage",
    example: "Cambridge Analytica",
    description: "Full awareness of falsehood; deployed for strategic gain. The manipulator knows the truth and deliberately inverts it.",
    color: "#D85A30",
  },
  {
    id: "pure-sociopathy",
    name: "Pure Sociopathy",
    awareness: "Full",
    intent: "Harm / control",
    example: "Tobacco industry internal memos",
    description: "Complete knowledge that the product kills; complete indifference. The clearest case of epistemic mens rea.",
    color: "#C04828",
  },
];

export const PROPAGANDA_TIMELINE: PropagandaEra[] = [
  {
    id: "ancient",
    era: "213 BCE",
    name: "Imperial Book Burning",
    description: "Qin Shi Huang ordered the burning of books and burial of scholars to consolidate ideological control. Roman damnatio memoriae erased individuals from historical record. Knowledge destruction as statecraft.",
    epistemicActIds: ["coverup", "propaganda"],
    examples: ["Qin Shi Huang", "Roman damnatio memoriae"],
    harmLevel: "extreme",
  },
  {
    id: "religious",
    era: "1559\u20131966",
    name: "Index Librorum Prohibitorum",
    description: "The Catholic Church maintained a list of forbidden books for over 400 years. Institutional gatekeeping of what could be known; enforced through social and legal mechanisms.",
    epistemicActIds: ["coverup", "omission"],
    examples: ["Catholic Index", "Galileo's Dialogue"],
    harmLevel: "high",
  },
  {
    id: "ww1",
    era: "1917",
    name: "The Creel Committee",
    description: "The first modern propaganda apparatus. The U.S. Committee on Public Information systematized techniques of mass persuasion; posters, films, Four Minute Men speakers. Invented the playbook still in use.",
    epistemicActIds: ["propaganda", "spin"],
    examples: ["CPI / Creel Committee", "Four Minute Men"],
    harmLevel: "high",
  },
  {
    id: "ww2",
    era: "1933\u20131945",
    name: "Total Propaganda States",
    description: "Goebbels perfected the big lie technique; repeat a falsehood until it becomes background truth. Soviet active measures operated in parallel. Both systems demonstrated that propaganda scales with state power.",
    epistemicActIds: ["propaganda", "lies", "altfacts"],
    examples: ["Goebbels", "Soviet active measures", "Nazi book burnings"],
    harmLevel: "extreme",
  },
  {
    id: "coldwar",
    era: "1950\u20131990",
    name: "Conspiracies That Became Fact",
    description: "COINTELPRO. MK-Ultra. Gulf of Tonkin. Operation Northwoods. Tuskegee. State programs initially dismissed as conspiracy theories; later confirmed. The boy who cried wolf problem: wholesale dismissal of suspicion is itself an epistemic distortion.",
    epistemicActIds: ["conspiracy", "coverup", "whistle"],
    examples: ["COINTELPRO", "MK-Ultra", "Tuskegee", "Gulf of Tonkin"],
    harmLevel: "extreme",
  },
  {
    id: "corporate",
    era: "1960\u2013present",
    name: "Manufactured Doubt",
    description: "The tobacco industry pioneered doubt manufacturing: fund contradictory research; emphasize uncertainty; delay regulation. The playbook was later adopted by fossil fuel, pharmaceutical, and food industries.",
    epistemicActIds: ["halftruth", "spin", "coverup"],
    examples: ["Tobacco doubt", "Fossil fuel denial", "Merchants of Doubt"],
    harmLevel: "extreme",
  },
  {
    id: "digital",
    era: "2016\u2013present",
    name: "Computational Propaganda",
    description: "Micro-targeting meets social media amplification. Cambridge Analytica demonstrated that psychological profiles + algorithmic delivery = precision manipulation at population scale.",
    epistemicActIds: ["propaganda", "motivreasoning", "altfacts"],
    examples: ["Cambridge Analytica", "Russian IRA", "Deepfakes"],
    harmLevel: "extreme",
  },
  {
    id: "ai",
    era: "2022\u2013present",
    name: "Epistemic Scarcity",
    description: "LLMs inherit and amplify human biases while introducing hallucination as a new vector. Synthetic media collapses audiovisual evidence. The marginal cost of producing convincing falsehood approaches zero.",
    epistemicActIds: ["bullshit", "confabulation"],
    examples: ["LLM hallucination", "Deepfake video", "AI-generated disinfo"],
    harmLevel: "high",
  },
];
