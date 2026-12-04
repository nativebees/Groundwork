import { formatDate } from '../lib/format';
import type { ViewId } from '../lib/router';
import { DECIDER } from './company';

/**
 * The guide's answer set. In this build the dock answers from these reviewed
 * entries only. Free text is matched to the closest entry, and anything else gets
 * an honest "I don't have that" with the questions it can answer.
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

export const GUIDE_ENTRIES: GuideEntry[] = [
  {
    id: 'what-is-groundwork',
    question: 'What is Groundwork for?',
    keywords: ['groundwork', 'purpose', 'tool', 'guide', 'for', 'about', 'does', 'prototype'],
    views: ['home'],
    answer: () => [
      'Groundwork is a short guide for people program work that crosses teams. It starts from a signal in a Claude Smart Report and ends with a one-page decision record.',
      'The record says what was asked, who decides, who owns each part and what the people affected are told. The test is whether a new leader could pick it up without you in the room.',
    ],
    sourceIds: [],
  },
  {
    id: 'role',
    question: 'Which role is this built for?',
    keywords: ['role', 'job', 'posting', 'position', 'workforce', 'transformation', 'manager', 'anthropic', 'hiring', 'recruiter', 'built'],
    views: ['home'],
    answer: () => [
      'Workforce Transformation Program Manager at Anthropic, a senior People program role. The posting asks for someone who leads cross-team work to a documented decision, builds principles that outlast a change of leadership and thinks early about the people a decision affects.',
      'Groundwork shows one such decision, from signal to record. It is an independent concept by Sean Gillespie. It is not an Anthropic product, and it does not describe how Anthropic works.',
    ],
    sourceIds: ['src-role'],
  },
  {
    id: 'what-is-smart-report',
    question: 'What is a Smart Report?',
    keywords: ['smart', 'report', 'reports', 'analytics', 'feature', 'dashboard', 'workstream', 'workstreams', 'sessions'],
    views: ['home', 'signal'],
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
    views: ['frame', 'align'],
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
    views: ['record'],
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
    views: ['record'],
    answer: (ctx) => [
      'Three checks, all proposed. At day 30, Sales and IT run the shared version and the copies are gone. At day 90, a change to the rules has gone through the named approver, and Marcus has asked the two coordinators what changed for them.',
      ctx.made === ctx.total
        ? `Your record keeps ${ctx.kept} of ${ctx.total} ground rules. None of the checks has been measured. Groundwork is a scripted demo, and it claims no outcome.`
        : 'None of this has been measured. Groundwork is a scripted demo, and it claims no outcome.',
    ],
    sourceIds: [],
  },
  {
    id: 'is-this-claude',
    question: 'Is this Claude answering?',
    keywords: ['claude', 'ai', 'model', 'real', 'live', 'chatbot', 'bot', 'who', 'pip', 'you', 'llm', 'answering'],
    views: ['frame', 'record'],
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
    views: ['home', 'signal'],
    answer: () => [
      'Smart reports are a real Claude Enterprise feature, and the role posting is real. Larkfield, its people, the report and every number are invented.',
      'The guidance is scripted. The same choices always give the same record.',
    ],
    sourceIds: ['src-smart-reports-doc', 'src-role'],
  },
];

export const GUIDE_ENTRY_BY_ID: Record<string, GuideEntry> = Object.fromEntries(GUIDE_ENTRIES.map((e) => [e.id, e]));
