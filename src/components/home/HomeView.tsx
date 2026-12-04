import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { COMPANY, GROUND_RULES, LEADERS } from '../../fixtures/company';
import { SOURCE_BY_ID } from '../../fixtures/knowledge';
import { cn } from '../../lib/cn';
import { workedExampleUrl } from '../../lib/example';
import { STEPS, hrefFor } from '../../lib/router';
import type { LeaderId } from '../../types';
import { useGuideDock } from '../GuideDock';
import { LinkButton } from '../ui/primitives';

/**
 * The overview. Its centrepiece is the guide's one idea, shown working: three
 * leaders ask for three different things, and one page answers all of them.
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
    body: 'One question, one decider, a named owner for every part and a note on what would reopen it. That is the page Groundwork ends on.',
  },
];

export function HomeView() {
  const dock = useGuideDock();
  const role = SOURCE_BY_ID['src-role'];

  return (
    <div data-testid="home">
      <section className="mx-auto max-w-[1180px] px-4 pt-10 sm:px-6 sm:pt-12">
        <p className="eyebrow">A worked example at {COMPANY.name}, a synthetic company</p>
        <h1 className="font-display mt-3 max-w-[26ch] text-[40px] leading-[1.05] tracking-[-0.02em] sm:text-[54px] lg:text-[62px]">
          Turn a shared problem into a decision that holds.
        </h1>
        <p className="mt-4 max-w-[70ch] text-[17px] leading-relaxed text-ink-2">
          Groundwork is a short guide for people program work that crosses teams. It starts from a signal in a Claude Smart Report and ends
          with one page a new leader could pick up: the question, the decision, who owns what and what the people affected are told.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <LinkButton
            href={hrefFor('signal')}
            variant="accent"
            size="lg"
            iconAfter={<ArrowRight size={16} aria-hidden="true" />}
            testId="start-guide"
          >
            Start with the signal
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

        <div className="mt-8">
          <ThreeAsksOneRecord />
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6" aria-labelledby="steps-title">
        <h2 id="steps-title" className="font-display max-w-[22ch] text-[30px] sm:text-[38px]">
          Four steps, each with one ground rule.
        </h2>
        <ol className="mt-7 grid border-t border-rule-strong md:grid-cols-4">
          {STEPS.map((step) => {
            const rule = GROUND_RULES.find((r) => r.stepId === step.id)!;
            return (
              <li key={step.id} className="border-b border-rule md:border-r md:border-b-0 md:last:border-r-0">
                <a
                  href={hrefFor(step.id)}
                  className="group flex h-full flex-col gap-1.5 px-1 py-5 no-underline transition-colors hover:bg-surface-soft md:px-4"
                  data-testid={`home-step-${step.id}`}
                >
                  <span className="font-display text-[32px] leading-none text-terracotta-deep">{step.step}</span>
                  <span className="text-[16px] font-semibold group-hover:underline group-hover:underline-offset-4">{step.label}</span>
                  <span className="text-[13.5px] leading-snug text-ink-2">{step.summary}</span>
                  <span className="mt-2 text-[13px] leading-snug">{rule.title}.</span>
                </a>
              </li>
            );
          })}
        </ol>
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

      <section className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6" aria-labelledby="role-title">
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <h2 id="role-title" className="font-display max-w-[15ch] text-[30px] sm:text-[38px]">
            Built for one role.
          </h2>
          <div>
            <p className="max-w-[62ch] text-[16px] leading-relaxed">
              Workforce Transformation Program Manager at Anthropic. The posting describes work that crosses many teams and fits none of
              them, and a person who brings it to a principled, documented decision. Groundwork shows one such decision from start to
              finish.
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
              Smart reports are a real Claude Enterprise feature. {COMPANY.name}, its people, its report and every number here are invented,
              and the guidance is scripted. This is an independent concept by Sean Gillespie. It is not an Anthropic product and does not
              describe how Anthropic works.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
