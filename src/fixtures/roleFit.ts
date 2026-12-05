import type { ViewId } from '../lib/router';

/**
 * How the prototype answers the role it was built for. Each row pairs something
 * the posting asks for with where the demo shows it, and says what it does not show.
 * The left column paraphrases the public posting. It is not a quotation.
 */
export interface RoleFitRow {
  id: string;
  asked: string;
  shown: string;
  notShown: string;
  /** The view that shows it, where one view does. */
  viewId: ViewId | null;
}

export const ROLE_FIT_INTRO =
  'Groundwork was built for one role: Workforce Transformation Program Manager at Anthropic. The posting describes a person who owns a few company-wide programs, sets their priorities and brings cross-team work that fits no single group to a principled, documented decision.';

export const ROLE_FIT: RoleFitRow[] = [
  {
    id: 'priorities',
    asked: 'Own the priorities of several company-wide programs, and decide what comes next',
    shown:
      'The portfolio holds four programs in order. Each has the reason for its place, and the order is set on three written questions.',
    notShown: 'Three of the four programs are summaries. Only one can be worked through.',
    viewId: 'home',
  },
  {
    id: 'documented-decision',
    asked: 'Lead cross-team work to a clear, documented decision',
    shown: 'Four steps end in a one-page record: the question, the recommendation, the owners and what would reopen it.',
    notShown: 'One scripted scenario. No real leaders were aligned.',
    viewId: 'record',
  },
  {
    id: 'overlap',
    asked: 'Connect overlapping efforts and surface the trade-offs',
    shown: 'Every program on the board says where it touches the others, and step 3 weighs three options on four trade-offs.',
    notShown: 'The links are written by hand. Nothing detects an overlap.',
    viewId: 'home',
  },
  {
    id: 'principles',
    asked: 'Build principles that help decisions hold as leaders change',
    shown:
      'Four ground rules. Each step applies one, the record shows which are kept, and the plan and the measures lean on the same four.',
    notShown: 'The rules have not been tried on a real program.',
    viewId: null,
  },
  {
    id: 'ownership',
    asked: 'Make clear who owns what when teams share a problem',
    shown: 'Step 3 compares three ownership options and marks every part that would be left with nobody.',
    notShown: 'Three options, fixed in advance.',
    viewId: 'align',
  },
  {
    id: 'working-styles',
    asked: 'Bring senior leaders with different working styles to one outcome',
    shown: 'Three leaders, one who resists process and one who wants a lot of it, answer each option in their own words.',
    notShown: 'Their replies are scripted.',
    viewId: 'align',
  },
  {
    id: 'adoption',
    asked: 'Help leaders and teams understand and adopt new ways of working',
    shown:
      'The adoption plan says who hears what, from whom and on which day, with a draft message for each group and a first week for each team.',
    notShown: 'The messages are drafts. Nobody has received one, and no team has adopted anything.',
    viewId: 'adoption',
  },
  {
    id: 'sensitive',
    asked: 'Use careful judgment with sensitive information, and think early about the people affected',
    shown:
      'The usage report is never used to judge a person or decide a role. The people most affected hear first, and no message carries a usage number.',
    notShown: 'No legal, privacy or employment review has looked at the wording.',
    viewId: 'signal',
  },
  {
    id: 'hard-message',
    asked: 'Keep credibility while delivering a hard message',
    shown: 'Three measures that leaders asked for are declined in writing, each with the reason and something to read in its place.',
    notShown: 'The requests are scripted, and nobody pushes back.',
    viewId: 'measures',
  },
  {
    id: 'technical',
    asked: 'Work well with technical teams without being the technical expert',
    shown: 'The record gives Internal Tools a definition of done and a named approver, in plain words.',
    notShown: 'Nothing was built with a real engineering team.',
    viewId: 'align',
  },
  {
    id: 'not-decider',
    asked: 'Drive a process where someone else makes the final call',
    shown: 'Every record is a recommendation to the Chief People Officer. The program manager never decides.',
    notShown: 'The decision meeting itself is not simulated.',
    viewId: 'frame',
  },
];
