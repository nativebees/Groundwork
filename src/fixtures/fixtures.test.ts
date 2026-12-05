import { describe, expect, it } from 'vitest';
import { addDays } from '../lib/format';
import { SECTIONS, STEPS, isViewId, sectionOf } from '../lib/router';
import { ADOPTION_BASIS, AUDIENCES, FIRST_WEEK, LEFT_OUT_OF_MESSAGES, MOMENTS } from './adoption';
import { ASKS, COMPANY, DATES, DECIDER, GROUND_RULES, LEADERS } from './company';
import { DECISIONS, OWNERSHIP, RECORD_STATIC, STRONG_CHOICES, TRADEOFFS } from './decisions';
import { GUIDE_ENTRIES } from './guide';
import { SOURCES } from './knowledge';
import { ADOPTING_TEAMS, DECLINED_MEASURES, MEASURES } from './measures';
import { AGENDA, ORDERING_QUESTIONS, ORDER_OWNER_NOTE, PROGRAMS, PROGRAM_BY_ID, STAGES } from './portfolio';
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

  it('maps each role-fit row to a view that exists, and admits what is not shown', () => {
    for (const row of ROLE_FIT) {
      if (row.viewId) expect(isViewId(row.viewId), row.id).toBe(true);
      expect(row.notShown.length).toBeGreaterThan(10);
    }
    expect(new Set(ROLE_FIT.map((row) => row.id)).size).toBe(ROLE_FIT.length);
  });
});

describe('the portfolio', () => {
  it('runs every program along six stages, and the first four are the steps of the guide', () => {
    expect(STAGES).toHaveLength(6);
    expect(STAGES.slice(0, STEPS.length).map((s) => s.id)).toEqual(STEPS.map((s) => s.id));
    expect(STAGES.filter((s) => s.part === 'land').map((s) => s.id)).toEqual(['adopt', 'measure']);
  });

  it('gives every view of the switch a home, and puts the steps inside the program', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(['portfolio', 'program', 'adoption', 'measures']);
    for (const section of SECTIONS) expect(sectionOf(section.view)).toBe(section.id);
    for (const step of STEPS) expect(sectionOf(step.id)).toBe('program');
  });

  it('ranks the programs without gaps and works exactly one of them in depth, the first', () => {
    expect(PROGRAMS.map((p) => p.rank).sort()).toEqual(PROGRAMS.map((_, i) => i + 1));
    const inDepth = PROGRAMS.filter((p) => p.inDepth);
    expect(inDepth.map((p) => p.rank)).toEqual([1]);
    for (const program of PROGRAMS) expect(program.whyHere.length, program.id).toBeGreaterThan(30);
  });

  it('writes every link between two programs from both sides', () => {
    for (const program of PROGRAMS) {
      for (const link of program.links) {
        expect(link.programId, program.id).not.toBe(program.id);
        const back = PROGRAM_BY_ID[link.programId].links.some((other) => other.programId === program.id);
        expect(back, `${link.programId} should link back to ${program.id}`).toBe(true);
      }
    }
  });

  it('gives every program a next step, with a date or a named point in the year', () => {
    for (const program of PROGRAMS) {
      if (program.next.date) expect(program.next.date > DATES.today, program.id).toBe(true);
      else expect(program.next.when, program.id).toBeTruthy();
      expect(Boolean(program.next.date) && Boolean(program.next.when), `${program.id} has a date or a label, never both`).toBe(false);
    }
  });

  it('keeps the week ahead inside the week after the scenario’s date', () => {
    for (const item of AGENDA) {
      expect(PROGRAM_BY_ID[item.programId], item.id).toBeDefined();
      expect(item.date > DATES.today && item.date <= addDays(DATES.today, 7), item.id).toBe(true);
    }
    expect(AGENDA.some((item) => item.date === DECIDER.date)).toBe(true);
  });
});

