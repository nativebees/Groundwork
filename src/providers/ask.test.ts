import { describe, expect, it, vi } from 'vitest';
import { GUIDE_ENTRIES, type GuideContext } from '../fixtures/guide';
import { SOURCE_BY_ID } from '../fixtures/knowledge';
import { isViewId, type ViewId } from '../lib/router';
import { LiveAskProvider, ScenarioAskProvider, activeAskProvider, matchEntry, tokenize, validateLiveAnswer } from './ask';

const context: GuideContext = { view: 'signal', made: 0, kept: 0, total: 4 };

describe('the reviewed answer set', () => {
  it('cites only sources that exist', () => {
    for (const entry of GUIDE_ENTRIES) for (const id of entry.sourceIds) expect(SOURCE_BY_ID[id], `${entry.id} cites ${id}`).toBeDefined();
  });

  it('answers every entry at the start and at the end without empty paragraphs', () => {
    for (const entry of GUIDE_ENTRIES) {
      for (const made of [0, 4]) {
        const paragraphs = entry.answer({ ...context, made, kept: made });
        expect(paragraphs.length).toBeGreaterThan(0);
        for (const p of paragraphs) expect(p.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('finds its own questions', () => {
    for (const entry of GUIDE_ENTRIES) expect(matchEntry(entry.question)?.id, entry.question).toBe(entry.id);
  });

  it('never claims to be a model', () => {
    for (const entry of GUIDE_ENTRIES) {
      const text = entry.answer(context).join(' ');
      expect(text).not.toMatch(/Claude (wrote|generated|says|thinks)/);
    }
  });
});

describe('matchEntry', () => {
  it('drops filler words', () => {
    expect(tokenize('What is the Smart Report?')).toEqual(['smart', 'report']);
  });

  it('matches free text to the closest entry', () => {
    expect(matchEntry('can the report decide the headcount for those roles')?.id).toBe('report-limits');
    expect(matchEntry('is this really claude answering me')?.id).toBe('is-this-claude');
    expect(matchEntry('smart reports')?.id).toBe('what-is-smart-report');
    expect(matchEntry('how do I handle a leader who resists process')?.id).toBe('resist-process');
    expect(matchEntry('which program should I work on first, what is the priority')?.id).toBe('priorities');
    expect(matchEntry('are people being tracked or monitored')?.id).toBe('usage-tracked');
    expect(matchEntry('how many hours did this save')?.id).toBe('no-hours');
  });

  it('returns nothing for empty or unrelated text', () => {
    expect(matchEntry('')).toBeNull();
    expect(matchEntry('zxqv plumbus')).toBeNull();
    expect(matchEntry('weather forecast tomorrow in Lisbon')).toBeNull();
  });
});

describe('ScenarioAskProvider', () => {
  const provider = new ScenarioAskProvider();

  it('is labeled as scripted and never as live', () => {
    expect(provider.mode).toBe('scenario');
    expect(provider.label).toBe('Scripted answers');
    expect(provider.label).not.toMatch(/claude|live/i);
  });

  it('answers a known entry and does not offer it again', async () => {
    const response = await provider.ask({ text: '', entryId: 'what-is-smart-report', context });
    expect(response.kind).toBe('entry');
    expect(response.sourceIds).toContain('src-smart-reports-doc');
    expect(response.suggestions.map((s) => s.id)).not.toContain('what-is-smart-report');
  });

  it('says so when nothing matches, and offers what it can answer', async () => {
    const response = await provider.ask({ text: 'zxqv plumbus', context });
    expect(response.kind).toBe('none');
    expect(response.sourceIds).toEqual([]);
    expect(response.paragraphs[0]).toContain('don’t have a reviewed answer');
    expect(response.suggestions.length).toBeGreaterThan(0);
  });

  it('offers four suggestions on every view, and each one belongs to that view', () => {
    const views: ViewId[] = ['home', 'program', 'signal', 'frame', 'align', 'record', 'adoption', 'measures'];
    for (const view of views) {
      expect(isViewId(view)).toBe(true);
      const suggestions = provider.suggestions({ ...context, view });
      expect(suggestions.length, view).toBeGreaterThanOrEqual(3);
      for (const s of suggestions) expect(GUIDE_ENTRIES.find((e) => e.id === s.id)?.views, s.id).toContain(view);
    }
  });
});

describe('validateLiveAnswer', () => {
  const allowed = ['src-a', 'src-b'];

  it('accepts paragraphs with allowed sources', () => {
    expect(validateLiveAnswer({ paragraphs: ['A grounded answer.'], sourceIds: ['src-a'] }, allowed)).toEqual({
      paragraphs: ['A grounded answer.'],
      sourceIds: ['src-a'],
    });
    expect(validateLiveAnswer({ paragraphs: ['No citations.'] }, allowed)?.sourceIds).toEqual([]);
  });

  it('rejects a source that was not supplied', () => {
    expect(validateLiveAnswer({ paragraphs: ['Answer.'], sourceIds: ['src-invented'] }, allowed)).toBeNull();
  });

  it('rejects malformed shapes', () => {
    expect(validateLiveAnswer(null, allowed)).toBeNull();
    expect(validateLiveAnswer('text', allowed)).toBeNull();
    expect(validateLiveAnswer({ paragraphs: [] }, allowed)).toBeNull();
    expect(validateLiveAnswer({ paragraphs: ['  '] }, allowed)).toBeNull();
    expect(validateLiveAnswer({ paragraphs: [42] }, allowed)).toBeNull();
    expect(validateLiveAnswer({ paragraphs: Array(7).fill('Too many.') }, allowed)).toBeNull();
    expect(validateLiveAnswer({ paragraphs: ['x'.repeat(1200)] }, allowed)).toBeNull();
  });
});

describe('LiveAskProvider', () => {
  const ok = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

  it('posts the question with the source pack and no credential', async () => {
    const fetcher = ok({ paragraphs: ['From the route.'], sourceIds: ['src-smart-reports-doc'] });
    const response = await new LiveAskProvider('https://example.test/ask', fetcher).ask({ text: 'q'.repeat(900), context });
    expect(response.kind).toBe('live');
    expect(response.paragraphs).toEqual(['From the route.']);
    const [url, init] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://example.test/ask');
    expect(Object.keys(init.headers as Record<string, string>)).toEqual(['content-type']);
    const body = JSON.parse(init.body as string);
    expect(body.question).toHaveLength(600);
    expect(body.sources.map((s: { id: string }) => s.id)).toContain('src-smart-reports-doc');
  });

  it('falls back to a scripted answer, and says so, when the route fails', async () => {
    const response = await new LiveAskProvider('https://example.test/ask', ok({}, 500)).ask({ text: 'What is a Smart Report?', context });
    expect(response.kind).toBe('entry');
    expect(response.providerId).toBe('scenario-ask');
    expect(response.paragraphs[0]).toBe('The live connection did not answer, so this is a scripted answer.');
  });

  it('falls back when the answer cites a source it was not given', async () => {
    const fetcher = ok({ paragraphs: ['Confident.'], sourceIds: ['src-made-up'] });
    const response = await new LiveAskProvider('https://example.test/ask', fetcher).ask({ text: 'smart reports', context });
    expect(response.kind).not.toBe('live');
  });

  it('falls back when the network throws', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    const response = await new LiveAskProvider('https://example.test/ask', fetcher).ask({ text: 'zxqv plumbus', context });
    expect(response.kind).toBe('none');
  });
});

describe('activeAskProvider', () => {
  it('is scripted unless an https route is configured', () => {
    expect(activeAskProvider('').mode).toBe('scenario');
    expect(activeAskProvider('http://insecure.test/ask').mode).toBe('scenario');
    expect(activeAskProvider('/api/ask').mode).toBe('scenario');
    expect(activeAskProvider('https://example.test/ask').mode).toBe('live');
  });

  it('is scripted in this build', () => {
    expect(activeAskProvider().mode).toBe('scenario');
  });
});
