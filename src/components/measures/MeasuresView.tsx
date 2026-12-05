import type { ReactNode } from 'react';
import { ArrowRight, CircleAlert, CircleCheck, CircleDashed, CircleSlash } from 'lucide-react';
import { DECLINED_MEASURES, MEASURE_KIND_LABEL } from '../../fixtures/measures';
import { SMART_REPORT } from '../../fixtures/smartReport';
import { cn } from '../../lib/cn';
import { formatDate, formatDateRange } from '../../lib/format';
import { hrefFor } from '../../lib/router';
import { CHECK_DATES, decisionHealth, measures, onePassSplit, type HealthStatus } from '../../rules/measures';
import { checkRules } from '../../rules/record';
import { formatCount } from '../../rules/smartReport';
import { useStore } from '../../state/store';
import type { Measure } from '../../types';
import { useGuideDock } from '../GuideDock';
import { StepNav, ViewHeader } from '../StepParts';
import { Meter } from '../ui/Meter';
import { Tag } from '../ui/primitives';

/**
 * Stage 6. What will be read after the decision, agreed before it. The page has
 * two kinds of figure and keeps them apart: readings that exist today (the record
 * and the November report) and readings that do not exist yet, which are hatched.
 */

const MEASURES = measures();
const SPLIT = onePassSplit();

const STATUS: Record<HealthStatus, { icon: ReactNode; className: string }> = {
  ready: { icon: <CircleCheck size={17} aria-hidden="true" />, className: 'text-sage-deep' },
  gaps: { icon: <CircleAlert size={17} aria-hidden="true" />, className: 'text-terracotta-deep' },
  open: { icon: <CircleDashed size={17} aria-hidden="true" />, className: 'text-ink-2' },
};

const COLUMNS = {
  baseline: 'Baseline, November 2026',
  day30: `Day 30, ${formatDate(CHECK_DATES.day30)}`,
  day90: `Day 90, ${formatDate(CHECK_DATES.day90)}`,
  source: 'Read from, and by whom',
};

/** Said once in the header of each later column, and beside each later cell when the table is stacked. */
const LATER_NOTE = 'Not due. Should show';

/** The label a cell carries when the table is stacked on a narrow screen. The header row says the same to assistive technology. */
function CellLabel({ children, note }: { children: string; note?: string }) {
  return (
    <span className="mb-1 block text-[12.5px] font-semibold text-ink-2 lg:hidden" aria-hidden="true">
      {children}
      {note && <span className="block font-normal">{note}</span>}
    </span>
  );
}

/** What a later read should show. The hatched bar is the reading that does not exist yet. */
function Later({ text }: { text: string | null }) {
  if (text === null) return <p className="text-[13.5px] leading-snug text-ink-2">Nothing is read at this point.</p>;
  return (
    <>
      <span className="hatch block h-2.5 rounded-[3px]" aria-hidden="true" />
      <span className="sr-only">No reading yet. </span>
      <p className="mt-2 text-[14px] leading-snug">{text}</p>
    </>
  );
}

function MeasureRow({ measure, i }: { measure: Measure; i: number }) {
  const { baseline } = measure;
  const cell = 'block px-4 py-3 align-top sm:px-6 lg:table-cell lg:px-4 lg:py-5 lg:first:pl-6 lg:last:pr-6';
  return (
    <tr
      role="row"
      className="block border-t border-rule py-2 first:border-t-0 sm:grid sm:grid-cols-3 lg:table-row lg:py-0"
      data-testid={`measure-${measure.id}`}
    >
      <th role="rowheader" scope="row" className={cn(cell, 'text-left font-normal sm:col-span-3')}>
        <Tag tone="outline">{MEASURE_KIND_LABEL[measure.kind]}</Tag>
        <span className="mt-2 block text-[15.5px] leading-snug font-semibold">{measure.label}</span>
        <span className="mt-1 block text-[13.5px] leading-snug text-ink-2">{measure.why}</span>
      </th>
      <td role="cell" className={cell}>
        <CellLabel>{COLUMNS.baseline}</CellLabel>
        <p
          className={cn('leading-tight font-semibold', baseline.ratio ? 'text-[22px]' : 'text-[15px]')}
          data-testid={`baseline-${measure.id}`}
        >
          {baseline.text}
        </p>
        {baseline.ratio && (
          <Meter
            className="mt-2"
            part={baseline.ratio.part}
            whole={baseline.ratio.whole}
            tone={measure.baselineFrom === 'report' ? 'focus' : 'ink'}
            detail={`${measure.label}: ${baseline.note ?? baseline.text}`}
            i={i}
          />
        )}
        {baseline.note && <p className="mt-1.5 text-[12.5px] leading-snug text-ink-2">{baseline.note}</p>}
      </td>
      <td role="cell" className={cell}>
        <CellLabel note={measure.day30 === null ? undefined : LATER_NOTE}>{COLUMNS.day30}</CellLabel>
        <Later text={measure.day30} />
      </td>
      <td role="cell" className={cell}>
        <CellLabel note={measure.day90 === null ? undefined : LATER_NOTE}>{COLUMNS.day90}</CellLabel>
        <Later text={measure.day90} />
      </td>
      <td role="cell" className={cn(cell, 'sm:col-span-3')}>
        <CellLabel>{COLUMNS.source}</CellLabel>
        <p className="text-[13.5px] leading-snug">{measure.source}</p>
        <p className="mt-1 text-[13.5px] leading-snug text-ink-2">Owner: {measure.owner}</p>
      </td>
    </tr>
  );
}

