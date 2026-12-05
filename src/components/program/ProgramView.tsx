import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { DECIDER, GROUND_RULES, LEADERS } from '../../fixtures/company';
import { RECORD_STATIC } from '../../fixtures/decisions';
import { PROGRAMS, PROGRAM_BY_ID } from '../../fixtures/portfolio';
import { cn } from '../../lib/cn';
import { workedExampleUrl } from '../../lib/example';
import { formatDate } from '../../lib/format';
import { STEPS, hrefFor, type ViewId } from '../../lib/router';
import { portfolioRows } from '../../rules/portfolio';
import { stepProgress } from '../../rules/record';
import { useStore } from '../../state/store';
import type { LeaderId } from '../../types';
import { StageLabels, StageTrack } from '../portfolio/StageTrack';
import { StepNav } from '../StepParts';
import { LinkButton } from '../ui/primitives';

/**
 * The brief for the one program this demo works in depth. Its centrepiece is the
 * method's one idea, shown working: three leaders ask for three different things,
 * and one page answers all of them.
 */

interface RecordLine {
  id: string;
  label: string;
  text: string;
  /** The leader whose ask this line answers, if any. */
  answers: LeaderId | null;
}

const RECORD_LINES: RecordLine[] = [
  { id: 'owners', label: 'Owners', text: 'Support keeps the triage rules and approves every change.', answers: 'support' },
  { id: 'not-decided', label: 'Not decided here', text: 'The two open roles. They go to February planning.', answers: 'finance' },
  { id: 'done', label: 'Done means', text: 'One shared version, hosted by Internal Tools, live by 8 Jan.', answers: 'tools' },
  { id: 'first', label: 'First to hear', text: 'The two coordinators who built it.', answers: null },
];

/** Where each connector starts, as a share of the height. Three equal rows, so the centres are fixed. */
const CONNECTORS: Array<{ leaderId: LeaderId; d: string }> = [
  { leaderId: 'support', d: 'M0 50 C 58 50, 42 150, 100 150' },
  { leaderId: 'finance', d: 'M0 150 L 100 150' },
  { leaderId: 'tools', d: 'M0 250 C 58 250, 42 150, 100 150' },
];

