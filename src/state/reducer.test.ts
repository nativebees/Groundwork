import { describe, expect, it } from 'vitest';
import { STRONG_CHOICES } from '../fixtures/decisions';
import type { DecisionId } from '../types';
import { createInitialState, reducer } from './reducer';

const AT = '2026-12-04T10:00:00.000Z';

describe('reducer', () => {
  it('starts with nothing opened and nothing chosen', () => {
    const state = createInitialState();
    expect(state.openedWorkstream).toBeNull();
    expect(Object.values(state.choices)).toEqual([null, null, null, null]);
    expect(state.events).toEqual([]);
  });

  it('records the workstream that was opened, once', () => {
    const opened = reducer(createInitialState(), { type: 'signal/open', workstreamId: 'triage' }, AT);
    expect(opened.openedWorkstream).toBe('triage');
    expect(opened.events).toEqual([{ id: 'event-1', type: 'workstream-opened', at: AT, detail: 'triage' }]);
    expect(reducer(opened, { type: 'signal/open', workstreamId: 'triage' }, AT)).toBe(opened);
  });

  it('records a choice and lets it be changed', () => {
    const first = reducer(createInitialState(), { type: 'choice/set', decisionId: 'framing', optionId: 'rollout' }, AT);
    expect(first.choices.framing).toBe('rollout');
    const second = reducer(first, { type: 'choice/set', decisionId: 'framing', optionId: 'ownership' }, AT);
    expect(second.choices.framing).toBe('ownership');
    expect(second.events.map((e) => e.detail)).toEqual(['framing:rollout', 'framing:ownership']);
    expect(reducer(second, { type: 'choice/set', decisionId: 'framing', optionId: 'ownership' }, AT)).toBe(second);
  });

  it('ignores an option that does not belong to the decision', () => {
    const state = createInitialState();
    expect(reducer(state, { type: 'choice/set', decisionId: 'framing', optionId: 'shared' }, AT)).toBe(state);
    expect(reducer(state, { type: 'choice/set', decisionId: 'nonsense' as DecisionId, optionId: 'shared' }, AT)).toBe(state);
  });

  it('gives the same state for the same actions', () => {
    const run = () =>
      (Object.entries(STRONG_CHOICES) as Array<[DecisionId, string]>).reduce(
        (s, [decisionId, optionId]) => reducer(s, { type: 'choice/set', decisionId, optionId }, AT),
        createInitialState(),
      );
    expect(run()).toEqual(run());
  });

  it('keeps the local log short', () => {
    let state = createInitialState();
    for (let i = 0; i < 60; i += 1) {
      state = reducer(state, { type: 'choice/set', decisionId: 'comms', optionId: i % 2 === 0 ? 'wiki' : 'all-hands' }, AT);
    }
    expect(state.events).toHaveLength(40);
    expect(state.counter).toBe(60);
  });

  it('resets to the starting state', () => {
    const chosen = reducer(createInitialState(), { type: 'choice/set', decisionId: 'option', optionId: 'shared' }, AT);
    expect(reducer(chosen, { type: 'state/reset' }, AT)).toEqual(createInitialState());
  });
});
