import type { SmartReport, SmartReportAutomation, SmartReportCount, SmartReportWorkstream } from '../types';

/** Derivations for the synthetic Smart Report. Every figure on screen comes through here. */

/** Whole-number percentage, or null when there is nothing to divide by. */
export function percent(part: number, whole: number): number | null {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0) return null;
  return Math.round((part / whole) * 100);
}

export interface WorkstreamRow extends SmartReportWorkstream {
  sessionShare: number;
  spendShare: number;
  avgSpendUsd: number;
  isFocus: boolean;
}

export interface AutomationRow extends SmartReportAutomation {
  label: string;
  sessions: number;
  reuseShare: number;
  isFocus: boolean;
}

export interface SmartReportSummary {
  sessions: number;
  spendUsd: number;
  avgSpendUsd: number;
  workstreams: WorkstreamRow[];
  automations: AutomationRow[];
  focus: WorkstreamRow;
  focusAutomation: AutomationRow;
  /** Share of focus sessions done in one pass, with and without the saved workflow. */
  onePassWith: number;
  onePassWithout: number;
}

export function summarizeSmartReport(report: SmartReport): SmartReportSummary {
  const sessions = report.workstreams.reduce((n, w) => n + w.sessions, 0);
  const spendUsd = report.workstreams.reduce((n, w) => n + w.spendUsd, 0);
  const workstreams = [...report.workstreams]
    .sort((a, b) => b.sessions - a.sessions)
    .map((w) => ({
      ...w,
      sessionShare: percent(w.sessions, sessions) ?? 0,
      spendShare: percent(w.spendUsd, spendUsd) ?? 0,
      avgSpendUsd: w.sessions > 0 ? w.spendUsd / w.sessions : 0,
      isFocus: w.id === report.focus.workstreamId,
    }));
  const byId = Object.fromEntries(workstreams.map((w) => [w.id, w]));
  const automations = report.automations
    .filter((a) => byId[a.workstreamId])
    .map((a) => ({
      ...a,
      label: byId[a.workstreamId].label,
      sessions: byId[a.workstreamId].sessions,
      reuseShare: percent(a.reusedSessions, byId[a.workstreamId].sessions) ?? 0,
      isFocus: a.workstreamId === report.focus.workstreamId,
    }))
    .sort((a, b) => b.reuseShare - a.reuseShare);
  const focus = workstreams.find((w) => w.isFocus) ?? workstreams[0];
  const focusAutomation = automations.find((a) => a.isFocus) ?? automations[0];
  const without = focus.sessions - focusAutomation.reusedSessions;
  return {
    sessions,
    spendUsd,
    avgSpendUsd: sessions > 0 ? spendUsd / sessions : 0,
    workstreams,
    automations,
    focus,
    focusAutomation,
    onePassWith: percent(report.focus.onePass.withWorkflow, focusAutomation.reusedSessions) ?? 0,
    onePassWithout: percent(report.focus.onePass.withoutWorkflow, without) ?? 0,
  };
}

export function totalOf(counts: SmartReportCount[]): number {
  return counts.reduce((n, c) => n + c.sessions, 0);
}

export function formatUsd(value: number, digits = 0): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

export function formatCount(value: number): string {
  return value.toLocaleString('en-US');
}

/**
 * How a program manager reads the report: what it shows, what that might mean and
 * what it cannot say. Built from the fixture, so the sentences cannot drift from the numbers.
 */
export function readReport(report: SmartReport): { shows: string; mightMean: string; cannotShow: string } {
  const s = summarizeSmartReport(report);
  const pasted = report.focus.painPoints.find((p) => p.id === 'pasted-instructions')?.sessions ?? 0;
  const rank = s.workstreams.findIndex((w) => w.isFocus) + 1;
  const place = rank === 1 ? 'the largest' : rank === 2 ? 'the second-largest' : `number ${rank}`;
  return {
    shows:
      `${s.focus.label} is ${place} workstream: ${formatCount(s.focus.sessions)} of ${formatCount(s.sessions)} sessions. ` +
      `In ${formatCount(s.focusAutomation.reusedSessions)} of them the session starts from the same saved workflow, and ${s.onePassWith}% of those are done in one pass. ` +
      `Without the workflow it is ${s.onePassWithout}%.`,
    mightMean:
      `Part of the team has turned a routine task into something repeatable, and it works. ` +
      `In ${formatCount(pasted)} sessions the instructions were pasted in by hand, which suggests people outside the original group are borrowing it.`,
    cannotShow:
      'Who built the workflow, whether customers are better served, or whether anyone’s job has changed. ' +
      (report.attribution === 'off'
        ? 'Attribution is off, so every session shows “User”.'
        : 'Names are shown, and the report is still not for judging a person.'),
  };
}
