import { addDays } from '../lib/format';
import type { Audience, FirstWeekStep, Moment } from '../types';
import { DATES, DECIDER } from './company';
import { STRONG_CHOICES } from './decisions';

/**
 * The adoption plan for the triage workflow. It is drafted before the decision,
 * so the people affected are thought about first, and it starts the day the
 * decision is made. Every name, date and message here was invented. The messages
 * are drafts, and nobody has received them.
 */

/** The plan follows the recommendation and the order of telling that keep their ground rules. */
export const ADOPTION_BASIS = {
  optionId: STRONG_CHOICES.option,
  commsId: STRONG_CHOICES.comms,
};

/** The dated points of the plan, in order. Audiences are told between the decision and go-live. */
export const MOMENTS: Moment[] = [
  { id: 'decision', date: DECIDER.date, label: 'Imani decides', kind: 'decision' },
  { id: 'builders', date: '2026-12-14', label: 'The two coordinators', kind: 'told' },
  { id: 'managers', date: '2026-12-14', label: 'Managers', kind: 'told' },
  { id: 'support-team', date: '2026-12-15', label: 'The Support team', kind: 'told' },
  { id: 'new-teams', date: '2026-12-16', label: 'Sales Operations and IT Helpdesk', kind: 'told' },
  { id: 'company', date: '2026-12-17', label: 'Everyone else', kind: 'told' },
  { id: 'live', date: DATES.sharedLive, label: 'Shared version live', kind: 'live' },
  { id: 'day30', date: addDays(DATES.sharedLive, 30), label: 'Day 30 check', kind: 'check' },
  { id: 'day90', date: addDays(DATES.sharedLive, 90), label: 'Day 90 check', kind: 'check' },
];

