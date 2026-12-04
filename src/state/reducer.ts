import { DECISION_BY_ID } from '../fixtures/decisions';
import { STATE_VERSION, type AppState, type DecisionId, type LocalEvent } from '../types';

/**
 * One pure reducer. `at` is passed in, so the same actions always give the same
 * state and the tests need no clock.
 */

export type Action =
  | { type: 'signal/open'; workstreamId: string }
  | { type: 'choice/set'; decisionId: DecisionId; optionId: string }
  | { type: 'state/reset' };

export function createInitialState(): AppState {
  return {
    version: STATE_VERSION,
    openedWorkstream: null,
    choices: { 'report-use': null, framing: null, option: null, comms: null },
    events: [],
    counter: 0,
  };
}

/** The local log is small on purpose. It appears in nothing but this browser. */
const MAX_EVENTS = 40;

function withEvent(state: AppState, type: LocalEvent['type'], detail: string, at: string): AppState {
  const counter = state.counter + 1;
  const events = [...state.events, { id: `event-${counter}`, type, at, detail }].slice(-MAX_EVENTS);
  return { ...state, counter, events };
}

export function reducer(state: AppState, action: Action, at: string): AppState {
  switch (action.type) {
    case 'signal/open': {
      if (state.openedWorkstream === action.workstreamId) return state;
      return withEvent({ ...state, openedWorkstream: action.workstreamId }, 'workstream-opened', action.workstreamId, at);
    }
    case 'choice/set': {
      const decision = DECISION_BY_ID[action.decisionId];
      // An unknown decision or option is ignored. Saved state never holds an id the fixtures do not know.
      if (!decision || !decision.options.some((o) => o.id === action.optionId)) return state;
      if (state.choices[action.decisionId] === action.optionId) return state;
      const next = { ...state, choices: { ...state.choices, [action.decisionId]: action.optionId } };
      return withEvent(next, 'choice-made', `${action.decisionId}:${action.optionId}`, at);
    }
    case 'state/reset':
      return createInitialState();
    default:
      return state;
  }
}
