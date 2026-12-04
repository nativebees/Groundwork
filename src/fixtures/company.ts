import type { Ask, GroundRule, Leader } from '../types';

/**
 * The scenario. Larkfield does not exist. Every name, quote, date and number in
 * this file was invented for the demo, and none of it describes a real company.
 */

export const COMPANY = {
  name: 'Larkfield',
  kind: 'a software company of about 1,900 people',
  synthetic: true as const,
};

/** The visitor plays this role. */
export const YOU = {
  role: 'People program manager',
  team: 'People Programs',
};

/** The person who decides. The program manager recommends. */
export const DECIDER = {
  name: 'Imani Brooks',
  role: 'Chief People Officer',
  meeting: 'People leadership review',
  date: '2026-12-11',
};

/** Who created and shared the report. */
export const REPORT_OWNER = {
  name: 'Ruth Adeyemi',
  role: 'People Analytics lead',
};

export const LEADERS: Leader[] = [
  {
    id: 'support',
    name: 'Marcus Bell',
    role: 'VP Customer Support',
    style: 'Resists process',
    ask: 'It works. Leave it with my team.',
    needs: 'His team keeps the say on what good triage is. One page, and no new forms.',
  },
  {
    id: 'finance',
    name: 'Hana Sato',
    role: 'Finance business partner',
    style: 'Wants a lot of process',
    ask: 'What does this do to Support’s two open coordinator roles?',
    needs: 'A date and a method for the staffing question, so nobody answers it from a usage report.',
  },
  {
    id: 'tools',
    name: 'Dev Malhotra',
    role: 'Head of Internal Tools',
    style: 'Technical, wants requirements',
    ask: 'I can host it properly. Tell me what done means.',
    needs: 'A definition of done, a named approver for changes and a plain list of what each team needs.',
  },
];

export const LEADER_BY_ID = Object.fromEntries(LEADERS.map((l) => [l.id, l])) as Record<Leader['id'], Leader>;

/** Three requests that reached the program manager in the same week. */
export const ASKS: Ask[] = [
  {
    id: 'ask-sales',
    from: 'Sales Operations',
    team: 'Sales',
    text: 'Wants the Support triage workflow for sorting inbound leads.',
  },
  {
    id: 'ask-it',
    from: 'IT Helpdesk',
    team: 'IT',
    text: 'Has already copied the workflow and changed its urgency rules.',
  },
  {
    id: 'ask-finance',
    from: 'Finance',
    team: 'Finance',
    text: 'Asks whether Support still needs its two open coordinator roles.',
  },
];

export const DATES = {
  /** The day the scenario is set on. */
  today: '2026-12-04',
  /** The shared workflow is live for all three teams. */
  sharedLive: '2027-01-08',
  /** Where the staffing question goes. */
  planning: 'February planning',
};

/**
 * The framework. Four rules, one per step. They are what makes a decision hold
 * after the people who made it have moved on.
 */
export const GROUND_RULES: GroundRule[] = [
  {
    id: 'rule-evidence',
    number: 1,
    stepId: 'signal',
    decisionId: 'report-use',
    title: 'Reports describe work, never people',
    statement: 'A usage report shows how work is changing. It is never used to judge a person or to decide anyone’s job.',
  },
  {
    id: 'rule-question',
    number: 2,
    stepId: 'frame',
    decisionId: 'framing',
    title: 'One question, one decider',
    statement: 'A shared problem becomes one question that one named person can decide.',
  },
  {
    id: 'rule-owners',
    number: 3,
    stepId: 'align',
    decisionId: 'option',
    title: 'Every part has a named owner',
    statement: 'Every part of the answer has one named owner, including the parts nobody asked for.',
  },
  {
    id: 'rule-people',
    number: 4,
    stepId: 'record',
    decisionId: 'comms',
    title: 'The people affected hear it first',
    statement: 'The people a decision affects hear it first, from their own manager, with what changes and what stays.',
  },
];

export const RULE_BY_ID: Record<string, GroundRule> = Object.fromEntries(GROUND_RULES.map((r) => [r.id, r]));
