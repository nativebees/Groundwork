import type { StepId } from '../types';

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
  stepId: StepId | null;
}

export const ROLE_FIT_INTRO =
  'Groundwork was built for one role: Workforce Transformation Program Manager at Anthropic. The posting describes cross-team work that fits no single group, and a person who brings it to a principled, documented decision.';

export const ROLE_FIT: RoleFitRow[] = [
  {
    id: 'documented-decision',
    asked: 'Lead cross-team work to a clear, documented decision',
    shown: 'Four steps end in a one-page record: the question, the recommendation, the owners and what would reopen it.',
    notShown: 'One scripted scenario. No real leaders were aligned.',
    stepId: 'record',
  },
  {
    id: 'principles',
    asked: 'Build principles that help decisions hold as leaders change',
    shown: 'Four ground rules. Each step applies one, and the record shows which are kept.',
    notShown: 'The rules have not been tried on a real program.',
    stepId: null,
  },
  {
    id: 'ownership',
    asked: 'Make clear who owns what when teams share a problem',
    shown: 'Step 3 compares three ownership options and marks every part that would be left with nobody.',
    notShown: 'Three options, fixed in advance.',
    stepId: 'align',
  },
  {
    id: 'working-styles',
    asked: 'Bring senior leaders with different working styles to one outcome',
    shown: 'Three leaders, one who resists process and one who wants a lot of it, answer each option in their own words.',
    notShown: 'Their replies are scripted.',
    stepId: 'align',
  },
  {
    id: 'sensitive',
    asked: 'Use careful judgment with sensitive information, and think early about the people affected',
    shown: 'The usage report is never used to judge a person or decide a role, and step 4 decides who hears first.',
    notShown: 'No legal, privacy or employment review has looked at the wording.',
    stepId: 'signal',
  },
  {
    id: 'technical',
    asked: 'Work well with technical teams without being the technical expert',
    shown: 'The record gives Internal Tools a definition of done and a named approver, in plain words.',
    notShown: 'Nothing was built with a real engineering team.',
    stepId: 'align',
  },
  {
    id: 'not-decider',
    asked: 'Drive a process where someone else makes the final call',
    shown: 'Every record is a recommendation to the Chief People Officer. The program manager never decides.',
    notShown: 'The decision meeting itself is not simulated.',
    stepId: 'frame',
  },
];