describe('the adoption plan', () => {
  it('follows the choices that keep their ground rules', () => {
    expect(ADOPTION_BASIS).toEqual({ optionId: STRONG_CHOICES.option, commsId: STRONG_CHOICES.comms });
  });

  it('runs in date order, from the decision to the last check', () => {
    const dates = MOMENTS.map((m) => m.date);
    expect(dates).toEqual([...dates].sort());
    expect(MOMENTS[0]).toMatchObject({ kind: 'decision', date: DECIDER.date });
    expect(MOMENTS.find((m) => m.kind === 'live')?.date).toBe(DATES.sharedLive);
    expect(new Set(MOMENTS.map((m) => m.id)).size).toBe(MOMENTS.length);
  });

  it('tells every group after the decision and before go-live', () => {
    for (const audience of AUDIENCES) {
      const moment = MOMENTS.find((m) => m.id === audience.momentId);
      expect(moment?.kind, audience.id).toBe('told');
      expect(moment!.date > DECIDER.date && moment!.date < DATES.sharedLive, audience.id).toBe(true);
    }
    expect(MOMENTS.filter((m) => m.kind === 'told')).toHaveLength(AUDIENCES.length);
  });

  it('puts no usage number and no claim about time saved in any message', () => {
    const figure = /\d+\s?%|\d[\d,]*\s+sessions|\b\d{3,}\b/;
    const saving = /time saved|hours|faster|productiv/i;
    for (const audience of AUDIENCES) {
      for (const line of audience.message.lines) {
        expect(line, audience.id).not.toMatch(figure);
        expect(line, audience.id).not.toMatch(saving);
      }
    }
    expect(LEFT_OUT_OF_MESSAGES.map((item) => item.id)).toEqual(['numbers', 'time-saved', 'names']);
  });

  it('tells each group what changes, what stays and what is asked', () => {
    for (const audience of AUDIENCES) {
      for (const text of [audience.changes, audience.stays, audience.ask, audience.question.answer]) {
        expect(text.length, audience.id).toBeGreaterThan(20);
      }
      expect(audience.message.lines.length, audience.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('the measures', () => {
  it('reads whether it landed, watches one guardrail and asks the people affected', () => {
    expect(new Set(MEASURES.map((m) => m.kind))).toEqual(new Set(['landed', 'guardrail', 'people']));
    expect(MEASURES.filter((m) => m.kind === 'guardrail')).toHaveLength(1);
    expect(ADOPTING_TEAMS).toHaveLength(3);
  });

  it('counts no person and claims no time saved', () => {
    const personal = /per person|per coordinator|each person|hours saved|time saved|productivity/i;
    for (const measure of MEASURES) {
      for (const text of [measure.label, measure.why, measure.day30 ?? '', measure.day90 ?? ''])
        expect(text, measure.id).not.toMatch(personal);
    }
  });

  it('declines the measures that would, each with a reason and something to read in their place', () => {
    expect(DECLINED_MEASURES.map((d) => d.id)).toEqual(['hours-saved', 'per-person', 'per-coordinator']);
    for (const declined of DECLINED_MEASURES) {
      expect(declined.why.length, declined.id).toBeGreaterThan(30);
      expect(declined.instead.length, declined.id).toBeGreaterThan(20);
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
    ...PROGRAMS.flatMap((p) => [
      p.name,
      p.question,
      p.owner,
      p.decider,
      p.standing,
      p.whyHere,
      p.next.text,
      p.next.when ?? '',
      p.affected,
      ...p.links.map((l) => l.how),
    ]),
    ...AGENDA.map((a) => a.text),
    ...ORDERING_QUESTIONS.flatMap((q) => [q.question, q.answer]),
    ORDER_OWNER_NOTE,
    ...MOMENTS.map((m) => m.label),
    ...AUDIENCES.flatMap((a) => [
      a.label,
      a.who,
      a.hearsFrom,
      a.how,
      a.changes,
      a.stays,
      a.ask,
      ...a.message.lines,
      a.question.asks,
      a.question.answer,
    ]),
    ...FIRST_WEEK.flatMap((s) => [s.when, s.text]),
    ...LEFT_OUT_OF_MESSAGES.flatMap((item) => [item.what, item.why]),
    ...MEASURES.flatMap((m) => [
      m.label,
      m.why,
      m.baseline?.text ?? '',
      m.baseline?.note ?? '',
      m.day30 ?? '',
      m.day90 ?? '',
      m.source,
      m.owner,
    ]),
    ...DECLINED_MEASURES.flatMap((d) => [d.label, d.askedBy, d.why, d.instead]),
  ];

  it('uses no em dashes and no semicolons', () => {
    for (const text of copy) expect(text, text).not.toMatch(/[—;]/);
  });

  it('avoids stock words', () => {
    const stock = /\b(delve|tapestry|seamless|seamlessly|leverage|leveraging|deep dive|underscore|underscores|testament|landscape)\b/i;
    for (const text of copy) expect(text, text).not.toMatch(stock);
  });
});
