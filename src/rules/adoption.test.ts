import { describe, expect, it } from 'vitest';
import { STRONG_CHOICES } from '../fixtures/decisions';
import { createInitialState } from '../state/reducer';
import type { AppState, DecisionId } from '../types';
import { adoptionFileName, adoptionMarkdown, audienceRows, planBasis, planRecommendation } from './adoption';

function withChoices(choices: Partial<Record<DecisionId, string>>): AppState {
  const state = createInitialState();
  return { ...state, choices: { ...state.choices, ...choices } };
}

describe('audienceRows', () => {
  it('numbers the groups in the order they are told and gives each a day', () => {
    const rows = audienceRows();
    expect(rows.map((r) => r.order)).toEqual([1, 2, 3, 4, 5]);
    for (const row of rows) {
      expect(row.moment.kind, row.id).toBe('told');
      expect(row.moment.date, row.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('tells the two coordinators first, as ground rule 4 asks', () => {
    const rows = audienceRows();
    expect(rows[0].id).toBe('builders');
    expect(rows[0].hearsFrom).toBe('Marcus Bell');
    for (const row of rows.slice(1)) expect(row.moment.date >= rows[0].moment.date, row.id).toBe(true);
  });
});

describe('planBasis', () => {
  it('is built on the option that gives every part an owner', () => {
    expect(planRecommendation()).toBe('One home, named owners');
  });

  it('says so when the visitor has no recommendation yet', () => {
    const basis = planBasis(createInitialState());
    expect(basis.fit).toBe('open');
    expect(basis.note).toContain('no recommendation yet');
  });

  it('names the difference when the record recommends another option', () => {
    const basis = planBasis(withChoices({ option: 'leave', comms: 'builders-first' }));
    expect(basis.fit).toBe('differs');
    expect(basis.note).toContain('“Leave it with Support”');
    expect(basis.note).toContain('“One home, named owners”');
  });

  it('answers the open question of who hears first', () => {
    const basis = planBasis(withChoices({ option: 'shared' }));
    expect(basis.fit).toBe('open');
    expect(basis.note).toContain('the two coordinators, from Marcus');
  });

  it('holds to ground rule 4 when the record tells people in another order', () => {
    const basis = planBasis(withChoices({ option: 'shared', comms: 'all-hands' }));
    expect(basis.fit).toBe('differs');
    expect(basis.note).toContain('ground rule 4');
  });

  it('matches a record that keeps both rules', () => {
    expect(planBasis(withChoices(STRONG_CHOICES)).fit).toBe('matches');
  });
});

describe('adoptionMarkdown', () => {
  const markdown = adoptionMarkdown('2026-12-05T09:30:00.000Z');

  it('is labelled as synthetic and as drafts', () => {
    expect(markdown).toContain('# Adoption plan: Who owns the triage workflow');
    expect(markdown).toContain('Larkfield is a synthetic company');
    expect(markdown).toContain('the messages are drafts that nobody has received');
    expect(markdown).toContain('Groundwork is not an Anthropic product');
    expect(markdown).toContain('Exported 5 Dec 2026');
  });

  it('carries every group, the dates, the first week and what is left out', () => {
    for (const row of audienceRows()) {
      expect(markdown).toContain(`### ${row.order}. ${row.label}`);
      expect(markdown).toContain(`They will ask: ${row.question.asks}`);
    }
    expect(markdown).toContain('Draft message, from Marcus Bell:');
    expect(markdown).toContain('- 11 Dec 2026: Imani decides');
    expect(markdown).toContain('- 8 Jan 2027: Shared version live');
    expect(markdown).toContain('1. Day 1: Name one person who owns your team’s routing rules.');
    expect(markdown).toContain('## Left out of every message');
    expect(markdown.endsWith('\n')).toBe(true);
  });

  it('is named by the day it was exported', () => {
    expect(adoptionFileName('2026-12-05T09:30:00.000Z')).toBe('groundwork-adoption-plan-2026-12-05.md');
  });
});
