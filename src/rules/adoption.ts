import { ADOPTION_BASIS, AUDIENCES, FIRST_WEEK, LEFT_OUT_OF_MESSAGES, MOMENTS } from '../fixtures/adoption';
import { COMPANY, DECIDER } from '../fixtures/company';
import { DECISION_BY_ID, RECORD_STATIC } from '../fixtures/decisions';
import { formatDate } from '../lib/format';
import type { AppState, Audience, Moment } from '../types';
import { chosenOption } from './record';

/**
 * The adoption plan, and how it relates to the visitor's own record. The plan is
 * fixed text. It follows the choices that keep their ground rules, and it says so
 * when the visitor's record chose differently.
 */

export interface AudienceRow extends Audience {
  /** 1 for the first group to be told. */
  order: number;
  moment: Moment;
}

/** Every audience in the order it is told, with the day it happens. */
export function audienceRows(): AudienceRow[] {
  return AUDIENCES.map((audience, i) => {
    const moment = MOMENTS.find((m) => m.id === audience.momentId);
    if (!moment) throw new Error(`No moment for audience ${audience.id}`);
    return { ...audience, order: i + 1, moment };
  });
}

/** The label of the recommendation the plan is built on. */
export function planRecommendation(): string {
  return DECISION_BY_ID.option.options.find((o) => o.id === ADOPTION_BASIS.optionId)!.label;
}

export type PlanFit = 'matches' | 'open' | 'differs';

/** Whether the plan matches what the visitor's record says, with a sentence that explains any difference. */
export function planBasis(state: AppState): { fit: PlanFit; note: string } {
  const recommended = planRecommendation();
  const option = chosenOption(state, 'option');
  const comms = chosenOption(state, 'comms');
  if (!option) {
    return {
      fit: 'open',
      note: `Your run has no recommendation yet. This plan follows “${recommended}”, the option that gives every part an owner.`,
    };
  }
  if (option.id !== ADOPTION_BASIS.optionId) {
    return {
      fit: 'differs',
      note: `Your record recommends “${option.label}”. This plan follows “${recommended}”, the option that gives every part an owner.`,
    };
  }
  if (!comms) {
    return {
      fit: 'open',
      note: `Your record recommends “${recommended}” and has not yet said who hears first. This plan answers that: the two coordinators, from Marcus.`,
    };
  }
  if (comms.id !== ADOPTION_BASIS.commsId) {
    return {
      fit: 'differs',
      note: 'Your record tells people in a different order. This plan keeps ground rule 4: the two coordinators hear it first, from Marcus.',
    };
  }
  return { fit: 'matches', note: `This plan follows your record: “${recommended}”, with the two coordinators told first.` };
}

export function adoptionFileName(exportedAt: string): string {
  return `groundwork-adoption-plan-${exportedAt.slice(0, 10)}.md`;
}

/** The plan as a Markdown file. It is a local download. Nothing is sent anywhere. */
export function adoptionMarkdown(exportedAt: string): string {
  const lines: string[] = [];
  const push = (...rows: string[]) => lines.push(...rows);

  push(`# Adoption plan: ${RECORD_STATIC.title}`, '');
  push(
    `${COMPANY.name} is a synthetic company. This plan was produced in Groundwork, an independent portfolio concept by Sean Gillespie. Every name, date and message in it was invented, and the messages are drafts that nobody has received.`,
    '',
  );
  push(`It follows the recommendation “${planRecommendation()}” and starts the day ${DECIDER.name} decides.`, '');

  push('## Who hears what, in this order', '');
  for (const audience of audienceRows()) {
    push(`### ${audience.order}. ${audience.label}`, '');
    push(`- Who: ${audience.who}`);
    push(`- Hears it from: ${audience.hearsFrom}. ${audience.how}`);
    push(`- When: ${formatDate(audience.moment.date)}`);
    push(`- What changes: ${audience.changes}`);
    push(`- What stays: ${audience.stays}`);
    push(`- What is asked of them: ${audience.ask}`, '');
    push(`Draft message, from ${audience.message.from}:`, '');
    push(audience.message.lines.map((line) => `> ${line}`).join('\n>\n'), '');
    push(`They will ask: ${audience.question.asks}`, '', `Answer: ${audience.question.answer}`, '');
  }

  push('## The dates', '', ...MOMENTS.map((m) => `- ${formatDate(m.date)}: ${m.label}`), '');

  push('## A team’s first week on the shared workflow', '', ...FIRST_WEEK.map((s, i) => `${i + 1}. ${s.when}: ${s.text}`), '');

  push('## Left out of every message', '', ...LEFT_OUT_OF_MESSAGES.map((item) => `- ${item.what}. ${item.why}`), '');

  push(
    '---',
    '',
    `Exported ${formatDate(exportedAt)}. Groundwork is not an Anthropic product. Its content is scripted, and no model was called.`,
  );
  return `${lines.join('\n')}\n`;
}
