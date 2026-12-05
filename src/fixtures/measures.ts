import type { DeclinedMeasure, MeasureDefinition } from '../types';

/**
 * What gets read after the decision, agreed before it. Baselines come from the
 * synthetic Smart Report or from the scenario. Every target is a proposal, and
 * nothing after go-live has been measured. No measure counts a person.
 */

/** The teams the shared workflow is for. */
export const ADOPTING_TEAMS = ['Customer Support', 'Sales Operations', 'IT Helpdesk'];

export const MEASURES: MeasureDefinition[] = [
  {
    id: 'teams-on-shared',
    kind: 'landed',
    label: 'Teams running the shared version',
    why: 'The recommendation is one home for three teams. This says whether it happened.',
    baseline: {
      text: `0 of ${ADOPTING_TEAMS.length}`,
      ratio: { part: 0, whole: ADOPTING_TEAMS.length },
      note: 'IT Helpdesk runs its own copy. Sales Operations is waiting.',
    },
    day30: `${ADOPTING_TEAMS.length} of ${ADOPTING_TEAMS.length}, and the copy in IT Helpdesk is retired`,
    day90: `Still ${ADOPTING_TEAMS.length} of ${ADOPTING_TEAMS.length}`,
    source: 'Internal Tools, from the shared workflow',
    owner: 'Dev Malhotra',
  },
  {
    id: 'pasted',
    kind: 'landed',
    label: 'Triage sessions with the instructions pasted in by hand',
    why: 'Pasting is what people do when a workflow has no shared home. It should fade once there is one.',
    day30: 'Under 10% of sessions',
    day90: 'Under 5% of sessions',
    source: 'The next Smart Report for Customer Support, with attribution off',
    owner: 'Ruth Adeyemi',
  },
  {
    id: 'approved-changes',
    kind: 'landed',
    label: 'Rule changes that went through the named approver',
    why: 'An owner nobody asks is an owner in name only.',
    baseline: { text: 'No approver yet', note: 'Today a rule is changed by whoever has the workflow open.' },
    day30: null,
    day90: 'Every change, and at least one',
    source: 'The change log on the shared workflow',
    owner: 'Marcus Bell',
  },
  {
    id: 'one-pass',
    kind: 'guardrail',
    label: 'Triage sessions done in one pass',
    why: 'A guardrail. If this falls after the move, the shared version lost something Support’s version had.',
    day30: 'No target. Compare with November',
    day90: 'No target. Compare with November',
    source: 'The next Smart Report for Customer Support, with attribution off',
    owner: 'Ruth Adeyemi',
  },
  {
    id: 'heard-first',
    kind: 'people',
    label: 'The people affected heard it first',
    why: 'Ground rule 4. It is checked by asking them.',
    baseline: { text: 'Planned for 14 Dec', note: 'The two coordinators, from Marcus, before the team meeting.' },
    day30: 'Done on 14 Dec, before anyone else was told',
    day90: 'Marcus has asked the two coordinators what changed for them, and passed on their answer',
    source: 'Marcus Bell, in person',
    owner: 'Marcus Bell',
  },
];

export const MEASURE_KIND_LABEL: Record<MeasureDefinition['kind'], string> = {
  landed: 'Did it land',
  guardrail: 'Guardrail',
  people: 'People',
};

/** Measures that were asked for and left off. Each one is declined with a reason and an alternative. */
export const DECLINED_MEASURES: DeclinedMeasure[] = [
  {
    id: 'hours-saved',
    label: 'Hours saved each week',
    askedBy: 'Finance',
    why: 'Nobody measured the hours before the workflow existed, so any figure would be invented.',
    instead: 'The share of sessions done in one pass. The report counts that, and it describes the work.',
  },
  {
    id: 'per-person',
    label: 'Sessions per person',
    askedBy: 'a manager in Sales Operations',
    why: 'It turns a report about work into a ranking of people. The report was not designed for that, and attribution stays off.',
    instead: 'Ask the team what changed. A manager learns more from that than from a count.',
  },
  {
    id: 'per-coordinator',
    label: 'Tickets handled per coordinator',
    askedBy: 'Planning',
    why: 'It would settle the staffing question from a usage report, by the back door.',
    instead: 'The role review gathers its own evidence for February planning.',
  },
];

export const HEALTH_LABEL = {
  rules: 'Ground rules kept',
  owners: 'Parts with a named owner',
  leaders: 'Leaders who would sign',
} as const;
