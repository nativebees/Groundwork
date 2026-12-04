/**
 * Groundwork's own schemas. None of these is an Anthropic API shape.
 * Everything a view shows is derived from these types by pure functions in src/rules.
 */

export type ISODate = string;
export type ISODateTime = string;

export const STATE_VERSION = 1;

/* ------------------------------------------------------------------ */
/* The four steps and the ground rule each one applies                 */
/* ------------------------------------------------------------------ */

export type StepId = 'signal' | 'frame' | 'align' | 'record';

/** One decision per step. The id names what is being decided. */
export type DecisionId = 'report-use' | 'framing' | 'option' | 'comms';

export interface GroundRule {
  id: string;
  /** 1 to 4. The rules are applied in this order. */
  number: number;
  stepId: StepId;
  decisionId: DecisionId;
  /** Short form, used in lists and tags. */
  title: string;
  /** Full sentence, used in the record. */
  statement: string;
}

/* ------------------------------------------------------------------ */
/* Sources                                                             */
/* ------------------------------------------------------------------ */

export type SourceKind = 'official' | 'synthetic-report' | 'synthetic-context';

export interface SourceReference {
  id: string;
  kind: SourceKind;
  title: string;
  publisher: string;
  url?: string;
  /** Original summary written for this prototype. Never a quotation. */
  summary: string;
  /** null means no review date is recorded, so the source must not be presented as authoritative. */
  checkedOn: ISODate | null;
  review: 'reviewed' | 'review-required';
  reviewNote?: string;
}

/* ------------------------------------------------------------------ */
/* The synthetic Smart Report                                          */
/* ------------------------------------------------------------------ */

export interface SmartReportWorkstream {
  id: string;
  label: string;
  sessions: number;
  /** Spend at list price, in US dollars. */
  spendUsd: number;
}

export interface SmartReportCount {
  id: string;
  label: string;
  sessions: number;
  note?: string;
}

/** A workstream where people have turned a repeated task into a saved workflow. */
export interface SmartReportAutomation {
  workstreamId: string;
  description: string;
  /** Sessions in the workstream that started from the saved workflow. */
  reusedSessions: number;
}

export interface SmartReportSession {
  id: string;
  /** Attribution is off, so no person is named. */
  summary: string;
  product: string;
  date: ISODate;
  outputType: string;
  costUsd: number;
}

export interface SmartReportRecommendation {
  id: string;
  title: string;
  basis: string;
  workstreamId?: string;
}

export interface SmartReport {
  id: string;
  synthetic: true;
  title: string;
  scope: { kind: 'department'; name: string };
  products: string[];
  period: { start: ISODate; end: ISODate; days: number };
  generatedOn: ISODate;
  sharedBy: { name: string; role: string };
  /** When off, drilldowns show "User" in place of a name. */
  attribution: 'off' | 'on';
  workstreams: SmartReportWorkstream[];
  automations: SmartReportAutomation[];
  painPoints: SmartReportCount[];
  recommendations: SmartReportRecommendation[];
  /** Drilldown for the workstream the scenario follows. */
  focus: {
    workstreamId: string;
    outcomes: SmartReportCount[];
    /** Sessions done in one pass, split by whether they started from the saved workflow. */
    onePass: { withWorkflow: number; withoutWorkflow: number };
    painPoints: SmartReportCount[];
    sessions: SmartReportSession[];
  };
}

/* ------------------------------------------------------------------ */
/* The scenario                                                        */
/* ------------------------------------------------------------------ */

export type LeaderId = 'support' | 'finance' | 'tools';

export interface Leader {
  id: LeaderId;
  name: string;
  role: string;
  /** How they like to work, in a few words. */
  style: string;
  /** What they said this week. */
  ask: string;
  /** What they need before they will agree. */
  needs: string;
}

/** A request that reached the program manager this week. */
export interface Ask {
  id: string;
  from: string;
  team: string;
  text: string;
}

export type Verdict = 'keeps' | 'gap' | 'out-of-bounds';

export interface ChoiceOption {
  id: string;
  label: string;
  /** Extra detail under the label, where the option needs it. */
  detail?: string;
  verdict: Verdict;
  /** Why this choice keeps or breaks the ground rule. Shown once it is chosen. */
  feedback: string;
}

export interface Decision {
  id: DecisionId;
  stepId: StepId;
  ruleId: string;
  prompt: string;
  options: ChoiceOption[];
}

export interface OwnerRow {
  part: string;
  owner: string;
  /** False when nobody owns this part under the option. */
  owned: boolean;
}

export interface Tradeoff {
  id: 'speed' | 'resilience' | 'teams' | 'builders';
  label: string;
}

/** The ownership options compared in step 3. Keyed by the option id in the decision. */
export interface OwnershipOption {
  id: string;
  owners: OwnerRow[];
  tradeoffs: Record<Tradeoff['id'], string>;
  reactions: Record<LeaderId, { signs: boolean; says: string }>;
}

/* ------------------------------------------------------------------ */
/* Visitor state                                                       */
/* ------------------------------------------------------------------ */

export interface LocalEvent {
  id: string;
  type: 'workstream-opened' | 'choice-made';
  at: ISODateTime;
  detail: string;
}

export interface AppState {
  version: typeof STATE_VERSION;
  /** The workstream opened in the report, if any. */
  openedWorkstream: string | null;
  choices: Record<DecisionId, string | null>;
  events: LocalEvent[];
  counter: number;
}

/* ------------------------------------------------------------------ */
/* The decision record                                                 */
/* ------------------------------------------------------------------ */

export type RuleStatus = 'kept' | 'broken' | 'open';

export interface RuleCheck {
  rule: GroundRule;
  status: RuleStatus;
  /** What the visitor chose, or null while the step is open. */
  chosen: string | null;
  /** Why the rule is kept or broken. */
  note: string;
}

export interface RecordSection<T> {
  /** null while the step behind it is open. */
  value: T | null;
  /** Set when the choice behind the section breaks its ground rule. */
  gap: string | null;
}

export interface DecisionRecord {
  title: string;
  company: string;
  preparedFor: { name: string; role: string };
  preparedBy: string;
  /** The meeting where the recommendation is decided. */
  decisionDate: ISODate;
  status: 'ready' | 'draft';
  evidence: {
    shows: string;
    cannotShow: string;
    use: RecordSection<string>;
  };
  question: RecordSection<string>;
  recommendation: RecordSection<{ label: string; summary: string }>;
  owners: OwnerRow[];
  notDecidedHere: string[];
  hearing: RecordSection<string>;
  revisit: string[];
  checks: Array<{ when: string; check: string }>;
  openQuestions: string[];
  rules: RuleCheck[];
  kept: number;
  total: number;
}
