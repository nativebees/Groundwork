import { describe, expect, it } from 'vitest';
import { STRONG_CHOICES } from '../fixtures/decisions';
import { createInitialState } from '../state/reducer';
import type { AppState, DecisionId } from '../types';
import { agenda, inDepthStanding, portfolioRows } from './portfolio';

function withChoices(choices: Partial<Record<DecisionId, string>>): AppState {
  const state = createInitialState();
  return { ...state, choices: { ...state.choices, ...choices } };
}

const WEAK: Record<DecisionId, string> = { 'report-use': 'forward', framing: 'rollout', option: 'centralise', comms: 'wiki' };

describe('the program worked in depth', () => {
  it('starts at the signal, with nothing chosen', () => {
    expect(inDepthStanding(createInitialState())).toEqual({
      stage: 'signal',
      standing: 'The Smart Report is in. Nothing has been chosen yet.',
    });
  });

  it('moves one stage for each choice made, in order', () => {
    expect(inDepthStanding(withChoices({ 'report-use': 'conversation' })).stage).toBe('frame');
    expect(inDepthStanding(withChoices({ 'report-use': 'conversation', framing: 'ownership' })).stage).toBe('align');
    expect(inDepthStanding(withChoices({ 'report-use': 'conversation', framing: 'ownership', option: 'shared' })).stage).toBe('record');
  });

  it('stands at the first step that is still open, however far the visitor skipped ahead', () => {
    expect(inDepthStanding(withChoices({ option: 'shared', comms: 'builders-first' })).stage).toBe('signal');
    expect(inDepthStanding(withChoices({ 'report-use': 'conversation', comms: 'builders-first' })).stage).toBe('frame');
  });

  it('reaches adoption only when the record keeps every ground rule', () => {
    const ready = inDepthStanding(withChoices(STRONG_CHOICES));
    expect(ready.stage).toBe('adopt');
    expect(ready.standing).toContain('ready to hand over');

    const draft = inDepthStanding(withChoices(WEAK));
    expect(draft.stage).toBe('record');
    expect(draft.standing).toBe('The record is not ready to hand over. It keeps 0 of 4 ground rules.');
  });
});

describe('portfolioRows', () => {
  it('lists the programs in the order they need attention', () => {
    const rows = portfolioRows(createInitialState());
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3, 4]);
    expect(rows.map((r) => r.id)).toEqual(['triage', 'report-rules', 'manager-guide', 'role-review']);
  });

  it('writes each program’s stage in words, so the track is never the only signal', () => {
    const rows = portfolioRows(createInitialState());
    expect(rows.map((r) => r.stageLine)).toEqual([
      'At Signal, stage 1 of 6',
      'At Align, stage 3 of 6',
      'At Adopt, stage 5 of 6',
      'Not started',
    ]);
    expect(rows.map((r) => r.stageIndex)).toEqual([0, 2, 4, null]);
  });

  it('moves only the program worked in depth when the visitor makes choices', () => {
    const before = portfolioRows(createInitialState());
    const after = portfolioRows(withChoices(STRONG_CHOICES));
    expect(after[0].stageLine).toBe('At Adopt, stage 5 of 6');
    expect(after[0].standing).not.toBe(before[0].standing);
    expect(after.slice(1)).toEqual(before.slice(1));
  });
});

describe('agenda', () => {
  it('runs in date order', () => {
    const dates = agenda().map((item) => item.date);
    expect(dates).toEqual([...dates].sort());
  });
});
