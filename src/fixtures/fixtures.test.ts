import { describe, expect, it } from 'vitest';
import { STEPS } from '../lib/router';
import { ASKS, COMPANY, DECIDER, GROUND_RULES, LEADERS } from './company';
import { DECISIONS, OWNERSHIP, RECORD_STATIC, STRONG_CHOICES, TRADEOFFS } from './decisions';
import { GUIDE_ENTRIES } from './guide';
import { SOURCES } from './knowledge';
import { ROLE_FIT, ROLE_FIT_INTRO } from './roleFit';
import { SMART_REPORT } from './smartReport';

describe('the framework', () => {
  it('has one ground rule and one decision per step, in step order', () => {
    expect(GROUND_RULES.map((r) => r.stepId)).toEqual(STEPS.map((s) => s.id));
    expect(DECISIONS.map((d) => d.stepId)).toEqual(STEPS.map((s) => s.id));
    for (const rule of GROUND_RULES) {
      const decision = DECISIONS.find((d) => d.id === rule.decisionId)!;
      expect(decision.ruleId).toBe(rule.id);
      expect(decision.stepId).toBe(rule.stepId);
    }
  });

  it('gives every decision three options, exactly one of which keeps the rule', () => {
    const ids = new Set<string>();
    for (const decision of DECISIONS) {
      expect(decision.options).toHaveLength(3);
      const keeps = decision.options.filter((o) => o.verdict === 'keeps');
      expect(keeps.map((o) => o.id)).toEqual([STRONG_CHOICES[decision.id]]);
      for (const option of decision.options) {
        expect(ids.has(option.id), `duplicate option id ${option.id}`).toBe(false);
        ids.add(option.id);
        expect(option.feedback.length).toBeGreaterThan(40);
      }
    }
  });

  it('treats using the report to judge people or decide jobs as out of bounds', () => {
    const outOfBounds = DECISIONS.flatMap((d) => d.options.filter((o) => o.verdict === 'out-of-bounds').map((o) => o.id));
    expect(outOfBounds.sort()).toEqual(['by-person', 'cut-roles']);
  });
});

describe('the ownership options', () => {
  const option = DECISIONS.find((d) => d.id === 'option')!;

  it('describes every option on every trade-off and for every leader', () => {
    for (const o of option.options) {
      const ownership = OWNERSHIP[o.id];
      expect(ownership, o.id).toBeDefined();
      for (const t of TRADEOFFS) expect(ownership.tradeoffs[t.id].length, `${o.id} ${t.id}`).toBeGreaterThan(0);
      for (const leader of LEADERS) expect(ownership.reactions[leader.id].says.length, `${o.id} ${leader.id}`).toBeGreaterThan(0);
    }
  });

  it('gives every part an owner and every leader a reason to sign only in the option that keeps the rule', () => {
    for (const o of option.options) {
      const ownership = OWNERSHIP[o.id];
      const allOwned = ownership.owners.every((row) => row.owned);
      const allSign = LEADERS.every((leader) => ownership.reactions[leader.id].signs);
      expect(allOwned, o.id).toBe(o.verdict === 'keeps');
      expect(allSign, o.id).toBe(o.verdict === 'keeps');
    }
  });
});

describe('the scenario', () => {
  it('is marked synthetic wherever data is defined', () => {
    expect(COMPANY.synthetic).toBe(true);
    expect(SMART_REPORT.synthetic).toBe(true);
  });

  it('has three leaders with three different working styles', () => {
    expect(new Set(LEADERS.map((l) => l.style)).size).toBe(3);
    expect(ASKS).toHaveLength(3);
  });

  it('sets the decision after the report and before the work is due', () => {
    expect(DECIDER.date > SMART_REPORT.generatedOn).toBe(true);
    expect(RECORD_STATIC.checks.length).toBeGreaterThan(0);
  });

  it('gives every source a title, a publisher and a review date', () => {
    for (const source of SOURCES) {
      expect(source.title.length).toBeGreaterThan(0);
      expect(source.publisher.length).toBeGreaterThan(0);
      expect(source.checkedOn, source.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('maps each role-fit row to a step that exists, and admits what is not shown', () => {
    for (const row of ROLE_FIT) {
      if (row.stepId) expect(STEPS.some((s) => s.id === row.stepId)).toBe(true);
      expect(row.notShown.length).toBeGreaterThan(10);
    }
  });
});

/**
 * House style for everything a visitor reads. Sean writes without em dashes or
 * semicolons and avoids a short list of stock words, so the scenario copy does too.
 */
describe('copy', () => {
  const answerContext = { view: 'home' as const, made: 4, kept: 4, total: 4 };
  const copy: string[] = [
    ROLE_FIT_INTRO,
    ...GROUND_RULES.flatMap((r) => [r.title, r.statement]),
    ...LEADERS.flatMap((l) => [l.style, l.ask, l.needs]),
    ...ASKS.map((a) => a.text),
    ...DECISIONS.flatMap((d) => [d.prompt, ...d.options.flatMap((o) => [o.label, o.detail ?? '', o.feedback])]),
    ...Object.values(OWNERSHIP).flatMap((o) => [
      ...o.owners.flatMap((row) => [row.part, row.owner]),
      ...Object.values(o.tradeoffs),
      ...Object.values(o.reactions).map((r) => r.says),
    ]),
    RECORD_STATIC.title,
    ...RECORD_STATIC.notDecidedHere,
    ...RECORD_STATIC.revisit,
    ...RECORD_STATIC.checks.map((c) => c.check),
    ...RECORD_STATIC.openQuestions,
    ...GUIDE_ENTRIES.flatMap((e) => [e.question, ...e.answer(answerContext)]),
    ...ROLE_FIT.flatMap((r) => [r.asked, r.shown, r.notShown]),
    ...SOURCES.flatMap((s) => [s.summary, s.reviewNote ?? '']),
    SMART_REPORT.title,
    ...SMART_REPORT.automations.map((a) => a.description),
    ...SMART_REPORT.recommendations.flatMap((r) => [r.title, r.basis]),
    ...SMART_REPORT.focus.sessions.map((s) => s.summary),
  ];

  it('uses no em dashes and no semicolons', () => {
    for (const text of copy) expect(text, text).not.toMatch(/[—;]/);
  });

  it('avoids stock words', () => {
    const stock = /\b(delve|tapestry|seamless|seamlessly|leverage|leveraging|deep dive|underscore|underscores|testament|landscape)\b/i;
    for (const text of copy) expect(text, text).not.toMatch(stock);
  });
});
