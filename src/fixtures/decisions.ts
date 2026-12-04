import type { Decision, DecisionId, OwnershipOption, Tradeoff } from '../types';

/**
 * The four choices, one per step. Each is scripted: the options, the verdicts and
 * the feedback are fixed text reviewed for this scenario. Nothing is generated.
 *
 * A verdict says whether the choice keeps the step's ground rule:
 *   keeps          the rule holds
 *   gap            workable, and it leaves something unowned or unsaid
 *   out-of-bounds  it uses the report for something the report is not for
 */
export const DECISIONS: Decision[] = [
  {
    id: 'report-use',
    stepId: 'signal',
    ruleId: 'rule-evidence',
    prompt:
      'Hana in Finance has seen the same report. She asks what it means for Support’s two open coordinator roles. What do you do with it?',
    options: [
      {
        id: 'forward',
        label: 'Send her the report. The numbers speak for themselves.',
        verdict: 'gap',
        feedback:
          'A report sent without a frame answers whatever question its reader brought. Hana’s question is about roles, and Smart reports are not designed for employment decisions.',
      },
      {
        id: 'by-person',
        label: 'Ask Ruth for the report with names, to see who built the workflow.',
        verdict: 'out-of-bounds',
        feedback:
          'A report can be shared with names. It is still not designed for evaluating individuals, and you don’t need it. Marcus knows who built the workflow.',
      },
      {
        id: 'conversation',
        label: 'Use it to ask Support how the work changed. Give the roles question its own route.',
        verdict: 'keeps',
        feedback:
          'The report shows that the work changed. The people doing it can say how. The staffing question goes to planning, with evidence of its own.',
      },
    ],
  },
  {
    id: 'framing',
    stepId: 'frame',
    ruleId: 'rule-question',
    prompt: 'Which question do you take to Imani?',
    options: [
      {
        id: 'cut-roles',
        label: 'Should Support still fill its two open coordinator roles?',
        verdict: 'out-of-bounds',
        feedback:
          'That is an employment decision resting on a usage report, which the report is not designed for. It also leaves Sales and IT with no answer.',
      },
      {
        id: 'rollout',
        label: 'How do we roll the triage workflow out to Sales and IT by January?',
        verdict: 'gap',
        feedback: 'A plan before the decision. Nobody has agreed who owns the workflow, and the people who built it have not been asked.',
      },
      {
        id: 'ownership',
        label: 'Who owns a workflow three teams now rely on, and what do we tell the people whose work it changes?',
        verdict: 'keeps',
        feedback: 'One person can decide this. It covers all three asks, and it puts the people affected inside the question.',
      },
    ],
  },
  {
    id: 'option',
    stepId: 'align',
    ruleId: 'rule-owners',
    prompt: 'Which option do you recommend to Imani?',
    options: [
      {
        id: 'leave',
        label: 'Leave it with Support',
        detail: 'Support keeps the workflow in its own Project. Other teams copy it.',
        verdict: 'gap',
        feedback: 'Quick, and it holds until one person takes leave. Sales and IT keep copying, and Hana has nothing to plan against.',
      },
      {
        id: 'shared',
        label: 'One home, named owners',
        detail:
          'Internal Tools hosts and maintains one shared workflow. Support owns the triage rules and approves changes. People Programs owns the rollout and what teams are told.',
        verdict: 'keeps',
        feedback:
          'Each part has one owner, and the people who know triage still decide what good triage is. It costs about three working weeks.',
      },
      {
        id: 'centralise',
        label: 'Centralise it',
        detail: 'Internal Tools takes over the workflow and its rules for every team.',
        verdict: 'gap',
        feedback:
          'Consistent, and it moves the judgement away from the people who have it. Marcus will not sign, and Dev’s team would be guessing at the rules.',
      },
    ],
  },
  {
    id: 'comms',
    stepId: 'record',
    ruleId: 'rule-people',
    prompt: 'Two coordinators in Support built the workflow. Who hears the decision first?',
    options: [
      {
        id: 'all-hands',
        label: 'Everyone at once. Announce it at the all-hands, with the usage numbers.',
        verdict: 'gap',
        feedback:
          'The two people who built the workflow learn its future in a room of 1,900, beside a chart about time saved. The chart is what they will remember.',
      },
      {
        id: 'builders-first',
        label: 'The two coordinators, from Marcus: the credit, what changes and what stays. Then the team, then a short company note.',
        verdict: 'keeps',
        feedback: 'The people most affected hear it before anyone else, from someone they trust, and they hear what stays the same.',
      },
      {
        id: 'wiki',
        label: 'Nobody in particular. Update the wiki page and let it travel.',
        verdict: 'gap',
        feedback: 'A decision nobody is told about comes back as a rumour, and the people it affects hear the rumour first.',
      },
    ],
  },
];

