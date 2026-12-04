import { COMPANY, DECIDER, GROUND_RULES, YOU } from '../fixtures/company';
import { DECISION_BY_ID, OWNERSHIP, RECORD_STATIC } from '../fixtures/decisions';
import { SMART_REPORT } from '../fixtures/smartReport';
import { formatDate } from '../lib/format';
import type { AppState, ChoiceOption, DecisionId, DecisionRecord, RecordSection, RuleCheck, SmartReport, StepId } from '../types';
import { readReport } from './smartReport';

/**
 * Builds the decision record from the visitor's four choices. Pure: the same
 * choices always give the same record. Nothing here is generated text.
 */

export function chosenOption(state: AppState, decisionId: DecisionId): ChoiceOption | null {
  const id = state.choices[decisionId];
  if (!id) return null;
  return DECISION_BY_ID[decisionId].options.find((o) => o.id === id) ?? null;
}

/** One check per ground rule: kept, broken or still open. */
export function checkRules(state: AppState): RuleCheck[] {
  return GROUND_RULES.map((rule) => {
    const option = chosenOption(state, rule.decisionId);
    if (!option) return { rule, status: 'open' as const, chosen: null, note: 'Not chosen yet.' };
    return {
      rule,
      status: option.verdict === 'keeps' ? ('kept' as const) : ('broken' as const),
      chosen: option.label,
      note: option.feedback,
    };
  });
}

function section<T>(option: ChoiceOption | null, value: T | null): RecordSection<T> {
  if (!option) return { value: null, gap: null };
  return { value, gap: option.verdict === 'keeps' ? null : option.feedback };
}

export function buildRecord(state: AppState, report: SmartReport = SMART_REPORT): DecisionRecord {
  const reading = readReport(report);
  const use = chosenOption(state, 'report-use');
  const framing = chosenOption(state, 'framing');
  const option = chosenOption(state, 'option');
  const comms = chosenOption(state, 'comms');
  const rules = checkRules(state);
  const kept = rules.filter((r) => r.status === 'kept').length;

  return {
    title: RECORD_STATIC.title,
    company: COMPANY.name,
    preparedFor: { name: DECIDER.name, role: DECIDER.role },
    preparedBy: YOU.role,
    decisionDate: DECIDER.date,
    status: kept === rules.length ? 'ready' : 'draft',
    evidence: {
      shows: reading.shows,
      cannotShow: reading.cannotShow,
      use: section(use, use?.label ?? null),
    },
    question: section(framing, framing?.label ?? null),
    recommendation: section(option, option ? { label: option.label, summary: option.detail ?? '' } : null),
    owners: option ? (OWNERSHIP[option.id]?.owners ?? []) : [],
    notDecidedHere: RECORD_STATIC.notDecidedHere,
    hearing: section(comms, comms?.label ?? null),
    revisit: RECORD_STATIC.revisit,
    checks: RECORD_STATIC.checks,
    openQuestions: RECORD_STATIC.openQuestions,
    rules,
    kept,
    total: rules.length,
  };
}

/** Which steps the visitor has finished. A step is done once its choice is made. */
export function stepProgress(state: AppState): Record<StepId, boolean> {
  return Object.fromEntries(GROUND_RULES.map((rule) => [rule.stepId, state.choices[rule.decisionId] !== null])) as Record<StepId, boolean>;
}

export function exportFileName(exportedAt: string): string {
  return `groundwork-decision-record-${exportedAt.slice(0, 10)}.md`;
}

const OPEN = '_Not chosen yet._';

function gapLine(gap: string | null): string[] {
  return gap ? ['', `> Gap: ${gap}`] : [];
}

/** The record as a Markdown file. It is a local download. Nothing is sent anywhere. */
export function recordMarkdown(record: DecisionRecord, exportedAt: string): string {
  const lines: string[] = [];
  const push = (...rows: string[]) => lines.push(...rows);

  push(`# Decision record: ${record.title}`, '');
  push(
    `${record.company} is a synthetic company. This record was produced in Groundwork, an independent portfolio concept by Sean Gillespie. Every name and number in it was invented.`,
    '',
  );
  push(`- Prepared for: ${record.preparedFor.name}, ${record.preparedFor.role}`);
  push(`- Prepared by: ${record.preparedBy}`);
  push(`- For decision on: ${formatDate(record.decisionDate)}`);
  push(`- Status: ${record.status === 'ready' ? 'Ready to hand over' : 'Draft'} (${record.kept} of ${record.total} ground rules kept)`, '');

  push('## The question', '', record.question.value ?? OPEN, ...gapLine(record.question.gap), '');

  push('## The evidence', '', record.evidence.shows, '', `What the report cannot show: ${record.evidence.cannotShow}`, '');
  push(`How the report was used: ${record.evidence.use.value ?? OPEN}`, ...gapLine(record.evidence.use.gap), '');

  push('## The recommendation', '');
  if (record.recommendation.value) {
    push(`**${record.recommendation.value.label}.** ${record.recommendation.value.summary}`, ...gapLine(record.recommendation.gap), '');
    push(`${record.preparedFor.name} decides. The ${record.preparedBy.toLowerCase()} recommends.`, '');
  } else {
    push(OPEN, '');
  }

  push('## Who owns what', '');
  if (record.owners.length > 0) {
    push('| Part | Owner |', '| --- | --- |');
    for (const row of record.owners) push(`| ${row.part} | ${row.owned ? row.owner : `**${row.owner}**`} |`);
    push('');
  } else {
    push(OPEN, '');
  }

  push('## Not decided here', '', ...record.notDecidedHere.map((line) => `- ${line}`), '');

  push('## Who hears it first', '', record.hearing.value ?? OPEN, ...gapLine(record.hearing.gap), '');

  push('## Ground rules', '');
  for (const check of record.rules) {
    const mark = check.status === 'kept' ? 'Kept' : check.status === 'broken' ? 'Broken' : 'Open';
    push(`${check.rule.number}. **${check.rule.title}.** ${check.rule.statement} _${mark}._`);
  }
  push('');

  push('## Reopen this decision if', '', ...record.revisit.map((line) => `- ${line}`), '');

  push('## Checks (proposed, not measured)', '', ...record.checks.map((c) => `- ${c.when}: ${c.check}`), '');

  push('## Open questions', '', ...record.openQuestions.map((line) => `- ${line}`), '');

  push(
    '---',
    '',
    `Exported ${formatDate(exportedAt)}. Groundwork is not an Anthropic product. Its guidance is scripted, and no model was called.`,
  );
  return `${lines.join('\n')}\n`;
}
