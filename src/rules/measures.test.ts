import { describe, expect, it } from 'vitest';
import { STRONG_CHOICES } from '../fixtures/decisions';
import { createInitialState } from '../state/reducer';
import type { AppState, DecisionId } from '../types';
import { CHECK_DATES, decisionHealth, measures, onePassSplit } from './measures';

function withChoices(choices: Partial<Record<DecisionId, string>>): AppState {
  const state = createInitialState();
  return { ...state, choices: { ...state.choices, ...choices } };
}

const WEAK: Record<DecisionId, string> = { 'report-use': 'forward', framing: 'rollout', option: 'centralise', comms: 'wiki' };

describe('measures', () => {
  const all = measures();
  const byId = Object.fromEntries(all.map((m) => [m.id, m]));

  it('gives every measure a baseline, a source and an owner', () => {
    expect(all).toHaveLength(5);
    for (const measure of all) {
      expect(measure.baseline.text.length, measure.id).toBeGreaterThan(0);
      expect(measure.source.length, measure.id).toBeGreaterThan(0);
      expect(measure.owner.length, measure.id).toBeGreaterThan(0);
    }
  });

  it('takes the session baselines from the synthetic report, so they cannot drift from it', () => {
    expect(byId.pasted.baseline).toEqual({ text: '16%', ratio: { part: 214, whole: 1310 }, note: '214 of 1,310 sessions' });
    expect(byId['one-pass'].baseline).toEqual({ text: '71%', ratio: { part: 932, whole: 1310 }, note: '932 of 1,310 sessions' });
    expect(byId.pasted.baselineFrom).toBe('report');
    expect(byId['one-pass'].baselineFrom).toBe('report');
    expect(byId['teams-on-shared'].baselineFrom).toBe('scenario');
  });

  it('starts with no team on the shared version', () => {
    expect(byId['teams-on-shared'].baseline.ratio).toEqual({ part: 0, whole: 3 });
  });

  it('sets the checks 30 and 90 days after go-live', () => {
    expect(CHECK_DATES).toEqual({ live: '2027-01-08', day30: '2027-02-07', day90: '2027-04-08' });
  });
});

describe('onePassSplit', () => {
  it('splits one-pass sessions by whether they started from the saved workflow', () => {
    const [withWorkflow, without] = onePassSplit();
    expect(withWorkflow).toMatchObject({ id: 'with', part: 658, whole: 802, share: 82 });
    expect(without).toMatchObject({ id: 'without', part: 274, whole: 508, share: 54 });
  });

  it('adds up to the baseline of the guardrail measure', () => {
    const split = onePassSplit();
    const guardrail = measures().find((m) => m.id === 'one-pass')!;
    expect(split[0].part + split[1].part).toBe(guardrail.baseline.ratio!.part);
    expect(split[0].whole + split[1].whole).toBe(guardrail.baseline.ratio!.whole);
  });
});

describe('decisionHealth', () => {
  it('shows every reading as open before any choice is made', () => {
    const health = decisionHealth(createInitialState());
    expect(health.status).toBe('open');
    expect(health.line).toBe('A draft. Some choices are still open.');
    expect(health.meters.map((m) => m.open)).toEqual([true, true, true]);
  });

  it('reads a record that keeps every rule as ready', () => {
    const health = decisionHealth(withChoices(STRONG_CHOICES));
    expect(health.status).toBe('ready');
    expect(health.meters.map((m) => [m.id, m.part, m.whole, m.open])).toEqual([
      ['rules', 4, 4, false],
      ['owners', 4, 4, false],
      ['leaders', 3, 3, false],
    ]);
    expect(health.meters.map((m) => m.note)).toEqual(['Every rule holds', 'Nothing is left with nobody', 'All three can live with it']);
  });

  it('counts what is unowned and who would object when the choices leave gaps', () => {
    const health = decisionHealth(withChoices(WEAK));
    expect(health.status).toBe('gaps');
    expect(health.line).toContain('Not ready to hand over');
    const byId = Object.fromEntries(health.meters.map((m) => [m.id, m]));
    expect(byId.rules).toMatchObject({ part: 0, whole: 4, note: '4 broken' });
    expect(byId.owners).toMatchObject({ part: 1, whole: 4, note: '3 left with nobody' });
    expect(byId.leaders).toMatchObject({ part: 1, whole: 3, note: '2 would object' });
  });

  it('stays a draft while a choice is open, and reads the choices already made', () => {
    const health = decisionHealth(withChoices({ option: 'shared' }));
    expect(health.status).toBe('open');
    const byId = Object.fromEntries(health.meters.map((m) => [m.id, m]));
    expect(byId.rules).toMatchObject({ part: 1, whole: 4, open: false, note: '1 of 4 choices made' });
    expect(byId.owners).toMatchObject({ part: 4, whole: 4, open: false });
    expect(byId.leaders).toMatchObject({ part: 3, whole: 3, open: false });
  });
});
