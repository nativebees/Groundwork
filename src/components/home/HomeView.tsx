import { useId, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { COMPANY, DATES } from '../../fixtures/company';
import { SOURCE_BY_ID } from '../../fixtures/knowledge';
import { ORDERING_QUESTIONS, ORDER_OWNER_NOTE, ORDER_SET_ON, PROGRAM_BY_ID } from '../../fixtures/portfolio';
import { cn } from '../../lib/cn';
import { formatDate, formatDayMonth, formatWeekday } from '../../lib/format';
import { hrefFor } from '../../lib/router';
import { agenda, portfolioRows, type ProgramRow } from '../../rules/portfolio';
import { useStore } from '../../state/store';
import { useGuideDock } from '../GuideDock';
import { StageLabels, StageTrack } from '../portfolio/StageTrack';
import { Collapse } from '../ui/motion';
import { LinkButton } from '../ui/primitives';
import { Banner } from './Banner';

/**
 * The portfolio. Four programs in the order they need attention, each with the
 * reason for its place, where it stands on the six stages and what happens next.
 * The first program is the one this demo works in depth, and its place on the
 * board follows the visitor's own run.
 */

/** One grid for the board's header and every row, so the stage names sit over the pegs. */
const BOARD_GRID = 'lg:grid-cols-[40px_minmax(0,1fr)_264px_minmax(0,216px)_40px] lg:gap-x-8';

function ProgramItem({ row, open, onToggle }: { row: ProgramRow; open: boolean; onToggle: () => void }) {
  const panelId = useId();
  return (
    <li className="border-t border-rule first:border-t-0" data-testid={`program-${row.id}`} data-stage={row.stage ?? 'none'}>
      <div className={cn('grid grid-cols-[30px_minmax(0,1fr)_40px] gap-x-3 gap-y-4 px-4 py-5 sm:px-6 lg:items-start', BOARD_GRID)}>
        <span className="font-display text-[30px] leading-none text-terracotta-deep" aria-hidden="true">
          {row.rank}
        </span>

        <div className="min-w-0">
          <h3 className="font-display text-[21px] leading-tight sm:text-[23px]">
            <span className="sr-only">Program {row.rank}: </span>
            {row.name}
          </h3>
          <p className="mt-1.5 max-w-[56ch] text-[14px] leading-snug text-ink-2">{row.whyHere}</p>
        </div>

        <div className="col-start-2 min-w-0 lg:col-start-auto lg:pt-1.5">
          <StageTrack stageIndex={row.stageIndex} className="w-full max-w-[264px]" />
          <p className="mt-2.5 text-[13px] text-ink-2" data-testid={`program-stage-${row.id}`}>
            {row.stageLine}
          </p>
        </div>

        <div className="col-start-2 min-w-0 lg:col-start-auto">
          <p className="text-[12.5px] text-ink-2 lg:sr-only">Next</p>
          <p className="text-[15px] font-semibold">
            {row.next.date ? `${formatWeekday(row.next.date)} ${formatDayMonth(row.next.date)}` : row.next.when}
          </p>
          <p className="mt-0.5 text-[13.5px] leading-snug text-ink-2">{row.next.text}</p>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          data-testid={`program-toggle-${row.id}`}
          className="col-start-3 row-start-1 flex h-9 w-9 items-center justify-center justify-self-end rounded-full border border-rule-strong bg-paper text-ink-2 transition-colors duration-150 hover:border-ink hover:text-ink lg:col-start-auto lg:row-start-auto"
        >
          <ChevronDown size={17} aria-hidden="true" className={cn('transition-transform duration-300', open && 'rotate-180')} />
          <span className="sr-only">Details for {row.name}</span>
        </button>
      </div>

      <Collapse open={open}>
        <div id={panelId} className="px-4 pb-6 sm:px-6 lg:pr-[104px] lg:pl-[96px]" data-testid={`program-details-${row.id}`}>
          <div className="grid gap-x-12 gap-y-6 border-t border-rule pt-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div>
              <p className="text-[12.5px] font-semibold text-ink-2">The question</p>
              <p className="font-display mt-1 max-w-[40ch] text-[19px] leading-[1.28]">{row.question}</p>
              <dl className="mt-4">
                {[
                  { term: 'Where it stands', body: row.standing },
                  { term: 'Decides', body: row.decider },
                  { term: 'Runs it', body: row.owner },
                  { term: 'Affects', body: row.affected },
                ].map((item) => (
                  <div key={item.term} className="grid gap-x-5 gap-y-0.5 border-t border-rule py-2.5 sm:grid-cols-[124px_minmax(0,1fr)]">
                    <dt className="text-[13px] text-ink-2">{item.term}</dt>
                    <dd className="text-[14px] leading-snug">{item.body}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <p className="text-[12.5px] font-semibold text-ink-2">Where it touches the others</p>
              <ul className="mt-1.5">
                {row.links.map((link) => {
                  const other = PROGRAM_BY_ID[link.programId];
                  return (
                    <li key={link.programId} className="border-t border-rule py-2.5 first:border-t-0">
                      <p className="text-[13.5px] font-semibold">
                        Program {other.rank}, {other.name}
                      </p>
                      <p className="mt-0.5 text-[13.5px] leading-snug text-ink-2">{link.how}</p>
                    </li>
                  );
                })}
              </ul>
              {row.inDepth ? (
                <LinkButton
                  href={hrefFor('program')}
                  variant="accent"
                  className="mt-4"
                  iconAfter={<ArrowRight size={15} aria-hidden="true" />}
                  testId="board-open-program"
                >
                  Open this program
                </LinkButton>
              ) : (
                <p className="mt-4 text-[13px] leading-snug text-ink-2">
                  Shown in summary. Program 1 is the one this demo works from the signal to the measures.
                </p>
              )}
            </div>
          </div>
        </div>
      </Collapse>
    </li>
  );
}

export function HomeView() {
  const { state } = useStore();
  const dock = useGuideDock();
  const role = SOURCE_BY_ID['src-role'];
  const rows = portfolioRows(state);
  const week = agenda();
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(rows.map((row) => [row.id, row.inDepth])));

  return (
    <div data-testid="home">
      <div className="mx-auto max-w-[1180px] px-4 pt-6 sm:px-6 sm:pt-8">
        <Banner />
        <p className="mt-8 max-w-[74ch] text-[17px] leading-relaxed text-ink-2">
          Groundwork is a working model of a People program manager’s desk. Four programs sit in the order they need attention, each with
          the reason for its place. The first is worked from a signal in a Claude Smart Report to a one-page decision record, then to the
          adoption plan and the measures that follow it.
        </p>
      </div>

      <section className="mx-auto max-w-[1180px] px-4 pt-12 pb-16 sm:px-6" aria-labelledby="board-title">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="board-title" className="font-display max-w-[24ch] text-[30px] sm:text-[38px]">
            Four programs, in the order they need you.
          </h2>
          <p className="text-[13px] text-ink-2">Order set on {formatDate(ORDER_SET_ON)}</p>
        </div>

        <div className="mt-6 overflow-hidden rounded-[18px] border border-rule-strong bg-paper shadow-float" data-testid="board">
          <div
            className={cn(
              'hidden border-b border-rule bg-surface-soft px-6 py-3 text-[12.5px] text-ink-2 lg:grid lg:items-center',
              BOARD_GRID,
            )}
            aria-hidden="true"
          >
            <span />
            <span>Program, and why it sits here</span>
            <StageLabels />
            <span>Next</span>
            <span />
          </div>
          <ol>
            {rows.map((row) => (
              <ProgramItem key={row.id} row={row} open={open[row.id]} onToggle={() => setOpen((o) => ({ ...o, [row.id]: !o[row.id] }))} />
            ))}
          </ol>
        </div>
        <p className="mt-3 max-w-[80ch] text-[13px] leading-snug text-ink-2">
          Every program moves along the same six stages. Four lead to a decision record, and two follow it. Program 1 moves on this board as
          you make its choices.
        </p>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 pb-16 sm:px-6" aria-labelledby="week-title">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="week-title" className="font-display text-[30px] sm:text-[38px]">
            The week ahead.
          </h2>
          <p className="text-[13px] text-ink-2">From {formatDate(DATES.today)}, the day this scenario is set on</p>
        </div>
        <ol className="mt-6 grid border-t border-rule-strong md:grid-cols-4" data-testid="week">
          {week.map((item) => {
            const program = PROGRAM_BY_ID[item.programId];
            return (
              <li
                key={item.id}
                className="border-b border-rule px-1 py-5 md:border-r md:border-b-0 md:px-4 md:first:pl-1 md:last:border-r-0"
              >
                <p className="font-display text-[22px] leading-none">
                  {formatWeekday(item.date)} {formatDayMonth(item.date)}
                </p>
                <p className="mt-2.5 text-[14.5px] leading-snug">{item.text}</p>
                <p className="mt-2 text-[13px] leading-snug text-ink-2">
                  Program {program.rank}, {program.name}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="border-y border-rule bg-paper">
        <div className="mx-auto grid max-w-[1180px] gap-x-14 gap-y-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div>
            <h2 className="font-display max-w-[15ch] text-[30px] sm:text-[38px]">How the order is set.</h2>
            <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink-2">{ORDER_OWNER_NOTE}</p>
            <button
              type="button"
              className="mt-4 text-[14px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
              onClick={() => dock.ask('parked')}
              data-testid="ask-parked"
            >
              Why is the role review last?
            </button>
          </div>
          <ol className="flex flex-col" data-testid="ordering">
            {ORDERING_QUESTIONS.map((item) => (
              <li key={item.id} className="border-t border-rule py-5 first:border-t-0 first:pt-0">
                <p className="font-display text-[23px]">{item.question}</p>
                <p className="mt-1.5 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{item.answer}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 pt-16 pb-24 sm:px-6" aria-labelledby="role-title">
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <h2 id="role-title" className="font-display max-w-[15ch] text-[30px] sm:text-[38px]">
            Built for one role.
          </h2>
          <div>
            <p className="max-w-[62ch] text-[16px] leading-relaxed">
              Workforce Transformation Program Manager at Anthropic. The posting describes someone who owns the priorities of several
              company-wide programs, brings each to a principled, documented decision and helps teams take up new ways of working.
              Groundwork shows four programs held at once, and follows one of them from the signal to the measures.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
              <a
                href={role.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
              >
                Read the posting <ArrowUpRight size={14} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <button
                type="button"
                className="font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
                onClick={() => dock.ask('role')}
                data-testid="hero-ask"
              >
                Ask the guide about it
              </button>
            </div>
            <p className="mt-6 max-w-[62ch] border-t border-rule pt-5 text-[13.5px] leading-relaxed text-ink-2">
              Smart reports are a real Claude Enterprise feature. {COMPANY.name}, its people, its four programs, its report and every number
              here are invented, and the guidance is scripted. This is an independent concept by Sean Gillespie. It is not an Anthropic
              product and does not describe how Anthropic works.
            </p>
          </div>
        </div>
        <div className="mt-12 flex justify-end border-t border-rule pt-5">
          <LinkButton
            href={hrefFor('program')}
            variant="accent"
            size="lg"
            iconAfter={<ArrowRight size={16} aria-hidden="true" />}
            testId="next-program"
          >
            Open the program that is due
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
