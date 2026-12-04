import { useState } from 'react';
import { ChevronRight, Database } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatDate, formatDateRange } from '../../lib/format';
import { formatCount, formatUsd, percent, totalOf, type SmartReportSummary } from '../../rules/smartReport';
import type { SmartReport, SmartReportCount } from '../../types';
import { Collapse, CountUp } from '../ui/motion';

/**
 * A synthetic Smart Report. Its section names, units and attribution line follow
 * the documented feature. The layout is Groundwork's own and the numbers are
 * invented, which the card says on its face.
 *
 * Marks follow the chart palette: terracotta for sessions, blue for spend. Every
 * bar has its figure beside it, so nothing is read by colour alone.
 */

type TabId = 'workstreams' | 'automating' | 'pain-points' | 'recommendations';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'workstreams', label: 'Workstreams' },
  { id: 'automating', label: 'Automating their own work' },
  { id: 'pain-points', label: 'Most common pain points' },
  { id: 'recommendations', label: 'Recommendations' },
];

const OUTCOME_CLASS: Record<string, string> = {
  achieved: 'bg-chart-project',
  reworked: 'bg-chart-focus',
  'not-achieved': 'bg-ink',
};

function Outcomes({ counts, label }: { counts: SmartReportCount[]; label: string }) {
  const total = totalOf(counts);
  return (
    <div>
      <div
        className="flex h-2.5 w-full gap-[2px]"
        role="img"
        aria-label={`${label}. ${counts.map((c) => `${c.label}: ${c.sessions} of ${total} sessions`).join('. ')}.`}
      >
        {counts.map((c) => (
          <span
            key={c.id}
            className={cn('h-full min-w-[4px] first:rounded-l-full last:rounded-r-full', OUTCOME_CLASS[c.id])}
            style={{ flexGrow: c.sessions, flexBasis: 0 }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
        {counts.map((c) => (
          <li key={c.id} className="flex items-center gap-2 text-[13px]">
            <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-[3px]', OUTCOME_CLASS[c.id])} />
            {c.label}
            <span className="tabular font-semibold">{formatCount(c.sessions)}</span>
            <span className="tabular text-ink-2">{percent(c.sessions, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RankedCounts({ counts, of }: { counts: SmartReportCount[]; of: number }) {
  const max = Math.max(...counts.map((c) => c.sessions));
  return (
    <ul className="flex flex-col gap-3">
      {counts.map((c, i) => (
        <li key={c.id}>
          <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
            <span>{c.label}</span>
            <span className="tabular shrink-0 text-ink-2">
              <span className="font-semibold text-ink">{formatCount(c.sessions)}</span> sessions, {percent(c.sessions, of)}%
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
            <span
              className="origin-bar block h-full rounded-full bg-ink-2"
              style={{ width: `${(c.sessions / max) * 100}%`, ['--i' as string]: i }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

interface Props {
  report: SmartReport;
  summary: SmartReportSummary;
  opened: string | null;
  onOpen: (workstreamId: string) => void;
}

export function SmartReportCard({ report, summary, opened, onOpen }: Props) {
  const [tab, setTab] = useState<TabId>('workstreams');
  const maxShare = Math.max(...summary.workstreams.flatMap((w) => [w.sessionShare, w.spendShare]));
  const openedRow = summary.workstreams.find((w) => w.id === opened) ?? null;
  const reuseByWorkstream = Object.fromEntries(summary.automations.map((a) => [a.workstreamId, a]));

  const openWorkstream = (id: string) => {
    setTab('workstreams');
    onOpen(id);
  };

  return (
    <section
      className="overflow-hidden rounded-[18px] border border-rule-strong bg-paper shadow-float"
      aria-labelledby="smart-report-title"
      data-testid="smart-report"
    >
      <div className="plate-grid bg-ink px-5 pt-4 pb-5 text-canvas sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1 text-[12.5px] text-canvas/75">
            Analytics <ChevronRight size={13} aria-hidden="true" /> Smart reports
          </p>
          <p
            className="flex items-center gap-1.5 text-[12px] text-canvas/85"
            title="The section names and units follow the documented feature. The numbers and layout are Groundwork’s."
          >
            <Database size={12} aria-hidden="true" /> Synthetic report, modeled on the real feature
          </p>
        </div>
        <h2 id="smart-report-title" className="font-display mt-3 text-[26px] text-canvas sm:text-[32px]">
          {report.title}
        </h2>
        <p className="mt-1.5 max-w-[86ch] text-[12.5px] leading-relaxed text-canvas/80" data-testid="smart-report-scope">
          {report.scope.name} department, {report.products.join(', ')}. {formatDateRange(report.period.start, report.period.end)},{' '}
          {report.period.days} days. Created by {report.sharedBy.name} ({report.sharedBy.role}) on {formatDate(report.generatedOn)}, with
          attribution to individuals {report.attribution}.
        </p>
        <dl className="mt-4 grid grid-cols-3 border-t border-canvas/20 pt-3.5">
          {[
            { label: 'Sessions analysed', node: <CountUp value={summary.sessions} /> },
            { label: 'Spend at list price', node: <CountUp value={summary.spendUsd} format={(n) => formatUsd(n)} /> },
            { label: 'Average per session', node: <CountUp value={summary.avgSpendUsd} format={(n) => formatUsd(n, 2)} /> },
          ].map((stat, i) => (
            <div key={stat.label} className={cn(i > 0 && 'border-l border-canvas/20 pl-4 sm:pl-6')}>
              <dt className="text-[12px] text-canvas/75">{stat.label}</dt>
              <dd className="font-display mt-0.5 text-[24px] leading-tight text-canvas sm:text-[32px]">{stat.node}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        role="tablist"
        aria-label="Report sections"
        className="scroll-quiet flex gap-1 overflow-x-auto border-b border-rule px-4 sm:gap-4 sm:px-7"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`report-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="report-panel"
            onClick={() => setTab(t.id)}
            data-testid={`report-tab-${t.id}`}
            className={cn(
              '-mb-px shrink-0 border-b-2 px-1 pt-3 pb-2.5 text-[13px] whitespace-nowrap transition-colors duration-150',
              tab === t.id ? 'border-terracotta font-semibold text-ink' : 'border-transparent text-ink-2 hover:text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id="report-panel" role="tabpanel" aria-labelledby={`report-tab-${tab}`} className="px-4 pt-4 pb-5 sm:px-7" key={tab}>
        {tab === 'workstreams' && (
          <div className="animate-fade">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] text-ink-2">Share of sessions and share of spend. Choose a workstream to open it.</p>
              <ul className="flex gap-4 text-[12.5px] text-ink-2" aria-label="Legend">
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px] bg-chart-focus" /> Sessions
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px] bg-chart-project" /> Spend
                </li>
              </ul>
            </div>
            <ul className="flex flex-col">
              {summary.workstreams.map((w, i) => {
                const on = opened === w.id;
                const reuse = reuseByWorkstream[w.id];
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      aria-expanded={on}
                      onClick={() => onOpen(w.id)}
                      data-testid={`ws-${w.id}`}
                      className={cn(
                        'grid w-full grid-cols-1 items-center gap-x-5 gap-y-1.5 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 sm:grid-cols-[230px_minmax(0,1fr)_104px]',
                        on ? 'bg-terracotta-wash' : 'hover:bg-surface-soft',
                      )}
                    >
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={cn('text-[14px]', on && 'font-semibold')}>{w.label}</span>
                        {reuse && (
                          <span className="tabular rounded-full border border-rule-strong bg-paper px-2 py-[2px] text-[11.5px] text-ink-2">
                            {reuse.reuseShare}% from a saved workflow
                          </span>
                        )}
                      </span>
                      <span className="flex flex-col gap-1">
                        {[
                          { share: w.sessionShare, className: 'bg-chart-focus', label: 'sessions' },
                          { share: w.spendShare, className: 'bg-chart-project', label: 'spend' },
                        ].map((bar) => (
                          <span key={bar.label} className="flex items-center gap-2">
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                              <span
                                className={cn(
                                  'origin-bar block h-full rounded-full transition-opacity duration-300',
                                  bar.className,
                                  opened !== null && !on && 'opacity-45',
                                )}
                                style={{ width: `${(bar.share / maxShare) * 100}%`, ['--i' as string]: i }}
                              />
                            </span>
                            <span className="tabular w-9 text-right text-[12px] text-ink-2">{bar.share}%</span>
                          </span>
                        ))}
                      </span>
                      <span className="tabular text-[13px] text-ink-2 sm:text-right">{formatCount(w.sessions)} sessions</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <Collapse open={openedRow !== null}>
              {openedRow && (
                <div className="mt-3 rounded-xl border border-rule bg-surface-soft px-4 py-4 sm:px-5" data-testid="ws-drilldown">
                  <p className="text-[14px]">
                    <span className="font-semibold">{openedRow.label}.</span>{' '}
                    <span className="tabular text-ink-2">
                      {formatCount(openedRow.sessions)} sessions, {formatUsd(openedRow.spendUsd)} at list price,{' '}
                      {formatUsd(openedRow.avgSpendUsd, 2)} a session.
                    </span>
                  </p>
                  {openedRow.isFocus ? (
                    <div className="mt-4 grid gap-x-8 gap-y-5 lg:grid-cols-2">
                      <div>
                        <p className="eyebrow mb-2">Task outcomes</p>
                        <Outcomes counts={report.focus.outcomes} label={`Task outcomes for ${openedRow.label}`} />
                        <p className="mt-4 text-[13.5px] leading-relaxed">
                          <span className="tabular font-semibold">
                            {formatCount(summary.focusAutomation.reusedSessions)} of {formatCount(openedRow.sessions)}
                          </span>{' '}
                          sessions start from the saved workflow. Of those,{' '}
                          <span className="tabular font-semibold">{summary.onePassWith}%</span> are done in one pass. Without it,{' '}
                          <span className="tabular font-semibold">{summary.onePassWithout}%</span>.
                        </p>
                        <p className="eyebrow mt-5 mb-2">Most common pain points</p>
                        <RankedCounts counts={report.focus.painPoints} of={openedRow.sessions} />
                      </div>
                      <div>
                        <p className="eyebrow mb-2">Sessions, ranked by cost</p>
                        <ul className="flex flex-col gap-2.5">
                          {report.focus.sessions.map((session) => (
                            <li key={session.id} className="rounded-lg border border-rule bg-paper px-3.5 py-3">
                              <p className="text-[13px] leading-snug">{session.summary}</p>
                              <p className="tabular mt-1.5 text-[12px] text-ink-2">
                                User, {session.product}, {formatDate(session.date)}, {session.outputType}, {formatUsd(session.costUsd, 2)}
                              </p>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-2 text-[12px] text-ink-2">Attribution is off, so each session shows “User”.</p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-[13px] text-ink-2">
                      This demo follows one workstream in depth. {summary.focus.label} is where most sessions start from a workflow the team
                      saved for itself, so the guide opens that one.
                    </p>
                  )}
                </div>
              )}
            </Collapse>
          </div>
        )}

        {tab === 'automating' && (
          <div className="animate-fade">
            <p className="mb-3 text-[13px] text-ink-2">Workstreams where sessions start from a workflow the team saved for itself.</p>
            <ul className="flex flex-col">
              {summary.automations.map((a, i) => (
                <li key={a.workstreamId} className="border-t border-rule py-3 first:border-t-0 first:pt-0">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-[14.5px] font-semibold">{a.label}</span>
                    <span className="tabular text-[13px] text-ink-2">
                      <span className="font-semibold text-ink">
                        {formatCount(a.reusedSessions)} of {formatCount(a.sessions)}
                      </span>{' '}
                      sessions, {a.reuseShare}%
                    </span>
                  </p>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                    <span
                      className="origin-bar block h-full rounded-full bg-chart-focus"
                      style={{ width: `${a.reuseShare}%`, ['--i' as string]: i }}
                    />
                  </div>
                  <p className="mt-1.5 text-[13px] leading-snug text-ink-2">{a.description}</p>
                  {a.isFocus && (
                    <button
                      type="button"
                      className="mt-1.5 text-[13px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
                      onClick={() => openWorkstream(a.workstreamId)}
                      data-testid="automation-open"
                    >
                      Open this workstream
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === 'pain-points' && (
          <div className="animate-fade">
            <p className="mb-3 text-[13px] text-ink-2">Across every workstream in scope.</p>
            <RankedCounts counts={report.painPoints} of={summary.sessions} />
          </div>
        )}

        {tab === 'recommendations' && (
          <ol className="flex animate-fade flex-col">
            {report.recommendations.map((r, i) => (
              <li key={r.id} className="grid grid-cols-[28px_1fr] gap-x-2 border-t border-rule py-3 first:border-t-0 first:pt-0">
                <span className="font-display text-[22px] leading-none text-terracotta-deep" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <p className="text-[14.5px] font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-2">{r.basis}</p>
                  {r.workstreamId === report.focus.workstreamId && (
                    <button
                      type="button"
                      className="mt-1.5 text-[13px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
                      onClick={() => openWorkstream(r.workstreamId!)}
                    >
                      Open this workstream
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="border-t border-rule bg-surface-soft px-5 py-2.5 text-[12px] leading-snug text-ink-2 sm:px-7">
        Smart reports read a sample of transcripts in scope. They are not designed for evaluating individual performance or making
        employment decisions.
      </p>
    </section>
  );
}