export function MeasuresView() {
  const { state } = useStore();
  const dock = useGuideDock();
  const health = decisionHealth(state);
  const ruleStatus = checkRules(state).find((check) => check.rule.number === 1)!.status;
  const th = 'px-4 py-3 text-left align-bottom text-[12.5px] font-semibold text-ink-2 first:pl-6 last:pr-6';

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-10 pb-28 sm:px-6 sm:pt-14" data-testid="measures">
      <ViewHeader eyebrow="Stage 6 of 6, Measure" title="Know whether it held." ruleNumber={1} status={ruleStatus}>
        Five measures, agreed before the decision so that nobody chooses the flattering ones afterwards. Each one describes the work, and
        none counts a person. Nothing after go-live on {formatDate(CHECK_DATES.live)} has been measured, and the page shows that as empty.
      </ViewHeader>

      <section
        className="mt-10 grid overflow-hidden rounded-[18px] border border-rule-strong bg-paper shadow-float lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]"
        aria-labelledby="health-title"
        data-testid="health"
        data-status={health.status}
      >
        <div className="border-b border-rule px-5 py-6 sm:px-7 lg:border-r lg:border-b-0">
          <p className="text-[12.5px] font-semibold text-ink-2">Today, read from the record</p>
          <h2 id="health-title" className="font-display mt-1 max-w-[16ch] text-[26px] leading-tight sm:text-[30px]">
            Is the decision ready to hold?
          </h2>
          <p className={cn('mt-3 flex items-start gap-2 text-[14.5px] leading-snug font-semibold', STATUS[health.status].className)}>
            <span className="mt-[1px] shrink-0">{STATUS[health.status].icon}</span>
            <span data-testid="health-line">{health.line}</span>
          </p>
          <a
            href={hrefFor('record')}
            className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
          >
            Open the record <ArrowRight size={14} aria-hidden="true" />
          </a>
        </div>
        <ul className="flex flex-col justify-center gap-5 px-5 py-6 sm:px-7">
          {health.meters.map((meter, i) => (
            <li key={meter.id} data-testid={`health-${meter.id}`} data-open={meter.open}>
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-[14.5px]">{meter.label}</span>
                <span className="shrink-0 text-[15px] font-semibold">{meter.open ? 'Open' : `${meter.part} of ${meter.whole}`}</span>
              </p>
              <Meter
                className="mt-1.5"
                part={meter.part}
                whole={meter.whole}
                empty={meter.open}
                detail={`${meter.label}: ${meter.open ? meter.note : `${meter.part} of ${meter.whole}. ${meter.note}`}`}
                i={i}
              />
              <p className="mt-1.5 text-[12.5px] text-ink-2">{meter.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="table-title">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="table-title" className="font-display text-[26px] sm:text-[30px]">
            What gets read, and when.
          </h2>
          <p className="flex items-center gap-2 text-[13px] text-ink-2">
            <span className="hatch block h-2.5 w-9 rounded-[3px]" aria-hidden="true" />
            No reading yet
          </p>
        </div>

        <div className="mt-6 overflow-hidden rounded-[18px] border border-rule-strong bg-paper shadow-float">
          <table role="table" className="block w-full border-collapse lg:table lg:table-fixed" data-testid="measures-table">
            <caption className="sr-only">
              Five measures, each with its baseline from November 2026 and what the reads at day 30 and day 90 should show. No read after
              go-live has happened yet.
            </caption>
            <thead role="rowgroup" className="sr-only lg:not-sr-only lg:table-header-group">
              <tr role="row" className="border-b border-rule bg-surface-soft">
                <th role="columnheader" scope="col" className={cn(th, 'lg:w-[27%]')}>
                  Measure
                </th>
                <th role="columnheader" scope="col" className={cn(th, 'lg:w-[17%]')}>
                  {COLUMNS.baseline}
                </th>
                {[COLUMNS.day30, COLUMNS.day90].map((label) => (
                  <th key={label} role="columnheader" scope="col" className={cn(th, 'lg:w-[19%]')}>
                    <span className="block">{label}</span>
                    <span className="mt-1 block font-normal">{LATER_NOTE}</span>
                  </th>
                ))}
                <th role="columnheader" scope="col" className={cn(th, 'lg:w-[18%]')}>
                  {COLUMNS.source}
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block lg:table-row-group">
              {MEASURES.map((measure, i) => (
                <MeasureRow key={measure.id} measure={measure} i={i} />
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-[84ch] text-[13px] leading-snug text-ink-2">
          Baselines come from the synthetic Smart Report for {formatDateRange(SMART_REPORT.period.start, SMART_REPORT.period.end)} and from
          the scenario. What each read should show is a proposal. Clay bars are shares of sessions, as on the report.
        </p>
      </section>

      <section className="mt-14 grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]" aria-labelledby="guardrail-title">
        <div>
          <h2 id="guardrail-title" className="font-display max-w-[16ch] text-[26px] sm:text-[30px]">
            The guardrail, as it stood in November.
          </h2>
          <p className="mt-3 max-w-[40ch] text-[14.5px] leading-relaxed text-ink-2">
            The share of triage sessions done in one pass. If the shared version loses something Support’s version had, the first bar falls.
            A fall sends you back to Support with a question.
          </p>
          <button
            type="button"
            className="mt-3 text-left text-[14px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
            onClick={() => dock.ask('guardrail')}
            data-testid="ask-guardrail"
          >
            What is the guardrail for?
          </button>
        </div>
        <figure className="rounded-[18px] border border-rule-strong bg-paper px-5 py-5 shadow-paper sm:px-7" data-testid="guardrail-chart">
          <figcaption className="text-[12.5px] font-semibold text-ink-2">
            Triage sessions done in one pass, {formatDateRange(SMART_REPORT.period.start, SMART_REPORT.period.end)}
          </figcaption>
          <ul className="mt-4 flex flex-col gap-5">
            {SPLIT.map((bar, i) => (
              <li key={bar.id} data-testid={`split-${bar.id}`}>
                <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                  <span className="text-[14.5px]">{bar.label}</span>
                  <span className="text-[13.5px] text-ink-2">
                    <span className="text-[17px] font-semibold text-ink">{bar.share}%</span> {formatCount(bar.part)} of{' '}
                    {formatCount(bar.whole)} sessions
                  </span>
                </p>
                <Meter
                  className="mt-1.5"
                  part={bar.part}
                  whole={bar.whole}
                  tone="focus"
                  focusable
                  detail={`${bar.label}: ${formatCount(bar.part)} of ${formatCount(bar.whole)} sessions done in one pass, ${bar.share}%`}
                  i={i}
                />
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between text-[12px] text-ink-2" aria-hidden="true">
            <span>0%</span>
            <span>100%</span>
          </p>
          <p className="mt-3 border-t border-rule pt-3 text-[12.5px] leading-snug text-ink-2">
            Synthetic figures from the Smart Report in step 1. Attribution is off, so no session is tied to a person.
          </p>
        </figure>
      </section>

      <section className="mt-14" aria-labelledby="declined-title">
        <h2 id="declined-title" className="font-display text-[26px] sm:text-[30px]">
          Asked for, and left off.
        </h2>
        <p className="mt-3 max-w-[66ch] text-[14.5px] leading-relaxed text-ink-2">
          Three measures were requested and declined. Each request got a reason and something to read in its place.
        </p>
        <ul className="mt-6 grid border-t border-rule-strong md:grid-cols-3" data-testid="declined">
          {DECLINED_MEASURES.map((item) => (
            <li
              key={item.id}
              className="border-b border-rule px-1 py-5 md:border-r md:border-b-0 md:px-5 md:first:pl-1 md:last:border-r-0"
              data-testid={`declined-${item.id}`}
            >
              <p className="flex items-start gap-1.5 text-[12.5px] leading-snug font-semibold text-ink-2">
                <CircleSlash size={14} className="mt-[1.5px] shrink-0" aria-hidden="true" />
                <span>Left off. Asked for by {item.askedBy}</span>
              </p>
              <p className="font-display mt-2 text-[22px] leading-tight">{item.label}</p>
              <p className="mt-2 text-[14px] leading-snug">{item.why}</p>
              <p className="mt-2 text-[14px] leading-snug text-ink-2">
                <span className="font-semibold text-ink">In its place. </span>
                {item.instead}
              </p>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-4 text-left text-[14px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
          onClick={() => dock.ask('no-hours')}
          data-testid="ask-no-hours"
        >
          Why is there no figure for time saved?
        </button>
      </section>

      <StepNav
        back="adoption"
        backLabel="Back to the adoption plan"
        next="home"
        nextLabel="Back to the portfolio"
        testId="next-portfolio"
      />
    </div>
  );
}
