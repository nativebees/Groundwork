import { describe, expect, it } from 'vitest';
import { DECIDER, GROUND_RULES } from '../fixtures/company';
import { DECISIONS, STRONG_CHOICES } from '../fixtures/decisions';
import { createInitialState, reducer } from '../state/reducer';
import type { AppState, DecisionId } from '../types';
import { buildRecord, checkRules, exportFileName, recordMarkdown, stepProgress } from './record';

const AT = '2026-12-04T10:00:00.000Z';

function withChoices(choices: Partial<Record<DecisionId, string>>): AppState {
  let state = createInitialState();
  for (const [decisionId, optionId] of Object.entries(choices)) {
    state = reducer(state, { type: 'choice/set', decisionId: decisionId as DecisionId, optionId }, AT);
  }
  return state;
}

describe('buildRecord', () => {
  it('starts as a draft with every ground rule open', () => {
    const record = buildRecord(createInitialState());
    expect(record.status).toBe('draft');
    expect(record.kept).toBe(0);
    expect(record.rules.map((r) => r.status)).toEqual(['open', 'open', 'open', 'open']);
    expect(record.question.value).toBeNull();
    expect(record.recommendation.value).toBeNull();
    expect(record.owners).toEqual([]);
  });

  it('is ready to hand over when all four ground rules are kept', () => {
    const record = buildRecord(withChoices(STRONG_CHOICES));
    expect(record.status).toBe('ready');
    expect(record.kept).toBe(4);
    expect(record.total).toBe(4);
    expect(record.rules.every((r) => r.status === 'kept')).toBe(true);
    expect(record.question.gap).toBeNull();
    expect(record.recommendation.value?.label).toBe('One home, named owners');
    expect(record.owners.every((row) => row.owned)).toBe(true);
    expect(record.hearing.value).toContain('The two coordinators');
  });

  it('marks the parts nobody owns when the option leaves gaps', () => {
    const record = buildRecord(withChoices({ ...STRONG_CHOICES, option: 'leave' }));
    expect(record.status).toBe('draft');
    expect(record.kept).toBe(3);
    expect(record.rules.find((r) => r.rule.id === 'rule-owners')?.status).toBe('broken');
    expect(record.owners.filter((row) => !row.owned).map((row) => row.part)).toContain('The copies in Sales and IT');
    expect(record.recommendation.gap).toContain('Hana has nothing to plan against');
  });

  it('flags a framing that makes an employment decision from a usage report', () => {
    const record = buildRecord(withChoices({ ...STRONG_CHOICES, framing: 'cut-roles' }));
    expect(record.rules.find((r) => r.rule.id === 'rule-question')?.status).toBe('broken');
    expect(record.question.gap).toContain('employment decision resting on a usage report');
  });

  it('never decides the staffing question, whatever is chosen', () => {
    for (const framing of DECISIONS.find((d) => d.id === 'framing')!.options) {
      const record = buildRecord(withChoices({ ...STRONG_CHOICES, framing: framing.id }));
      expect(record.notDecidedHere[0]).toContain('February planning');
      expect(record.notDecidedHere[0]).toContain('the usage report is not part of it');
    }
  });

  it('always names the decider, who is not the program manager', () => {
    const record = buildRecord(createInitialState());
    expect(record.preparedFor.name).toBe(DECIDER.name);
    expect(record.preparedBy).toBe('People program manager');
  });

  it('builds the evidence from the report, so it cannot drift from the numbers', () => {
    expect(buildRecord(createInitialState()).evidence.shows).toContain('1,310 of 5,500 sessions');
  });
});

describe('checkRules', () => {
  it('returns one check per ground rule, in order', () => {
    expect(checkRules(createInitialState()).map((c) => c.rule.number)).toEqual(GROUND_RULES.map((r) => r.number));
  });

  it('carries the reason a rule is broken', () => {
    const checks = checkRules(withChoices({ comms: 'wiki' }));
    const people = checks.find((c) => c.rule.id === 'rule-people')!;
    expect(people.status).toBe('broken');
    expect(people.note).toContain('rumour');
  });
});

describe('stepProgress', () => {
  it('marks a step done once its choice is made', () => {
    expect(stepProgress(createInitialState())).toEqual({ signal: false, frame: false, align: false, record: false });
    expect(stepProgress(withChoices({ framing: 'rollout' }))).toEqual({ signal: false, frame: true, align: false, record: false });
  });
});

describe('recordMarkdown', () => {
  it('exports a complete record with its status and owners', () => {
    const markdown = recordMarkdown(buildRecord(withChoices(STRONG_CHOICES)), AT);
    expect(markdown).toContain('# Decision record: Who owns the triage workflow');
    expect(markdown).toContain('- Status: Ready to hand over (4 of 4 ground rules kept)');
    expect(markdown).toContain('| Triage rules and change approval | Customer Support (Marcus Bell) |');
    expect(markdown).toContain('## Checks (proposed, not measured)');
    expect(markdown).toContain('Larkfield is a synthetic company');
    expect(markdown).toContain('no model was called');
    expect(markdown).not.toMatch(/undefined|null|\[object/);
  });

  it('writes open sections and gaps plainly in a draft', () => {
    const markdown = recordMarkdown(buildRecord(withChoices({ option: 'centralise' })), AT);
    expect(markdown).toContain('- Status: Draft (0 of 4 ground rules kept)');
    expect(markdown).toContain('_Not chosen yet._');
    expect(markdown).toContain('> Gap: Consistent, and it moves the judgement away');
    expect(markdown).toContain('**Nobody in Support**');
    expect(markdown).not.toMatch(/undefined|\[object/);
  });

  it('names the file by date', () => {
    expect(exportFileName(AT)).toBe('groundwork-decision-record-2026-12-04.md');
  });
});
