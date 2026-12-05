import type { AgendaItem, OrderingQuestion, Program, ProgramId, StageId } from '../types';
import { DATES, DECIDER } from './company';

/**
 * The portfolio. Four programs the People program manager at Larkfield holds at
 * once. Larkfield does not exist, and every program, name and date in this file
 * was invented. One program is worked in depth. The other three are shown in summary.
 */

/** The six stages every program moves along. The first four are the steps of the guide. */
export const STAGES: Array<{ id: StageId; label: string; part: 'decide' | 'land' }> = [
  { id: 'signal', label: 'Signal', part: 'decide' },
  { id: 'frame', label: 'Frame', part: 'decide' },
  { id: 'align', label: 'Align', part: 'decide' },
  { id: 'record', label: 'Record', part: 'decide' },
  { id: 'adopt', label: 'Adopt', part: 'land' },
  { id: 'measure', label: 'Measure', part: 'land' },
];

/** The day the order was last set. */
export const ORDER_SET_ON = DATES.today;

export const PROGRAMS: Program[] = [
  {
    id: 'triage',
    rank: 1,
    name: 'Triage workflow ownership',
    question: 'Who owns a workflow three teams now rely on, and what do we tell the people whose work it changes?',
    owner: 'People Programs (you)',
    decider: `${DECIDER.name}, ${DECIDER.role}`,
    // Both of these are replaced by the visitor's own run. See rules/portfolio.ts.
    stage: 'signal',
    standing: 'The Smart Report is in. Nothing has been chosen yet.',
    whyHere: 'First, because a decision is due in a week and every week adds another copy of the workflow.',
    next: { date: DECIDER.date, text: 'Imani decides at the People leadership review.' },
    affected: 'The two coordinators who built the workflow, and the three teams that use it.',
    links: [
      {
        programId: 'report-rules',
        how: 'This program is the first to work to ground rule 1. If counsel changes the wording, its record is checked against it.',
      },
      { programId: 'manager-guide', how: 'Marcus uses the manager guide for what he says to the two coordinators.' },
      { programId: 'role-review', how: 'It hands the staffing question over and does not answer it.' },
    ],
    inDepth: true,
  },
  {
    id: 'report-rules',
    rank: 2,
    name: 'Ground rules for usage reports',
    question: 'What may a usage report be used for at Larkfield, and who signs that off?',
    owner: 'People Programs (you), with Ruth Adeyemi in People Analytics',
    decider: `${DECIDER.name}, once employment counsel has reviewed the wording`,
    stage: 'align',
    standing: 'A draft of the four rules is with employment counsel and People Analytics. Counsel asked for two worked examples.',
    whyHere: 'Second, because every other program leans on its wording and counsel’s review is the slowest step in the portfolio.',
    next: { date: '2026-12-09', text: 'Counsel’s comments on the wording are due.' },
    affected: 'Everyone whose team appears in a report.',
    links: [
      { programId: 'triage', how: 'Program 1 is its first real use. What goes wrong there changes the wording here.' },
      { programId: 'role-review', how: 'It sets what evidence the role review may use.' },
    ],
    inDepth: false,
  },
  {
    id: 'manager-guide',
    rank: 3,
    name: 'Manager guide for work that changed',
    question: 'How does a manager talk with a team when a tool has changed part of the job?',
    owner: 'People Programs (you), with Elena Ruiz in Learning',
    decider: `${DECIDER.name}. Decided on 6 Nov 2026`,
    stage: 'adopt',
    standing: 'The record was signed on 6 Nov. A pilot with managers in Support and Sales has run since 17 Nov.',
    whyHere: 'Third, because it is running to plan. It needs a read at day 30, and nothing needs deciding before then.',
    next: { date: '2026-12-17', text: 'Day 30 read of the pilot.' },
    affected: 'Managers in Support and Sales, and the teams they talk to.',
    links: [{ programId: 'triage', how: 'Program 1 is the first live case for the guide.' }],
    inDepth: false,
  },
  {
    id: 'role-review',
    rank: 4,
    name: 'Coordinator role review',
    question: 'Does Support fill its two open coordinator roles, and does the role change?',
    owner: 'People Programs (you), with Hana Sato in Finance',
    decider: `${DECIDER.name}, with Finance, at ${DATES.planning}`,
    stage: null,
    standing: 'Not started. It opens at February planning, with evidence gathered for that purpose.',
    whyHere:
      'Last, on purpose. It touches people’s jobs, so it waits for evidence of its own. Hana has a date and has agreed to wait for it.',
    next: { date: null, when: DATES.planning, text: 'Opens with its own evidence, and with the people in the role.' },
    affected: 'The people in the coordinator role, including the two who built the workflow.',
    links: [
      { programId: 'triage', how: 'It receives the staffing question from program 1.' },
      { programId: 'report-rules', how: 'Ground rule 1 keeps the usage report out of its evidence.' },
    ],
    inDepth: false,
  },
];

export const PROGRAM_BY_ID = Object.fromEntries(PROGRAMS.map((p) => [p.id, p])) as Record<ProgramId, Program>;

/** What the program manager does in the week after the scenario's date. */
export const AGENDA: AgendaItem[] = [
  {
    id: 'agenda-walk',
    date: '2026-12-07',
    programId: 'triage',
    text: 'Walk the one-page record past Marcus, Hana and Dev, one at a time.',
  },
  {
    id: 'agenda-counsel',
    date: '2026-12-09',
    programId: 'report-rules',
    text: 'Counsel’s comments on the wording arrive. Read them against program 1.',
  },
  {
    id: 'agenda-pilot',
    date: '2026-12-10',
    programId: 'manager-guide',
    text: 'Ask four pilot managers which question they could not answer.',
  },
  { id: 'agenda-review', date: DECIDER.date, programId: 'triage', text: 'People leadership review. Imani decides.' },
];

/** The three questions the order is decided on. Asked of every program, every two weeks. */
export const ORDERING_QUESTIONS: OrderingQuestion[] = [
  {
    id: 'date',
    question: 'Is a date already forcing a decision?',
    answer: 'A decision with a date is worked first. Letting the date pass is a decision too, and nobody would own it.',
  },
  {
    id: 'waits',
    question: 'Does another program wait on it?',
    answer: 'Slow reviews start early. Counsel takes about three weeks, so the ground rules were started before any program needed them.',
  },
  {
    id: 'people',
    question: 'Who is affected if it waits?',
    answer:
      'The closer a question sits to someone’s job, the more evidence it needs and the less it should be hurried. That can put the most sensitive program last.',
  },
];

export const ORDER_OWNER_NOTE = 'You own the order. Imani sees it every two weeks, and it changes when the reasons do.';