/** In the order they are told. The people most affected come first. */
export const AUDIENCES: Audience[] = [
  {
    id: 'builders',
    label: 'The two coordinators',
    who: 'The two people in Customer Support who built the workflow.',
    hearsFrom: 'Marcus Bell',
    how: 'In person, before anyone else.',
    momentId: 'builders',
    changes: 'Internal Tools hosts the workflow and keeps it running. Looking after it stops being a side job for the two of you.',
    stays: 'Your names stay on it. Support keeps the triage rules, and no change goes in without Marcus and your view.',
    ask: 'Walk Dev’s team through how the rules work, once, before 8 Jan.',
    message: {
      from: 'Marcus Bell',
      lines: [
        'You built something three teams now depend on, and I wanted you to hear what happens to it from me, first.',
        'Internal Tools will host it, so it no longer rests on the two of you. The triage rules stay with us. Nothing changes them without my sign-off and your view.',
        'This decision does not change your role. Planning in February will look at our two open coordinator roles. The usage report is not part of that, and you will hear about it from me before it goes anywhere.',
      ],
    },
    question: {
      asks: 'Is this the first step to replacing us?',
      answer:
        'No. The report shows that the work changed. It is not used to judge a person or to decide a job. The two open roles are a planning question with evidence of its own, and the people in the role are part of it.',
    },
  },
  {
    id: 'managers',
    label: 'Managers in the three teams',
    who: 'Team leads in Customer Support, Sales Operations and IT Helpdesk.',
    hearsFrom: 'You, with the manager guide from program 3',
    how: 'A one-page talking guide, the day before their teams hear.',
    momentId: 'managers',
    changes: 'Your team will ask about usage reports and about roles. You get the answers a day before they get the news.',
    stays: 'You manage your people as you do now. No report about your team is used to rate anyone in it.',
    ask: 'Talk it through with your team this week. Send People Programs any question you could not answer.',
    message: {
      from: 'People Programs',
      lines: [
        'Three things to say, in this order. What changed: the triage workflow gets one home and named owners.',
        'What stays: how your team works day to day, and who decides its rules.',
        'What is not decided: the two open coordinator roles. That goes to February planning, and the usage report is not part of it.',
      ],
    },
    question: {
      asks: 'Can I see who on my team uses the workflow most?',
      answer:
        'No. Reports here run for a department with attribution off, so no person is named. They are not designed for evaluating individuals. Ask your team what changed for them.',
    },
  },
  {
    id: 'support-team',
    label: 'The Support team',
    who: 'Everyone in Customer Support who triages tickets.',
    hearsFrom: 'Marcus Bell',
    how: 'At the team meeting, with the two coordinators credited by name.',
    momentId: 'support-team',
    changes: 'From 8 Jan there is one shared version, looked after by Internal Tools. Changes to the triage rules go through Marcus.',
    stays: 'How you triage today. Nobody is asked to use the workflow more, or less, than they do now.',
    ask: 'From 8 Jan, start from the shared version and stop pasting the instructions in by hand.',
    message: {
      from: 'Marcus Bell',
      lines: [
        'Two of our coordinators built the triage workflow most of you now use. Sales and IT have asked for it too.',
        'From 8 Jan it has one home. Internal Tools keeps it running, and we keep the rules. If you want a rule changed, bring it to me.',
        'Nothing about your role changes with this.',
      ],
    },
    question: {
      asks: 'Is my usage being watched?',
      answer:
        'No. The report was run for the whole department with attribution off, so every session shows as “User”. Nobody can see who did what, and nobody is asking to.',
    },
  },
  {
    id: 'new-teams',
    label: 'Sales Operations and IT Helpdesk',
    who: 'The team that asked for the workflow and the team that copied it.',
    hearsFrom: 'You and Dev Malhotra',
    how: 'A short call with each team lead, then a start guide for the team.',
    momentId: 'new-teams',
    changes:
      'Sales Operations gets the workflow it asked for. IT Helpdesk brings its own urgency rules into the shared version and retires its copy.',
    stays: 'Each team sets its own routing rules. Support’s rules are Support’s.',
    ask: 'Name one person who owns your team’s rules, and send Dev your product areas and urgency rule by 18 Dec.',
    message: {
      from: 'People Programs',
      lines: [
        'You asked for Support’s triage workflow, or you already borrowed it. From 8 Jan there is one shared version that Internal Tools looks after.',
        'Your routing rules stay yours. Tell us who owns them and what they are, and Dev’s team will set them up.',
        'Please do not copy the workflow again. A copy drifts, and then nobody can fix it for you.',
      ],
    },
    question: {
      asks: 'Do we need Support’s sign-off to change our own rules?',
      answer:
        'No. Your named owner changes your team’s rules. Marcus approves changes to the shared workflow itself, because his team knows what good triage is.',
    },
  },
  {
    id: 'company',
    label: 'Everyone else',
    who: 'The rest of Larkfield.',
    hearsFrom: 'Imani Brooks',
    how: 'A short company note, after the teams have heard.',
    momentId: 'company',
    changes: 'One team’s workflow is now shared, with named owners. Other teams can ask for the same.',
    stays: 'Usage reports describe work. They are not used to judge a person or to decide a job.',
    ask: 'If your team wants a workflow shared this way, ask People Programs. Please do not copy one.',
    message: {
      from: 'Imani Brooks',
      lines: [
        'Two coordinators in Customer Support built a triage workflow that Sales and IT now want. From 8 Jan it has one home and named owners.',
        'We found it through a usage report. Those reports describe how work is changing. We do not use them to judge anyone or to decide anyone’s job.',
        'If your team has built something others could use, tell People Programs.',
      ],
    },
    question: {
      asks: 'Will my team get a report like this?',
      answer:
        'Only if an admin runs one for your department. The rules for using them are being written now, with employment counsel, in program 2.',
    },
  },
];

/** What a team does in its first week on the shared workflow. A real sequence, so it is numbered by day. */
export const FIRST_WEEK: FirstWeekStep[] = [
  { id: 'owner', when: 'Day 1', text: 'Name one person who owns your team’s routing rules.' },
  { id: 'rules', when: 'Day 2', text: 'Send Dev your product areas and your urgency rule, in plain words.' },
  {
    id: 'side-by-side',
    when: 'Days 3 and 4',
    text: 'Run the shared version beside your current way of sorting, and note where they differ.',
  },
  { id: 'retire', when: 'Day 5', text: 'Retire the copy. Tell People Programs what the shared version was missing.' },
];

/** What no message carries, and why. */
export const LEFT_OUT_OF_MESSAGES: Array<{ id: string; what: string; why: string }> = [
  {
    id: 'numbers',
    what: 'Usage numbers',
    why: 'A figure in an announcement is what people remember, and they read it as a verdict on them.',
  },
  { id: 'time-saved', what: 'Any claim about time saved', why: 'Nobody measured it.' },
  { id: 'names', what: 'Names from the report', why: 'Attribution is off, and it stays off.' },
];
