import { DECISIONS, STRONG_CHOICES } from '../fixtures/decisions';
import { SMART_REPORT } from '../fixtures/smartReport';
import { createInitialState, reducer, type Action } from './reducer';
import { createMemoryStorage, serializeState } from './storage';

/**
 * The worked example: the same four choices a visitor can make, replayed through
 * the same reducer. It lives in memory, so it never touches the visitor's own run.
 */
export function createExampleStorage() {
  let state = createInitialState();
  let time = Date.parse('2026-12-04T10:00:00Z');
  const apply = (action: Action) => {
    state = reducer(state, action, new Date(time).toISOString());
    time += 60_000;
  };
  apply({ type: 'signal/open', workstreamId: SMART_REPORT.focus.workstreamId });
  for (const decision of DECISIONS) apply({ type: 'choice/set', decisionId: decision.id, optionId: STRONG_CHOICES[decision.id] });

  const storage = createMemoryStorage();
  storage.write(serializeState(state));
  return storage;
}
