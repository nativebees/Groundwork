import { formatDate } from '../lib/format';
import type { ViewId } from '../lib/router';
import { summarizeSmartReport } from '../rules/smartReport';
import { DATES, DECIDER } from './company';
import { SMART_REPORT } from './smartReport';

/**
 * The guide's answer set. In this build the dock answers from these reviewed
 * entries only. Free text is matched to the closest entry, and anything else gets
 * an honest "I don't have that" with the questions it can answer.
 *
 * The dock offers the first four entries that list the view it is opened on, so
 * the order of this file is the order of the suggestions.
 */

export type GuideView = ViewId;

export interface GuideContext {
  view: GuideView;
  /** Choices made so far, out of four. */
  made: number;
  /** Ground rules the choices keep. */
  kept: number;
  total: number;
}

export interface GuideEntry {
  id: string;
  question: string;
  keywords: string[];
  views: GuideView[];
  answer: (ctx: GuideContext) => string[];
  sourceIds: string[];
}

const DECIDER_FIRST = DECIDER.name.split(' ')[0];
const REPORT = summarizeSmartReport(SMART_REPORT);

export const GUIDE_ENTRIES: GuideEntry[] = [
  {
    id: 'what-is-groundwork',
    question: 'What is Groundwork for?',
    keywords: ['groundwork', 'purpose', 'tool', 'guide', 'for', 'about', 'does', 'prototype'],
    views: ['home'],
    answer: () => [
      'Groundwork is a working model of a People program manager’s desk. It shows four programs in the order they need attention, and it works one of them from a signal in a Claude Smart Report to a one-page decision record.',
      'After the record come the adoption plan and the measures. The test throughout is whether a new leader could pick the work up without you in the room.',
    ],
    sourceIds: [],
  },
  {
    id: 'priorities',
    question: 'How do you decide what comes first?',
    keywords: ['priorities', 'priority', 'prioritise', 'prioritize', 'order', 'first', 'comes', 'rank', 'ranking', 'sequence', 'portfolio'],
    views: ['home'],
    answer: () => [
      'Three questions, asked of every program every two weeks. Is a date already forcing a decision? Does another program wait on it? Who is affected if it waits?',
      `That puts the triage workflow first, because a decision is due on ${formatDate(DECIDER.date)} and every week adds another copy. It puts the ground rules second, because counsel’s review is the slowest step and every other program leans on the wording.`,
    ],
    sourceIds: [],
  },
  {
    id: 'parked',
    question: 'Why is the role review last?',
    keywords: ['role', 'review', 'last', 'parked', 'waits', 'wait', 'coordinator', 'fourth', 'sensitive', 'bottom'],
    views: ['home'],
    answer: () => [
      'On purpose. It is the program closest to people’s jobs, so it needs evidence gathered for that purpose and it should not be hurried. The usage report is not that evidence.',
      `Putting it last is only fair because it has a date. Hana in Finance knows it opens at ${DATES.planning}, and the people in the role are part of it from the start.`,
    ],
    sourceIds: [],
  },
  {
    id: 'overlap',
    question: 'How do the four programs connect?',
    keywords: ['programs', 'program', 'connect', 'connected', 'overlap', 'overlapping', 'touch', 'depend', 'depends', 'links', 'four'],
    views: ['home', 'program'],
    answer: () => [
      'Each one touches at least one other, and the board says how. The triage decision is the first real use of the ground rules, so what goes wrong there changes their wording. Marcus uses the manager guide for what he says to the two coordinators.',
      'The triage decision also hands the staffing question to the role review and does not answer it. Writing these links down is what stops two programs deciding the same thing twice.',
    ],
    sourceIds: [],
  },
  {
    id: 'role',
    question: 'Which role is this built for?',
    keywords: ['role', 'job', 'posting', 'position', 'workforce', 'transformation', 'manager', 'anthropic', 'hiring', 'recruiter', 'built'],
    views: ['home'],
    answer: () => [
      'Workforce Transformation Program Manager at Anthropic, a senior People program role. The posting asks for someone who owns the priorities of a few company-wide programs, leads cross-team work to a documented decision, builds principles that outlast a change of leadership and helps teams take up new ways of working.',
      'Groundwork shows four programs held at once and follows one of them from the signal to the measures. It is an independent concept by Sean Gillespie. It is not an Anthropic product, and it does not describe how Anthropic works.',
    ],
    sourceIds: ['src-role'],
  },
  {
    id: 'what-is-smart-report',
    question: 'What is a Smart Report?',
    keywords: ['smart', 'report', 'reports', 'analytics', 'feature', 'dashboard', 'workstream', 'workstreams', 'sessions'],
    views: ['home', 'program', 'signal'],
    answer: () => [
      'Smart reports are an analytics feature on Claude Enterprise plans. An owner or admin creates one for a team or department and a range of up to 28 days. Claude reads a sample of transcripts in that scope and reports on the work getting done, what it costs at list price and where sessions hit friction.',
      'The report in this demo is synthetic. Its section names and units follow the help article. The numbers, the session summaries and the layout are Groundwork’s own.',
    ],
    sourceIds: ['src-smart-reports-doc', 'src-smart-report'],
  },
  {
    id: 'report-limits',
    question: 'Why can’t the report settle the roles question?',
    keywords: [
      'roles',
      'role',
      'headcount',
      'staffing',
      'hire',
      'hiring',
      'cut',
      'jobs',
      'employment',
      'evaluate',
      'performance',
      'individual',
      'settle',
      'cant',
      'cannot',
    ],
    views: ['signal', 'frame'],
    answer: () => [
      'The help article says Smart reports are not designed for evaluating individual performance or making employment decisions. The report also counts sessions. It says nothing about workload, service quality or what the two roles would do.',
      'So the roles question gets its own route: February planning, with evidence gathered for that purpose. Hana gets a date, which is what lets her wait.',
    ],
    sourceIds: ['src-smart-reports-doc'],
  },
  {
    id: 'automating',
    question: 'What does “Automating their own work” mean?',
    keywords: ['automating', 'automate', 'automation', 'automated', 'own', 'work', 'saved', 'workflow', 'section', 'mean'],
    views: ['signal'],
    answer: () => [
      'It is one of the section names in the Smart reports help article. In this demo it lists workstreams where people start from a saved workflow and no longer type the task out each time.',
      'The section name is real. What it contains here was invented for the scenario, so read the layout as an illustration.',
    ],
    sourceIds: ['src-smart-reports-doc', 'src-smart-report'],
  },
  {
    id: 'framing',
    question: 'What makes a good framing?',
    keywords: ['framing', 'frame', 'question', 'problem', 'define', 'statement', 'good', 'ambiguous', 'ambiguity'],
    views: ['frame'],
    answer: () => [
      'Three tests. One named person can decide it. It covers every ask on the table, so no team is left to solve its part alone. And the people affected are inside the question.',
      'A framing that opens with a rollout skips the decision. A framing about the two open roles makes an employment decision from a usage report.',
    ],
    sourceIds: [],
  },
  {
    id: 'not-decider',
    question: 'Why isn’t the program manager deciding?',
    keywords: ['decide', 'decides', 'decider', 'deciding', 'decision', 'maker', 'authority', 'who', 'imani', 'final', 'recommend'],
    views: ['program', 'frame', 'align'],
    answer: () => [
      'The decision crosses three teams and changes people’s work, and none of those teams reports to you. Your job is to make it easy to decide well: one question, the options, what each leader needs and a recommendation.',
      `${DECIDER_FIRST} decides on ${formatDate(DECIDER.date)}. The record says so in writing, which is part of what lets the decision hold when a leader changes.`,
    ],
    sourceIds: [],
  },
  {
    id: 'resist-process',
    question: 'How do you bring along a leader who resists process?',
    keywords: ['resist', 'resists', 'process', 'marcus', 'support', 'pushback', 'bureaucracy', 'forms', 'leader', 'bring', 'along'],
    views: ['align'],
    answer: () => [
      'Give Marcus less paper and more say. The record is one page, his team keeps the triage rules and approves changes, and nothing new lands on his managers.',
      'What he resists is process that takes judgement away from his team. This option keeps the judgement there, in writing.',
    ],
    sourceIds: ['src-leaders'],
  },
  {
    id: 'wants-process',
    question: 'And a leader who wants a lot of process?',
    keywords: ['wants', 'lot', 'much', 'process', 'hana', 'finance', 'reporting', 'model', 'plan', 'planning', 'checkpoint'],
    views: ['align'],
    answer: () => [
      'Give Hana a date and a method. The staffing question goes to February planning with evidence collected for it, and she gets two dated checks before then.',
      'She asks for process because she has nothing to plan against. A dated commitment does that job with far less of it.',
    ],
    sourceIds: ['src-leaders'],
  },
  {
    id: 'technical',
    question: 'What does the technical team need from you?',
    keywords: [
      'technical',
      'engineering',
      'tools',
      'dev',
      'build',
      'requirements',
      'done',
      'definition',
      'host',
      'internal',
      'team',
      'need',
    ],
    views: ['align'],
    answer: () => [
      'A definition of done in plain words, a named approver and a list of what each team needs. Dev can host the workflow. He cannot guess what good triage means in Support, Sales and IT.',
      'You don’t need to know how it is built. You need to ask what he has to know before he starts, and get those answers written down.',
    ],
    sourceIds: ['src-leaders'],
  },
  {
    id: 'hard-message',
    question: 'How do you tell Finance the roles question waits?',
    keywords: ['tell', 'hard', 'message', 'no', 'wait', 'waits', 'finance', 'hana', 'credibility', 'pushback', 'difficult'],
    views: ['record'],
    answer: () => [
      'Say it plainly and give the route in the same breath. The report will not be used to decide the two roles. That question goes to February planning, and here is what will be gathered for it.',
      'A clear no with a date and a method keeps your credibility. A vague “later” spends it.',
    ],
    sourceIds: [],
  },
  {
    id: 'record-why',
    question: 'Why write a decision record at all?',
    keywords: ['record', 'write', 'written', 'document', 'documented', 'why', 'page', 'handover', 'outlast', 'stick', 'holds'],
    views: ['program', 'record'],
    answer: () => [
      'A decision made in a meeting lasts as long as the people in the room remember it the same way. A record survives a reorganisation, a new leader and a quarter of other priorities.',
      'This one also says what would reopen the decision. That stops it being argued again each time someone new arrives, and it stops it outliving its reasons.',
    ],
    sourceIds: [],
  },
  {
    id: 'measure',
    question: 'How would you know the decision held?',
    keywords: [
      'measure',
      'measured',
      'measures',
      'know',
      'held',
      'hold',
      'worked',
      'success',
      'check',
      'checks',
      'outcome',
      'result',
      'evidence',
      'days',
    ],
    views: ['record', 'measures'],
    answer: (ctx) => [
      'The record names three checks, and the measures view turns them into five things to read. At day 30, all three teams run the shared version and the copies are gone. At day 90, a change to the rules has gone through the named approver, and Marcus has asked the two coordinators what changed for them.',
      ctx.made === ctx.total
        ? `Your record keeps ${ctx.kept} of ${ctx.total} ground rules. None of the checks has been measured. Groundwork is a scripted demo, and it claims no outcome.`
        : 'None of this has been measured. Groundwork is a scripted demo, and it claims no outcome.',
    ],
    sourceIds: [],
  },
  {
    id: 'who-hears',
    question: 'Why do the two coordinators hear first?',
    keywords: [
      'coordinators',
      'coordinator',
      'hear',
      'hears',
      'first',
      'told',
      'builders',
      'announce',
      'announcement',
      'comms',
      'audience',
    ],
    views: ['adoption'],
    answer: () => [
      'They are the people the decision changes most, and they built the thing being decided. If they learn its future from a company note, the note is all they will remember.',
      'So Marcus tells them in person, a day before the team. They hear the credit, what changes and what stays, and that the two open roles are a separate question with evidence of its own.',
    ],
    sourceIds: [],
  },
  {
    id: 'usage-tracked',
    question: 'What do you say when someone asks if they are being watched?',
    keywords: [
      'watched',
      'watching',
      'tracked',
      'tracking',
      'monitor',
      'monitored',
      'monitoring',
      'surveillance',
      'privacy',
      'attribution',
      'named',
    ],
    views: ['adoption'],
    answer: () => [
      'The truth, in one breath. The report was run for the whole department with attribution off, so every session shows as “User”. Nobody can see who did what, and nobody is asking to.',
      'Then say what the report is for. It describes how work is changing. It is not designed for evaluating individuals, and at Larkfield it is never used to judge a person or decide a job.',
    ],
    sourceIds: ['src-smart-reports-doc'],
  },
  {
    id: 'first-week',
    question: 'What does a team do in its first week?',
    keywords: ['first', 'week', 'onboarding', 'start', 'starting', 'team', 'retire', 'copy', 'beside', 'adopt'],
    views: ['adoption'],
    answer: () => [
      'Four things, in five days. Name one person who owns the team’s routing rules. Send Dev those rules in plain words. Run the shared version beside the current way of sorting for two days. Then retire the copy.',
      'The last step matters most. A copy that stays around drifts, and then nobody can fix it. The team also tells People Programs what the shared version was missing.',
    ],
    sourceIds: [],
  },
  {
    id: 'no-numbers',
    question: 'Why do the messages leave out the numbers?',
    keywords: ['messages', 'message', 'numbers', 'number', 'figures', 'leave', 'left', 'out', 'draft', 'drafts', 'chart'],
    views: ['adoption'],
    answer: () => [
      'A figure in an announcement is what people remember, and they read it as a verdict on them. The two people who built the workflow would hear a session count and wonder what it says about their jobs.',
      'The messages also make no claim about time saved, because nobody measured it. They say what changes, what stays and what is asked.',
    ],
    sourceIds: [],
  },
  {
    id: 'no-hours',
    question: 'Why is there no figure for time saved?',
    keywords: ['time', 'saved', 'save', 'hours', 'savings', 'saving', 'productivity', 'roi', 'efficiency', 'figure', 'many'],
    views: ['measures'],
    answer: () => [
      'Nobody measured the hours before the workflow existed, so any figure now would be invented. Finance asked for one and got that answer, with something real to read in its place.',
      'The report can count sessions done in one pass. That describes the work, and it can be checked. A claim about hours would be the first number anyone repeated and the least true.',
    ],
    sourceIds: [],
  },
  {
    id: 'guardrail',
    question: 'What is the guardrail for?',
    keywords: ['guardrail', 'guard', 'pass', 'quality', 'worse', 'fall', 'falls', 'regress', 'regression', 'harm'],
    views: ['measures'],
    answer: () => [
      `It watches for harm. In November, ${REPORT.onePassWith}% of triage sessions that started from the saved workflow were done in one pass. If that share falls after the move, the shared version lost something Support’s version had.`,
      'It has no target on purpose. A guardrail is something to keep steady. A fall sends you back to Marcus’s team with a question, and it settles nothing alone.',
    ],
    sourceIds: ['src-smart-report'],
  },
  {
    id: 'per-person',
    question: 'Why not count sessions per person?',
    keywords: ['per', 'person', 'individual', 'individuals', 'leaderboard', 'count', 'counting', 'uses', 'most', 'each'],
    views: ['measures'],
    answer: () => [
      'It would turn a report about work into a ranking of people. The help article says Smart reports are not designed for evaluating individual performance, and attribution stays off here.',
      'A manager who wants to know how the workflow is going learns more by asking the team what changed than from a count.',
    ],
    sourceIds: ['src-smart-reports-doc'],
  },
  {
    id: 'is-this-claude',
    question: 'Is this Claude answering?',
    keywords: ['claude', 'ai', 'model', 'real', 'live', 'chatbot', 'bot', 'who', 'pip', 'you', 'llm', 'answering'],
    views: ['frame', 'record', 'adoption', 'measures'],
    answer: () => [
      'No. These answers come from a fixed set written and reviewed for this demo. When a question has no reviewed answer, I say so.',
      'A live version would send your question to a server route that calls Claude with the sources shown here. That route is not built, and nothing you type leaves this browser.',
    ],
    sourceIds: [],
  },
  {
    id: 'synthetic',
    question: 'What here is real?',
    keywords: ['real', 'synthetic', 'fake', 'data', 'simulated', 'demo', 'true', 'made', 'invented', 'actual', 'larkfield'],
    views: ['home', 'program', 'signal', 'adoption', 'measures'],
    answer: () => [
      'Smart reports are a real Claude Enterprise feature, and the role posting is real. Larkfield, its people, its four programs, the report and every number are invented.',
      'The guidance is scripted, and the same choices always give the same record. The adoption messages are drafts nobody has received, and nothing after go-live has been measured.',
    ],
    sourceIds: ['src-smart-reports-doc', 'src-role'],
  },
];

export const GUIDE_ENTRY_BY_ID: Record<string, GuideEntry> = Object.fromEntries(GUIDE_ENTRIES.map((e) => [e.id, e]));
