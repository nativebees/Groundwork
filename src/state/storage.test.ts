import { describe, expect, it } from 'vitest';
import { STRONG_CHOICES } from '../fixtures/decisions';
import { buildRecord } from '../rules/record';
import { createExampleStorage } from './example';
import { createInitialState } from './reducer';
import { STORAGE_KEY, createMemoryStorage, createStorage, isValidState, loadState, serializeState } from './storage';

describe('storage', () => {
  it('uses its own key, so it never reads another prototype’s saved state', () => {
    expect(STORAGE_KEY).toBe('groundwork.state.v1');
  });

  it('round-trips a state through memory storage', () => {
    const storage = createMemoryStorage();
    const state = { ...createInitialState(), choices: { ...createInitialState().choices, ...STRONG_CHOICES } };
    expect(storage.write(serializeState(state))).toBe(true);
    expect(loadState(storage)).toEqual({ state, issue: null });
    storage.clear();
    expect(loadState(storage)).toEqual({ state: null, issue: null });
  });

  it('falls back to memory when browser storage is missing', () => {
    // The unit tests run in Node, where there is no localStorage at all.
    expect(createStorage().kind).toBe('memory');
  });

  it('accepts only a state it fully understands', () => {
    const state = createInitialState();
    expect(isValidState(state)).toBe(true);
    expect(isValidState({ ...state, version: 2 })).toBe(false);
    expect(isValidState({ ...state, choices: { ...state.choices, framing: 'made-up' } })).toBe(false);
    expect(isValidState({ ...state, choices: { framing: null } })).toBe(false);
    expect(isValidState({ ...state, openedWorkstream: 7 })).toBe(false);
    expect(isValidState(null)).toBe(false);
    expect(isValidState('text')).toBe(false);
  });

  it('discards saved data it cannot read, and says so', () => {
    const storage = createMemoryStorage();
    storage.write('{not json');
    expect(loadState(storage)).toEqual({ state: null, issue: 'corrupt' });
    expect(storage.read()).toBeNull();
    storage.write(JSON.stringify({ version: 1, program: {} }));
    expect(loadState(storage).issue).toBe('corrupt');
  });
});

describe('the worked example', () => {
  it('replays the four choices that keep every ground rule', () => {
    const { state } = loadState(createExampleStorage());
    expect(state).not.toBeNull();
    const record = buildRecord(state!);
    expect(record.status).toBe('ready');
    expect(record.kept).toBe(4);
    expect(state!.openedWorkstream).toBe('triage');
  });

  it('lives in memory and never touches browser storage', () => {
    expect(createExampleStorage().kind).toBe('memory');
  });
});