export const DECISION_BY_ID = Object.fromEntries(DECISIONS.map((d) => [d.id, d])) as Record<DecisionId, Decision>;

/** The choice in each step that keeps its ground rule. The worked example uses these. */
export const STRONG_CHOICES: Record<DecisionId, string> = {
  'report-use': 'conversation',
  framing: 'ownership',
  option: 'shared',
  comms: 'builders-first',
};

/** What each ownership option is weighed on in step 3. */
export const TRADEOFFS: Tradeoff[] = [
  { id: 'speed', label: 'When it is in place' },
  { id: 'resilience', label: 'If its builder is away' },
  { id: 'teams', label: 'For Sales and IT' },
  { id: 'builders', label: 'For the two people who built it' },
];

export const OWNERSHIP: Record<string, OwnershipOption> = {
  leave: {
    id: 'leave',
    owners: [
      { part: 'The workflow in Support', owner: 'Customer Support, informally', owned: true },
      { part: 'The copies in Sales and IT', owner: 'Nobody', owned: false },
      { part: 'What teams are told', owner: 'Nobody', owned: false },
      { part: 'The staffing question', owner: 'Nobody', owned: false },
    ],
    tradeoffs: {
      speed: 'Today',
      resilience: 'It stops',
      teams: 'Three versions that drift apart',
      builders: 'They keep it, and maintain it on the side',
    },
    reactions: {
      support: { signs: true, says: 'Fine by me.' },
      finance: { signs: false, says: 'I still can’t plan around it.' },
      tools: { signs: false, says: 'So I support three copies, unofficially?' },
    },
  },
  shared: {
    id: 'shared',
    owners: [
      { part: 'Hosting and upkeep', owner: 'Internal Tools (Dev Malhotra)', owned: true },
      { part: 'Triage rules and change approval', owner: 'Customer Support (Marcus Bell)', owned: true },
      { part: 'Rollout and what teams are told', owner: 'People Programs (you)', owned: true },
      { part: 'The staffing question', owner: 'Finance and People, at February planning', owned: true },
    ],
    tradeoffs: {
      speed: 'Live by 8 Jan 2027',
      resilience: 'It carries on',
      teams: 'One version, with each team’s own rules',
      builders: 'They are credited, and they keep the say',
    },
    reactions: {
      support: { signs: true, says: 'My team keeps the rules, and it’s one page. Yes.' },
      finance: { signs: true, says: 'If the roles question has a date, I can wait for it.' },
      tools: { signs: true, says: 'That is a definition of done.' },
    },
  },
  centralise: {
    id: 'centralise',
    owners: [
      { part: 'Hosting, upkeep and rules', owner: 'Internal Tools (Dev Malhotra)', owned: true },
      { part: 'What good triage means', owner: 'Nobody in Support', owned: false },
      { part: 'What teams are told', owner: 'Nobody', owned: false },
      { part: 'The staffing question', owner: 'Nobody', owned: false },
    ],
    tradeoffs: {
      speed: 'Late February',
      resilience: 'It carries on',
      teams: 'One version, one set of rules',
      builders: 'They file requests like everyone else',
    },
    reactions: {
      support: { signs: false, says: 'You’re taking it off the people who built it.' },
      finance: { signs: true, says: 'Clean. I can model that.' },
      tools: { signs: false, says: 'We’d be guessing at your triage rules.' },
    },
  },
};

/** Parts of the record that do not depend on a choice. */
export const RECORD_STATIC = {
  title: 'Who owns the triage workflow',
  notDecidedHere: [
    'Whether Support fills its two open coordinator roles. That goes to February planning, with its own evidence, and the usage report is not part of it.',
    'Whether Sales and IT change their own routing rules. Each team decides that inside the shared workflow.',
  ],
  revisit: [
    'A second team’s copy drifts from the shared version.',
    'The named approver changes role, or nobody has approved a change in 60 days.',
    'Planning proposes a change to the coordinator role. That starts a new decision, with the people in the role.',
  ],
  checks: [
    { when: 'Day 30', check: 'Sales and IT run the shared version. The copies are gone.' },
    { when: 'Day 90', check: 'At least one change to the triage rules went through the named approver.' },
    { when: 'Day 90', check: 'Marcus has asked the two coordinators what changed for them, and passed on their answer.' },
  ],
  openQuestions: [
    'Employment counsel reviews the wording of ground rule 1 before it is published company-wide.',
    'Dev confirms what the shared workflow needs from each team before 8 Jan 2027.',
  ],
};