function ThreeAsksOneRecord() {
  const [selected, setSelected] = useState<LeaderId>('support');

  return (
    <div className="plate-grid rounded-[20px] bg-ink px-4 py-5 text-canvas sm:px-7 sm:py-7" data-testid="hero-demo">
      <div className="grid items-stretch gap-y-3 md:grid-cols-[minmax(0,5fr)_72px_minmax(0,6fr)]">
        <div
          className="grid md:grid-rows-3"
          role="group"
          aria-label="Three leaders. Choose one to see where their ask lands in the record."
        >
          {LEADERS.map((leader) => {
            const on = selected === leader.id;
            return (
              <div key={leader.id} className="flex py-1.5">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelected(leader.id)}
                  data-testid={`hero-ask-${leader.id}`}
                  className={cn(
                    'w-full rounded-xl border px-4 py-3 text-left transition-colors duration-200 focus-visible:outline-canvas',
                    on ? 'border-terracotta bg-canvas/[0.09]' : 'border-canvas/20 hover:border-canvas/45',
                  )}
                >
                  <span className="block text-[12.5px] text-canvas/75">
                    {leader.name}, {leader.role}
                  </span>
                  <span className="font-display mt-1 block text-[18px] leading-snug text-canvas">“{leader.ask}”</span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="relative hidden md:block" aria-hidden="true">
          <svg viewBox="0 0 100 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
            {CONNECTORS.map((c, i) => (
              <path
                key={c.leaderId}
                d={c.d}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                className="draw-line transition-[stroke,stroke-width] duration-300"
                style={{ ['--i' as string]: i }}
                stroke={selected === c.leaderId ? '#d97757' : 'rgb(250 249 245 / 0.32)'}
                strokeWidth={selected === c.leaderId ? 2.25 : 1.25}
              />
            ))}
          </svg>
        </div>
        <div className="flex justify-center text-canvas/60 md:hidden" aria-hidden="true">
          <ArrowDown size={18} />
        </div>

        <div className="flex items-center">
          <div className="w-full rounded-2xl bg-paper px-5 py-4 text-ink shadow-float" aria-live="polite">
            <p className="flex items-baseline justify-between gap-3 border-b border-rule pb-2.5">
              <span className="font-display text-[19px]">Decision record</span>
              <span className="text-[12.5px] text-ink-2">One page</span>
            </p>
            <dl>
              {RECORD_LINES.map((line, i) => {
                const on = line.answers === selected;
                return (
                  <div
                    key={line.id}
                    data-testid={`hero-line-${line.id}`}
                    data-active={on}
                    className={cn(
                      'reveal -mx-2 rounded-lg px-2 py-2 transition-colors duration-300',
                      on && 'bg-terracotta-wash shadow-[inset_3px_0_0_var(--color-terracotta)]',
                    )}
                    style={{ ['--i' as string]: i * 2 + 6 }}
                  >
                    <dt className="text-[12.5px] text-ink-2">{line.label}</dt>
                    <dd className={cn('text-[14.5px] leading-snug', on && 'font-semibold')}>{line.text}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
      <p className="mt-4 text-[13px] text-canvas/75">Three asks, one page. Choose a leader to see where their ask lands.</p>
    </div>
  );
}

const WHY = [
  {
    title: 'The signal is the easy part.',
    body: 'A Smart Report can show that a team has automated part of its own work. That takes minutes to read.',
  },
  {
    title: 'The hard part sits between teams.',
    body: 'Who owns the result, what other teams may copy and what to tell the people whose work just changed. No single team owns those questions, so they stall.',
  },
  {
    title: 'A decision holds when it is written to be handed on.',
    body: 'One question, one decider, a named owner for every part and a note on what would reopen it. That is the page the four steps end on.',
  },
];

/** What follows the record. Stages five and six of the six every program moves along. */
const AFTER: Array<{ view: ViewId; stage: number; label: string; summary: string }> = [
  { view: 'adoption', stage: 5, label: 'Adopt', summary: 'Who hears what, from whom and on which day. Drafted before the decision.' },
  { view: 'measures', stage: 6, label: 'Measure', summary: 'What is read at day 30 and day 90, and what was asked for and left off.' },
];

export function ProgramView() {
  const { state } = useStore();
  const progress = stepProgress(state);
  const program = PROGRAM_BY_ID.triage;
  const row = portfolioRows(state).find((r) => r.id === program.id)!;
  const made = STEPS.filter((step) => progress[step.id]).length;
  const firstOpen = STEPS.find((step) => !progress[step.id]);
  const next: { view: ViewId; label: string } =
    made === 0
      ? { view: 'signal', label: 'Start with the signal' }
      : firstOpen
        ? { view: firstOpen.id, label: `Continue at ${firstOpen.label}` }
        : { view: 'record', label: 'Open the record' };

  return (
    <div data-testid="program-brief">
      <section className="mx-auto max-w-[1180px] px-4 pt-10 sm:px-6 sm:pt-12">
        <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_344px]">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
              Program {program.rank} of {PROGRAMS.length}, for decision on {formatDate(DECIDER.date)}
            </p>
            <h1 className="font-display mt-3 max-w-[18ch] text-[40px] leading-[1.05] tracking-[-0.02em] sm:text-[54px] lg:text-[60px]">
              {RECORD_STATIC.title}?
            </h1>
            <p className="mt-4 max-w-[64ch] text-[17px] leading-relaxed text-ink-2">
              Two coordinators in Customer Support built a triage workflow their team now runs on. Sales Operations wants it, IT Helpdesk
              has copied it and Finance asks what it means for two open roles. Nobody owns the answer. {DECIDER.name} decides, and you bring
              her one page.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LinkButton
                href={hrefFor(next.view)}
                variant="accent"
                size="lg"
                iconAfter={<ArrowRight size={16} aria-hidden="true" />}
                testId="start-guide"
              >
                {next.label}
              </LinkButton>
              <a
                href={workedExampleUrl(true)}
                data-testid="open-example"
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-control bg-paper px-5 text-[14.5px] leading-none font-semibold text-ink no-underline transition-colors hover:border-ink hover:bg-surface-soft"
              >
                See the finished record <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <p className="mt-3 text-[13px] text-ink-2">Four steps, about two minutes.</p>
          </div>

          <div className="rounded-2xl border border-rule-strong bg-paper px-5 pt-4 pb-5 shadow-paper" data-testid="brief-standing">
            <p className="text-[12.5px] font-semibold text-ink-2">Where this program stands</p>
            <div className="mt-4 px-5">
              <StageLabels current={row.stageIndex} />
              <StageTrack stageIndex={row.stageIndex} className="mt-2.5" />
            </div>
            <p className="mt-4 text-[15px] font-semibold" data-testid="brief-stage">
              {row.stageLine}
            </p>
            <p className="mt-0.5 text-[13.5px] leading-snug text-ink-2">{row.standing}</p>
          </div>
        </div>

        <div className="mt-9">
          <ThreeAsksOneRecord />
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6" aria-labelledby="steps-title">
        <h2 id="steps-title" className="font-display max-w-[24ch] text-[30px] sm:text-[38px]">
          Four steps to the decision, each with one ground rule.
        </h2>
        <ol className="mt-7 grid border-t border-rule-strong md:grid-cols-4">
          {STEPS.map((step) => {
            const rule = GROUND_RULES.find((r) => r.stepId === step.id)!;
            const done = progress[step.id];
            return (
              <li key={step.id} className="border-b border-rule md:border-r md:border-b-0 md:last:border-r-0">
                <a
                  href={hrefFor(step.id)}
                  className="group flex h-full flex-col gap-1.5 px-1 py-5 no-underline transition-colors hover:bg-surface-soft md:px-4"
                  data-testid={`brief-step-${step.id}`}
                  data-done={done}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-[32px] leading-none text-terracotta-deep">{step.step}</span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-sage-deep">
                        <Check size={13} strokeWidth={3} aria-hidden="true" />
                        Choice made
                      </span>
                    )}
                  </span>
                  <span className="text-[16px] font-semibold group-hover:underline group-hover:underline-offset-4">{step.label}</span>
                  <span className="text-[13.5px] leading-snug text-ink-2">{step.summary}</span>
                  <span className="mt-2 text-[13px] leading-snug">{rule.title}.</span>
                </a>
              </li>
            );
          })}
        </ol>

        <h3 className="font-display mt-10 text-[23px]">Then two stages after it.</h3>
        <ol className="mt-4 grid border-t border-rule-strong md:grid-cols-2" start={STEPS.length + 1}>
          {AFTER.map((item) => (
            <li key={item.view} className="border-b border-rule md:border-r md:border-b-0 md:last:border-r-0">
              <a
                href={hrefFor(item.view)}
                className="group flex h-full items-start gap-4 px-1 py-5 no-underline transition-colors hover:bg-surface-soft md:px-4"
                data-testid={`brief-after-${item.view}`}
              >
                <span className="font-display text-[32px] leading-none text-terracotta-deep">{item.stage}</span>
                <span className="flex flex-col gap-1">
                  <span className="text-[16px] font-semibold group-hover:underline group-hover:underline-offset-4">{item.label}</span>
                  <span className="max-w-[46ch] text-[13.5px] leading-snug text-ink-2">{item.summary}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] text-ink-2">
          The same six stages run across the top of the portfolio board, one row for each program.
        </p>
      </section>

      <section className="border-y border-rule bg-paper">
        <div className="mx-auto grid max-w-[1180px] gap-x-14 gap-y-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <h2 className="font-display max-w-[15ch] text-[30px] sm:text-[38px]">Why this work needs a method.</h2>
          <ul className="flex flex-col">
            {WHY.map((item) => (
              <li key={item.title} className="border-t border-rule py-5 first:border-t-0 first:pt-0">
                <p className="font-display text-[23px]">{item.title}</p>
                <p className="mt-1.5 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-4 pb-24 sm:px-6">
        <StepNav back="home" backLabel="Back to the portfolio" next={next.view} nextLabel={next.label} />
      </div>
    </div>
  );
}
