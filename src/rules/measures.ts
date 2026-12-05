import { DATES, LEADERS } from '../fixtures/company';
import { OWNERSHIP, STRONG_CHOICES } from '../fixtures/decisions';
import { HEALTH_LABEL, MEASURES } from '../fixtures/measures';
import { SMART_REPORT } from '../fixtures/smartReport';
import { addDays } from '../lib/format';
import type { AppState, HealthMeter, Measure, MeasureReading, SmartReport } from '../types';
import { buildRecord } from './record';
import { formatCount, percent, summarizeSmartReport } from './smartReport';

/**
 * Derivations for the measures view. Baselines that come from the synthetic
 * Smart Report are computed here, so a figure on the page cannot drift from the
 * report. Nothing after go-live has a value, because nothing has been measured.
 */

/** Go-live and the two checks that follow it. */
export const CHECK_DATES = {
  live: DATES.sharedLive,
  day30: addDays(DATES.sharedLive, 30),
  day90: addDays(DATES.sharedLive, 90),
};

function reportBaselines(report: SmartReport): Record<string, MeasureReading> {
  const summary = summarizeSmartReport(report);
  const sessions = summary.focus.sessions;
  const pasted = report.focus.painPoints.find((p) => p.id === 'pasted-instructions')?.sessions ?? 0;
  const onePass = report.focus.onePass.withWorkflow + report.focus.onePass.withoutWorkflow;
  const reading = (part: number): MeasureReading => ({
    text: `${percent(part, sessions) ?? 0}%`,
    ratio: { part, whole: sessions },
    note: `${formatCount(part)} of ${formatCount(sessions)} sessions`,
  });
  return { pasted: reading(pasted), 'one-pass': reading(onePass) };
}

/** Every measure with its baseline filled in. */
export function measures(report: SmartReport = SMART_REPORT): Measure[] {
  const fromReport = reportBaselines(report);
  return MEASURES.map((definition) => {
    const baseline = definition.baseline ?? fromReport[definition.id];
    if (!baseline) throw new Error(`Measure ${definition.id} has no baseline`);
    return { ...definition, baseline, baselineFrom: definition.baseline ? ('scenario' as const) : ('report' as const) };
  });
}

export interface SplitBar {
  id: 'with' | 'without';
  label: string;
  part: number;
  whole: number;
  /** Whole-number percentage. */
  share: number;
}

/** Sessions done in one pass, split by whether they started from the saved workflow. */
export function onePassSplit(report: SmartReport = SMART_REPORT): SplitBar[] {
  const summary = summarizeSmartReport(report);
  const withWhole = summary.focusAutomation.reusedSessions;
  return [
    {
      id: 'with',
      label: 'Started from the saved workflow',
      part: report.focus.onePass.withWorkflow,
      whole: withWhole,
      share: summary.onePassWith,
    },
    {
      id: 'without',
      label: 'Started without it',
      part: report.focus.onePass.withoutWorkflow,
      whole: summary.focus.sessions - withWhole,
      share: summary.onePassWithout,
    },
  ];
}

export type HealthStatus = 'ready' | 'gaps' | 'open';

export interface DecisionHealth {
  meters: HealthMeter[];
  status: HealthStatus;
  line: string;
}

/** Whether the decision is ready to hold today. Read from the visitor's own record and nothing else. */
export function decisionHealth(state: AppState): DecisionHealth {
  const record = buildRecord(state);
  const made = record.rules.filter((r) => r.status !== 'open').length;
  const optionId = state.choices.option;
  const ownership = optionId ? OWNERSHIP[optionId] : null;
  const parts = OWNERSHIP[STRONG_CHOICES.option].owners.length;
  const owned = ownership ? ownership.owners.filter((row) => row.owned).length : 0;
  const signing = ownership ? LEADERS.filter((leader) => ownership.reactions[leader.id].signs).length : 0;

  const meters: HealthMeter[] = [
    {
      id: 'rules',
      label: HEALTH_LABEL.rules,
      part: record.kept,
      whole: record.total,
      open: made === 0,
      note:
        made < record.total
          ? `${made} of ${record.total} choices made`
          : record.kept === record.total
            ? 'Every rule holds'
            : `${record.total - record.kept} broken`,
    },
    {
      id: 'owners',
      label: HEALTH_LABEL.owners,
      part: owned,
      whole: ownership ? ownership.owners.length : parts,
      open: !ownership,
      note: !ownership
        ? 'No option chosen yet'
        : owned === ownership.owners.length
          ? 'Nothing is left with nobody'
          : `${ownership.owners.length - owned} left with nobody`,
    },
    {
      id: 'leaders',
      label: HEALTH_LABEL.leaders,
      part: signing,
      whole: LEADERS.length,
      open: !ownership,
      note: !ownership
        ? 'No option chosen yet'
        : signing === LEADERS.length
          ? 'All three can live with it'
          : `${LEADERS.length - signing} would object`,
    },
  ];

  const status: HealthStatus = record.status === 'ready' ? 'ready' : made === record.total ? 'gaps' : 'open';
  const line =
    status === 'ready'
      ? 'Ready to hand over. A new leader could pick this up without you in the room.'
      : status === 'gaps'
        ? 'Not ready to hand over. The gaps are marked in the record.'
        : 'A draft. Some choices are still open.';
  return { meters, status, line };
}
