import type { SourceReference } from '../types';

/**
 * A small dated knowledge pack.
 *
 * Official entries are original summaries of pages that were read while this
 * prototype was built, each with the date it was read. Synthetic entries are
 * identified as synthetic. An entry with checkedOn: null has no review date and
 * must be shown as "needs review", never as authoritative.
 */

export const SOURCES: SourceReference[] = [
  {
    id: 'src-smart-reports-doc',
    kind: 'official',
    title: 'Get started with smart reports',
    publisher: 'Claude Help Center',
    url: 'https://support.claude.com/en/articles/16893491-get-started-with-smart-reports',
    summary:
      'Smart reports are an Enterprise analytics feature that is off by default. An owner or admin creates one on demand for a team or department and a range of up to 28 days. Claude reads a sample of transcripts in that scope and reports on workstreams, task outcomes, pain points, work people are automating and recommendations, counted in sessions and spend at list price. Attribution to individuals is off by default. The article says the reports are not designed for evaluating individual performance or making employment decisions.',
    checkedOn: '2026-11-30',
    review: 'reviewed',
  },
  {
    id: 'src-smart-report',
    kind: 'synthetic-report',
    title: 'Larkfield Smart Report: Customer Support',
    publisher: 'Groundwork synthetic fixture',
    summary:
      'A synthetic report for Customer Support covering 2 to 29 November 2026. Its section names, units and attribution setting follow the documented feature. The numbers, labels and session summaries were invented for this demo. Claude did not write it.',
    checkedOn: '2026-11-30',
    review: 'reviewed',
    reviewNote: 'Synthetic. The date is the day the fixture says the report was created.',
  },
  {
    id: 'src-leaders',
    kind: 'synthetic-context',
    title: 'What three leaders asked for, week of 30 November 2026',
    publisher: 'Groundwork synthetic fixture',
    summary:
      'Three requests about the Support triage workflow, from Sales Operations, IT Helpdesk and Finance, and what the VP Customer Support, the Finance business partner and the Head of Internal Tools each said they need. All of it was written for this scenario.',
    checkedOn: '2026-12-04',
    review: 'reviewed',
    reviewNote: 'Synthetic. Written for this scenario.',
  },
  {
    id: 'src-role',
    kind: 'official',
    title: 'Workforce Transformation Program Manager',
    publisher: 'Anthropic careers (Greenhouse)',
    url: 'https://job-boards.greenhouse.io/anthropic/jobs/5497737008',
    summary:
      'The role this concept responds to. A senior People program manager who owns company-wide programs where people, strategy and technology meet. The posting asks for someone who leads cross-team work to a documented decision, builds principles that outlast a change of leadership, clarifies ownership when teams share a problem, works closely with technical teams, uses careful judgment with sensitive information and helps leaders and teams adopt new ways of working.',
    checkedOn: '2026-12-04',
    review: 'reviewed',
  },
  {
    id: 'src-brand',
    kind: 'official',
    title: 'Brand guidelines skill',
    publisher: 'anthropics/skills on GitHub',
    url: 'https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md',
    summary:
      'Lists published brand colours, including the dark, light, light gray, orange and green values that Groundwork uses as starting points. It names Poppins and Lora as its fonts. Groundwork uses different typefaces by choice.',
    checkedOn: '2026-11-25',
    review: 'reviewed',
  },
];

export const SOURCE_BY_ID: Record<string, SourceReference> = Object.fromEntries(SOURCES.map((s) => [s.id, s]));

export const SOURCE_KIND_LABEL: Record<SourceReference['kind'], string> = {
  official: 'Official page',
  'synthetic-report': 'Synthetic report',
  'synthetic-context': 'Synthetic scenario',
};
