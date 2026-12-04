import { describe, expect, it } from 'vitest';
import { SMART_REPORT } from '../fixtures/smartReport';
import { formatCount, formatUsd, percent, readReport, summarizeSmartReport, totalOf } from './smartReport';

describe('summarizeSmartReport', () => {
  const summary = summarizeSmartReport(SMART_REPORT);

  it('derives every headline figure from the workstreams', () => {
    expect(summary.sessions).toBe(5500);
    expect(formatUsd(summary.spendUsd)).toBe('$3,810');
    expect(formatUsd(summary.avgSpendUsd, 2)).toBe('$0.69');
    expect(summary.workstreams.reduce((n, w) => n + w.sessions, 0)).toBe(summary.sessions);
  });

  it('ranks workstreams by sessions and marks the one the guide follows', () => {
    expect(summary.workstreams.map((w) => w.id)).toEqual(['ticket-replies', 'triage', 'kb-articles', 'escalations', 'handover', 'other']);
    expect(summary.focus.id).toBe('triage');
    expect(summary.focus.sessionShare).toBe(24);
    expect(summary.workstreams.filter((w) => w.isFocus)).toHaveLength(1);
  });

  it('ranks saved workflows by how much of the workstream starts from them', () => {
    expect(summary.automations.map((a) => [a.workstreamId, a.reuseShare])).toEqual([
      ['triage', 61],
      ['handover', 37],
      ['ticket-replies', 17],
    ]);
    expect(summary.focusAutomation.reusedSessions).toBe(802);
    expect(summary.onePassWith).toBe(82);
    expect(summary.onePassWithout).toBe(54);
  });

  it('keeps the fixture internally consistent', () => {
    const { focus } = SMART_REPORT;
    // Outcomes account for every session in the workstream.
    expect(totalOf(focus.outcomes)).toBe(summary.focus.sessions);
    // Sessions done in one pass, with and without the workflow, add up to the outcome count.
    expect(focus.onePass.withWorkflow + focus.onePass.withoutWorkflow).toBe(focus.outcomes.find((o) => o.id === 'achieved')?.sessions);
    expect(focus.onePass.withWorkflow).toBeLessThanOrEqual(summary.focusAutomation.reusedSessions);
    // A pain point can never be counted in more sessions than exist.
    for (const p of focus.painPoints) expect(p.sessions).toBeLessThanOrEqual(summary.focus.sessions);
    for (const p of SMART_REPORT.painPoints) expect(p.sessions).toBeLessThanOrEqual(summary.sessions);
    for (const a of summary.automations) expect(a.reusedSessions).toBeLessThanOrEqual(a.sessions);
    // The report-wide count of a pain point is never smaller than its count in one workstream.
    const pasted = SMART_REPORT.painPoints.find((p) => p.id === 'pasted-instructions')!.sessions;
    expect(pasted).toBeGreaterThanOrEqual(focus.painPoints.find((p) => p.id === 'pasted-instructions')!.sessions);
  });

  it('follows the documented limits of the feature', () => {
    expect(SMART_REPORT.synthetic).toBe(true);
    expect(SMART_REPORT.period.days).toBeLessThanOrEqual(28);
    expect(SMART_REPORT.attribution).toBe('off');
    // With attribution off, no session summary may name a person.
    for (const session of SMART_REPORT.focus.sessions) expect(session.summary).not.toMatch(/Marcus|Hana|Dev|Ruth|Imani/);
  });

  it('formats counts and money', () => {
    expect(formatCount(5500)).toBe('5,500');
    expect(formatUsd(0.687, 2)).toBe('$0.69');
    expect(percent(1, 0)).toBeNull();
  });

  it('does not divide by zero on an empty report', () => {
    const empty = summarizeSmartReport({
      ...SMART_REPORT,
      workstreams: SMART_REPORT.workstreams.map((w) => ({ ...w, sessions: 0, spendUsd: 0 })),
      automations: SMART_REPORT.automations.map((a) => ({ ...a, reusedSessions: 0 })),
      focus: { ...SMART_REPORT.focus, onePass: { withWorkflow: 0, withoutWorkflow: 0 } },
    });
    expect(empty.avgSpendUsd).toBe(0);
    expect(empty.workstreams[0].avgSpendUsd).toBe(0);
    expect(empty.automations[0].reuseShare).toBe(0);
    expect(empty.onePassWith).toBe(0);
    expect(empty.onePassWithout).toBe(0);
  });
});

describe('readReport', () => {
  const reading = readReport(SMART_REPORT);

  it('states the observation with its denominator', () => {
    expect(reading.shows).toContain('1,310 of 5,500 sessions');
    expect(reading.shows).toContain('In 802 of them');
    expect(reading.shows).toContain('82%');
    expect(reading.shows).toContain('54%');
    expect(reading.shows).toContain('second-largest');
  });

  it('keeps what the report might mean apart from what it shows', () => {
    expect(reading.mightMean).toContain('214 sessions');
    expect(reading.mightMean).toMatch(/suggests/);
  });

  it('says what the report cannot show, and why no name appears', () => {
    expect(reading.cannotShow).toContain('Who built the workflow');
    expect(reading.cannotShow).toContain('“User”');
  });
});
