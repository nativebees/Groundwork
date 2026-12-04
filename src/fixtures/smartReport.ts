import type { SmartReport } from '../types';
import { REPORT_OWNER } from './company';

/**
 * A synthetic Smart Report for Larkfield's Customer Support department.
 *
 * Smart reports are a real Claude Enterprise feature. This report is not real.
 * Its section names, its units (sessions and spend at list price), its 28-day
 * limit and its attribution setting follow the public help article. Every
 * number, label and session summary was invented, and Claude did not write it.
 */
export const SMART_REPORT: SmartReport = {
  id: 'report-support-2026-11',
  synthetic: true,
  title: 'Customer Support: how the team uses Claude',
  scope: { kind: 'department', name: 'Customer Support' },
  products: ['Chat'],
  period: { start: '2026-11-02', end: '2026-11-29', days: 28 },
  generatedOn: '2026-11-30',
  sharedBy: REPORT_OWNER,
  attribution: 'off',
  workstreams: [
    { id: 'ticket-replies', label: 'Ticket replies', sessions: 2140, spendUsd: 1412.4 },
    { id: 'triage', label: 'Triage and routing', sessions: 1310, spendUsd: 486.1 },
    { id: 'kb-articles', label: 'Help-centre articles', sessions: 820, spendUsd: 905.3 },
    { id: 'escalations', label: 'Escalation summaries', sessions: 610, spendUsd: 688.2 },
    { id: 'handover', label: 'Shift handover notes', sessions: 380, spendUsd: 171.0 },
    { id: 'other', label: 'Other', sessions: 240, spendUsd: 147.0 },
  ],
  automations: [
    {
      workstreamId: 'triage',
      description: 'A saved workflow sorts new tickets by product area and urgency, then drafts the routing note.',
      reusedSessions: 802,
    },
    {
      workstreamId: 'handover',
      description: 'A saved template turns the shift’s open tickets into a handover note.',
      reusedSessions: 141,
    },
    {
      workstreamId: 'ticket-replies',
      description: 'Saved reply patterns cover the five most common questions.',
      reusedSessions: 364,
    },
  ],
  painPoints: [
    { id: 'pasted-instructions', label: 'Workflow instructions pasted in by hand', sessions: 388 },
    { id: 'answer-differs', label: 'Answer differed from the help-centre article', sessions: 251 },
    { id: 'connector', label: 'A connector that wasn’t set up', sessions: 64 },
    { id: 'tool-failure', label: 'Tool failures', sessions: 22 },
  ],
  recommendations: [
    {
      id: 'rec-shared-home',
      title: 'Give the triage workflow one shared home',
      basis: '214 triage sessions pasted the workflow instructions in by hand.',
      workstreamId: 'triage',
    },
    {
      id: 'rec-urgency-rule',
      title: 'Agree the urgency rule for new product areas',
      basis: '96 triage sessions were re-sorted after the urgency rule was questioned.',
      workstreamId: 'triage',
    },
    {
      id: 'rec-help-centre',
      title: 'Connect the help-centre source',
      basis: '251 sessions produced an answer that differed from the published article.',
    },
  ],
  focus: {
    workstreamId: 'triage',
    outcomes: [
      { id: 'achieved', label: 'Done in one pass', sessions: 932 },
      { id: 'reworked', label: 'Done after rework', sessions: 301 },
      { id: 'not-achieved', label: 'Not finished', sessions: 77 },
    ],
    onePass: { withWorkflow: 658, withoutWorkflow: 274 },
    painPoints: [
      { id: 'pasted-instructions', label: 'Workflow instructions pasted in by hand', sessions: 214 },
      { id: 'urgency-rule', label: 'Re-sorted after the urgency rule was questioned', sessions: 96 },
    ],
    sessions: [
      {
        id: 'session-1',
        summary:
          'Sorted 46 overnight tickets by product area and urgency with the saved workflow, then drafted routing notes for two queues.',
        product: 'Chat',
        date: '2026-11-24',
        outputType: 'Routing note',
        costUsd: 1.12,
      },
      {
        id: 'session-2',
        summary:
          'Pasted the triage instructions in from a message, then sorted 18 tickets. Two were re-sorted after the urgency rule was questioned.',
        product: 'Chat',
        date: '2026-11-19',
        outputType: 'Routing note',
        costUsd: 0.94,
      },
    ],
  },
};
