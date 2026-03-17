import type { FailureMode, LifecycleStage } from './types';

export const FAILURE_MODES: FailureMode[] = [
  {
    id: "signal-dilution",
    name: "Signal Dilution",
    description: "As platforms scale, the average quality of contributions declines because low-effort posts are far cheaper to produce than high-quality ones, causing the proportion of valuable content to shrink even as absolute volume grows.",
    mechanism: "Open participation lowers the barrier to contribution. The distribution of contribution quality is highly skewed; a small fraction of users produce most of the high-quality content. As the user base grows, the fraction of users capable of or motivated to produce high-quality content falls, and the total signal-to-noise ratio deteriorates. No fixed moderation threshold can compensate because the volume of noise grows faster than the moderation capacity.",
    examples: [
      "Usenet post-1993 Eternal September: wave of AOL users overwhelmed established community norms",
      "Twitter trending topics dominated by bots, coordinated inauthentic behavior, and low-effort reaction content",
      "YouTube comment sections on popular videos; effectively unreadable without filtering tools",
      "Reddit default subreddits vs. curated expert communities like r/AskHistorians",
    ],
    relatedTerms: ["signal-dilution", "signal-to-noise-ratio", "moderation-scaling-problem"],
  },
  {
    id: "incentive-distortion",
    name: "Incentive Distortion",
    description: "The metrics platforms use to measure success (engagement, time-on-site, shares, clicks) are systematically misaligned with epistemic quality, causing platform design to optimize for emotional activation rather than truth.",
    mechanism: "Advertising-funded platforms measure success through engagement metrics that serve as proxies for advertiser attention capture. Emotional content; particularly outrage, fear, and desire; generates more engagement than calm, nuanced content. Algorithmic amplification systems therefore systematically promote emotionally activating content regardless of its accuracy. This is not a bug or a failure of intent; it is the predictable output of optimizing the wrong objective function.",
    examples: [
      "Facebook's News Feed algorithm amplifying politically divisive content through 2016–2019",
      "YouTube's recommendation engine routing users toward progressively more extreme content",
      "Twitter's engagement-ranked replies surfacing inflammatory responses over substantive ones",
      "TikTok's 'For You' page maximizing watch time through emotionally compelling short-form video",
    ],
    relatedTerms: ["incentive-distortion", "attention-economy", "revealed-vs-stated-preferences"],
  },
  {
    id: "moderation-scaling",
    name: "Moderation Scaling",
    description: "Effective human moderation requires contextual judgment that cannot be fully automated; but the cost of human review grows linearly while the volume of content requiring review grows much faster, creating an unbridgeable gap at scale.",
    mechanism: "Community norms in small groups are maintained through mutual familiarity, shared values, and lightweight social enforcement. These mechanisms break down when communities exceed Dunbar's number (~150 people). Formal moderation rules become necessary but are always incomplete specifications of community norms. Automated moderation can handle clear-cut violations at scale but misses context-dependent cases. The result is either under-moderation (harmful content proliferates) or over-moderation (legitimate content is removed), with both pathologies increasing as scale grows.",
    examples: [
      "Facebook employing tens of thousands of content moderators yet still unable to prevent mass-casualty incitement events",
      "Wikipedia's complex rule ecosystem requiring years of experience to navigate; creating an increasingly hostile environment for new editors",
      "Discord server owners unable to moderate growing communities without burning out volunteer moderators",
      "Twitter's trust and safety team systematically understaffed relative to reported violations",
    ],
    relatedTerms: ["moderation-scaling-problem", "signal-dilution", "network-effects"],
  },
  {
    id: "knowledge-fragmentation",
    name: "Knowledge Fragmentation",
    description: "Valuable discourse is scattered across incompatible platforms, ephemeral formats, and inaccessible archives, making it impossible to aggregate, synthesize, or build upon.",
    mechanism: "Each platform creates a walled epistemic garden: content is stored in proprietary formats, not indexed externally, and inaccessible without an account. Conversations that generate genuine insight disappear into scroll history (Discord), are deleted by moderators (Reddit), or are locked behind paywalls (Slack). The cumulative result is that intellectual progress achieved through online discourse largely cannot be accumulated; each new conversation starts from scratch without access to prior resolution of the same questions.",
    examples: [
      "Discord servers where expert knowledge shared in real-time is unrecoverable after 30 days of scroll",
      "Twitter threads containing original research scattered across unlinked tweets with no durable URL",
      "Slack workspaces where institutional knowledge vanishes when free tier archives expire",
      "Forum discussions on platforms that shut down (Google+, MySpace, Geocities) destroying years of accumulated community knowledge",
    ],
    relatedTerms: ["knowledge-fragmentation", "signal-dilution", "epistemic-accountability"],
  },
  {
    id: "outrage-amplification",
    name: "Outrage Amplification",
    description: "Algorithmic amplification systems disproportionately boost emotionally activating negative content because outrage generates more engagement than positive or neutral content, creating a ratchet that progressively poisons discourse.",
    mechanism: "Negative emotions; particularly moral outrage; are more reliably engagement-generating than positive ones across most demographic groups. A/B testing and reinforcement learning systems discover this empirically and optimize for it. Content that triggers outrage is shown to more users, who engage with it, which signals further amplification. This creates a feedback loop that is independent of any individual actor's intent: the system learns to serve outrage because outrage generates the signals it is optimizing for. The cumulative effect is that the median piece of content a user sees is progressively more outrage-inducing than the median piece of content their connections actually produce.",
    examples: [
      "Facebook's internal research showing that 64% of extremist group joins were algorithmically facilitated",
      "YouTube's watchtime optimization routing users from mainstream political content to progressively extreme channels",
      "Twitter's engagement-ranked replies systematically surfacing the most inflammatory response to any given tweet",
      "News media adapting their content strategy to match social media virality signals; increasing conflict framing",
    ],
    relatedTerms: ["incentive-distortion", "attention-economy", "tribal-identity", "group-polarization"],
  },
  {
    id: "echo-chamber-formation",
    name: "Echo Chamber Formation",
    description: "The combination of algorithmic personalization, voluntary self-selection, and social network homophily produces information environments that systematically under-expose users to views that challenge their existing beliefs.",
    mechanism: "Echo chambers form through three reinforcing processes: algorithmic filtering (recommendation systems learn that users engage more with content that confirms existing beliefs); social selection (people preferentially follow and interact with those who share their views); and motivated reasoning (even when cross-cutting content is encountered, it is processed to confirm rather than update existing beliefs). These three mechanisms operate at different levels (platform, social, and cognitive) and interact to produce robust epistemic insularity that persists even when users nominally have access to diverse viewpoints.",
    examples: [
      "Facebook political newsfeeds showing users primarily content that aligns with their inferred political orientation",
      "YouTube rabbit holes where users exploring any political topic are gradually routed to ideologically extreme content",
      "Twitter communities where quote-tweet and reply networks form almost entirely within ideological clusters",
      "Reddit subreddits that ban contrary viewpoints and achieve near-total ideological homogeneity",
    ],
    relatedTerms: ["echo-chamber", "confirmation-bias", "group-polarization", "tribal-identity"],
  },
];

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    stage: 1,
    name: "Pioneer",
    characteristics: [
      "Small community of early adopters with high average expertise",
      "Shared norms enforced through mutual familiarity and social pressure",
      "High signal-to-noise ratio; low-quality contributions quickly identified and corrected",
      "Participation requires significant technical or intellectual effort; selecting for motivated contributors",
      "Community identity is strong; norms are transmitted through apprenticeship and example",
      "Content volume is manageable; human moderation is feasible and effective",
    ],
    examples: [
      "Usenet in the early 1980s; academic and technical communities only",
      "Slashdot in 1997–1999 before mainstream adoption",
      "Early Stack Overflow (2008–2010) dominated by experienced developers",
      "arXiv in physics (1991–1995) before expansion to other disciplines",
    ],
  },
  {
    stage: 2,
    name: "Expansion",
    characteristics: [
      "User base grows; attracting a broader range of backgrounds and expertise levels",
      "Formal moderation rules begin to supplement informal norms",
      "Topic diversity increases; community identity begins to fragment into sub-communities",
      "First systematic attempts at reputation and quality signaling mechanisms",
      "Signal-to-noise ratio remains high but shows early signs of decline",
      "Community debates about standards and gatekeeping become more frequent",
    ],
    examples: [
      "Reddit (2005–2008) before the default subreddits drove mass adoption",
      "Wikipedia (2003–2006) as the editor community grew and policy infrastructure developed",
      "Twitter (2008–2010) before the follower graph concentrated around celebrity accounts",
    ],
  },
  {
    stage: 3,
    name: "Mass Adoption",
    characteristics: [
      "Large-scale influx of users with heterogeneous norms, goals, and expertise",
      "Dunbar's-number community cohesion no longer possible at platform scale",
      "Average expertise per post declines; expert contributors become a smaller fraction of total",
      "Moderation becomes reactive rather than proactive; enforcing rules rather than shaping norms",
      "Spam, coordinated inauthentic behavior, and bad-faith participation emerge as significant problems",
      "Platform identity becomes defined by size rather than quality; growth metrics dominate strategy",
    ],
    examples: [
      "Reddit after 2012; influx of mainstream users following mainstream media coverage",
      "Twitter after 2012; celebrity adoption and mainstream political use",
      "Wikipedia after 2006; English Wikipedia reaching millions of articles with declining editor growth",
    ],
  },
  {
    stage: 4,
    name: "Engagement Optimization",
    characteristics: [
      "Algorithmic ranking systems replace chronological or quality-based ordering",
      "Engagement metrics (clicks, shares, comments, time-on-site) become the primary optimization targets",
      "Emotional and conflict-generating content is systematically amplified over calm and accurate content",
      "Content producers learn to game engagement metrics; incentivizing outrage, controversy, and simplification",
      "Advertising revenue creates structural alignment between platform growth and engagement maximization",
      "Epistemic quality degrades as the gap between what engages users and what informs them widens",
    ],
    examples: [
      "Facebook News Feed algorithm rollout (2009–2013) and its subsequent optimization for reaction emoji engagement",
      "YouTube recommendation engine shift toward watchtime maximization (2012); driving content toward extremes",
      "Twitter transitioning from chronological to algorithmic timeline (2016)",
    ],
  },
  {
    stage: 5,
    name: "Collapse / Institutionalization",
    characteristics: [
      "Platform either fragments (users migrate to smaller, higher-quality alternatives) or institutionalizes (heavy governance replaces organic community)",
      "Heavy moderation creates legalistic rule systems that are alienating to new users",
      "Core expert community may retreat to private channels; Discord servers, newsletters, or invitation-only platforms",
      "Institutional capture; by political actors, corporate interests, or ideological factions; reduces epistemic independence",
      "Platform becomes a bureaucratic institution rather than a living epistemic community",
      "Successor communities often recapitulate the same lifecycle at smaller scale",
    ],
    examples: [
      "Usenet after the 1993 Eternal September; gradual abandonment by technical community",
      "Digg after the 2010 redesign; rapid mass exodus to Reddit",
      "Twitter/X after the 2022 ownership change; fragmentation to Mastodon, Bluesky, Threads",
      "Reddit after the 2023 API changes; moderator protests and community fragmentation",
    ],
  },
];
