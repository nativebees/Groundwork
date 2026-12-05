import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, CircleDashed, Copy, FileText } from 'lucide-react';
import { DECIDER, YOU } from '../../fixtures/company';
import { DECISION_BY_ID } from '../../fixtures/decisions';
import { cn } from '../../lib/cn';
import { copyText, downloadText } from '../../lib/download';
import { isWorkedExample } from '../../lib/example';
import { formatDate } from '../../lib/format';
import { STEPS, hrefFor } from '../../lib/router';
import { buildRecord, exportFileName, recordMarkdown } from '../../rules/record';
import { useStore } from '../../state/store';
import type { DecisionRecord, RecordSection, RuleCheck, RuleStatus } from '../../types';
import { ChoiceGroup } from '../Choice';
import { useGuideDock } from '../GuideDock';
import { StepHeader, StepNav } from '../StepParts';
import { useFeedback } from '../ui/feedback';
import { Button, Tag } from '../ui/primitives';

const STATUS: Record<RuleStatus, { icon: ReactNode; word: string; className: string }> = {
  kept: { icon: <CircleCheck size={16} aria-hidden="true" />, word: 'Kept', className: 'text-sage-deep' },
  broken: { icon: <CircleAlert size={16} aria-hidden="true" />, word: 'Broken', className: 'text-terracotta-deep' },
  open: { icon: <CircleDashed size={16} aria-hidden="true" />, word: 'Open', className: 'text-ink-2' },
};

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-rule py-5 first:border-t-0 first:pt-0">
      <h3 className="eyebrow mb-2">{title}</h3>
      {children}
    </section>
  );
}

/** A part of the record that depends on a choice: its text, a gap note, or a prompt to choose. */
function Chosen<T>({
  section,
  stepLabel,
  href,
  children,
}: {
  section: RecordSection<T>;
  stepLabel: string;
  href: string;
  children: (value: T) => ReactNode;
}) {
  if (section.value === null) {
    return (
      <p className="text-[14.5px] text-ink-2">
        Not chosen yet.{' '}
        <a href={href} className="font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink">
          Go to {stepLabel}
        </a>
      </p>
    );
  }
  return (
    <>
      {children(section.value)}
      {section.gap && (
        <p className="mt-2 flex items-start gap-2 rounded-lg bg-terracotta-wash px-3 py-2 text-[13.5px] leading-snug text-ink">
          <CircleAlert size={15} className="mt-[3px] shrink-0 text-terracotta-deep" aria-hidden="true" />
          <span>
            <span className="font-semibold">Gap. </span>
            {section.gap}
          </span>
        </p>
      )}
    </>
  );
}

function RecordDocument({ record }: { record: DecisionRecord }) {
  const step = (id: string) => STEPS.find((s) => s.id === id)!;
  return (
    <article
      className="rounded-[18px] border border-rule-strong bg-paper px-5 py-6 shadow-float sm:px-8 sm:py-8"
      data-testid="record"
      aria-labelledby="record-title"
    >
      <header className="border-b border-rule-strong pb-5">
        <p className="text-[13px] text-ink-2">Decision record for {record.company}, a synthetic company</p>
        <h2 id="record-title" className="font-display mt-1 text-[30px] leading-[1.1] sm:text-[36px]">
          {record.title}
        </h2>
        <dl className="mt-4 grid gap-x-8 gap-y-2 text-[13.5px] sm:grid-cols-3">
          <div>
            <dt className="text-ink-2">Prepared for</dt>
            <dd className="font-semibold">
              {record.preparedFor.name}, {record.preparedFor.role}
            </dd>
          </div>
          <div>
            <dt className="text-ink-2">For decision on</dt>
            <dd className="font-semibold">{formatDate(record.decisionDate)}</dd>
          </div>
          <div>
            <dt className="text-ink-2">Prepared by</dt>
            <dd className="font-semibold">{record.preparedBy}</dd>
          </div>
        </dl>
      </header>

      <div className="pt-5">
        <Part title="The question">
          <Chosen section={record.question} stepLabel={step('frame').label} href={hrefFor('frame')}>
            {(text) => <p className="font-display max-w-[40ch] text-[22px] leading-[1.25]">{text}</p>}
          </Chosen>
        </Part>

        <Part title="The evidence">
          <p className="max-w-[68ch] text-[14.5px] leading-relaxed">{record.evidence.shows}</p>
          <p className="mt-2 max-w-[68ch] text-[14.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-ink">What the report cannot show. </span>
            {record.evidence.cannotShow}
          </p>
          <div className="mt-3">
            <Chosen section={record.evidence.use} stepLabel={step('signal').label} href={hrefFor('signal')}>
              {(text) => (
                <p className="max-w-[68ch] text-[14.5px] leading-relaxed">
                  <span className="font-semibold">How the report was used. </span>
                  {text}
                </p>
              )}
            </Chosen>
          </div>
        </Part>

        <Part title="The recommendation">
          <Chosen section={record.recommendation} stepLabel={step('align').label} href={hrefFor('align')}>
            {(value) => (
              <>
                <p className="max-w-[68ch] text-[15px] leading-relaxed">
                  <span className="font-semibold">{value.label}. </span>
                  {value.summary}
                </p>
                <p className="mt-2 text-[13.5px] text-ink-2">
                  {record.preparedFor.name} decides. The {record.preparedBy.toLowerCase()} recommends.
                </p>
              </>
            )}
          </Chosen>
        </Part>

        {record.owners.length > 0 && (
          <Part title="Who owns what">
            <dl data-testid="record-owners">
              {record.owners.map((row) => (
                <div
                  key={row.part}
                  className="grid gap-x-6 gap-y-0.5 border-t border-rule py-2.5 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
                >
                  <dt className="text-[14px] text-ink-2">{row.part}</dt>
                  <dd className={cn('flex items-start gap-1.5 text-[14px] font-semibold', !row.owned && 'text-terracotta-deep')}>
                    {!row.owned && <CircleAlert size={15} className="mt-[3px] shrink-0" aria-hidden="true" />}
                    {row.owner}
                  </dd>
                </div>
              ))}
            </dl>
          </Part>
        )}

        <Part title="Not decided here">
          <ul className="flex max-w-[68ch] list-disc flex-col gap-1.5 pl-5 text-[14.5px] leading-relaxed marker:text-rule-strong">
            {record.notDecidedHere.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Part>

        <Part title="Who hears it first">
          <Chosen section={record.hearing} stepLabel={step('record').label} href="#choice-comms">
            {(text) => <p className="max-w-[68ch] text-[14.5px] leading-relaxed">{text}</p>}
          </Chosen>
        </Part>

        <Part title="Reopen this decision if">
          <ul className="flex max-w-[68ch] list-disc flex-col gap-1.5 pl-5 text-[14.5px] leading-relaxed marker:text-rule-strong">
            {record.revisit.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Part>

        <Part title="Checks">
          <p className="mb-2">
            <Tag tone="ochre">Proposed, not measured</Tag>
          </p>
          <dl>
            {record.checks.map((c) => (
              <div key={c.check} className="grid grid-cols-[68px_1fr] gap-x-4 border-t border-rule py-2 first:border-t-0 first:pt-0">
                <dt className="tabular text-[13.5px] font-semibold">{c.when}</dt>
                <dd className="text-[14.5px] leading-relaxed">{c.check}</dd>
              </div>
            ))}
          </dl>
        </Part>

        <Part title="Open questions">
          <ul className="flex max-w-[68ch] list-disc flex-col gap-1.5 pl-5 text-[14.5px] leading-relaxed marker:text-rule-strong">
            {record.openQuestions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Part>
      </div>
    </article>
  );
}

function RuleRow({ check }: { check: RuleCheck }) {
  const status = STATUS[check.status];
  const step = STEPS.find((s) => s.id === check.rule.stepId)!;
  const href = check.rule.stepId === 'record' ? '#choice-comms' : hrefFor(check.rule.stepId);
  return (
    <li className="border-t border-rule py-3 first:border-t-0 first:pt-0" data-testid={`rule-${check.rule.id}`} data-status={check.status}>
      <p className="flex items-start justify-between gap-3">
        <span className="text-[14px] leading-snug font-semibold">
          {check.rule.number}. {check.rule.title}
        </span>
        <span className={cn('flex shrink-0 items-center gap-1 text-[13px] font-semibold', status.className)}>
          {status.icon}
          {status.word}
        </span>
      </p>
      {check.status !== 'kept' && (
        <p className="mt-1 text-[13px] leading-snug text-ink-2">
          {check.status === 'broken' ? check.note : 'Not chosen yet.'}{' '}
          <a href={href} className="font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink">
            {check.status === 'broken' ? 'Change this choice' : `Go to ${step.label}`}
          </a>
        </p>
      )}
    </li>
  );
}

/**
 * Step 4. The last choice is who hears first. Everything else on the page is the
 * record itself, built from the four choices, and the ground rules it keeps.
 */
export function RecordView({ onOpenAbout }: { onOpenAbout: () => void }) {
  const { state } = useStore();
  const { toast, announce } = useFeedback();
  const dock = useGuideDock();
  const record = useMemo(() => buildRecord(state), [state]);
  const ready = record.status === 'ready';
  const allChosen = record.rules.every((r) => r.status !== 'open');
  const commsChosen = state.choices.comms !== null;

  // The worked example exists to show the output, so its link opens on the record itself.
  const recordRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = recordRef.current;
    if (!el || !isWorkedExample()) return;
    el.scrollIntoView({ block: 'start', behavior: 'instant' });
    // Web fonts can change the height of the text above. Settle once more, unless the visitor has already scrolled.
    const settledAt = window.scrollY;
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled && Math.abs(window.scrollY - settledAt) < 4) el.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const download = () => {
    const at = new Date().toISOString();
    downloadText(exportFileName(at), recordMarkdown(record, at), 'text/markdown');
    toast({ message: 'Decision record downloaded. Nothing was sent anywhere.' });
    announce('Decision record downloaded as Markdown.');
  };

  const copy = async () => {
    const ok = await copyText(recordMarkdown(record, new Date().toISOString()));
    toast({ message: ok ? 'Decision record copied to the clipboard.' : 'Copy was blocked by the browser. Use the download.' });
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-10 pb-28 sm:px-6 sm:pt-14">
      <StepHeader stepId="record" title="Write it so it holds.">
        One page for {DECIDER.name.split(' ')[0]}, and for whoever holds this program after you.{' '}
        {commsChosen ? 'It is built from the four choices in this guide.' : 'It is built from your choices. One choice is left.'}
      </StepHeader>

      <div className="mt-8 max-w-[860px] scroll-mt-[var(--stick,7rem)]" id="choice-comms">
        <ChoiceGroup decision={DECISION_BY_ID.comms} />
      </div>

      <div
        ref={recordRef}
        className="mt-12 grid scroll-mt-[var(--stick,7rem)] items-start gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <RecordDocument record={record} />

        <aside className="lg:sticky lg:top-[var(--stick,7rem)]" aria-labelledby="rules-title" data-testid="rules">
          <div
            className={cn(
              'rounded-[18px] px-5 py-5',
              ready ? 'plate-grid bg-ink text-canvas' : 'border border-rule-strong bg-surface-soft',
            )}
          >
            <p className={cn('text-[13px] font-semibold', ready ? 'text-canvas/75' : 'text-ink-2')} id="rules-title">
              Ground rules
            </p>
            <p className={cn('font-display mt-1 text-[32px] leading-none', ready && 'text-canvas')} data-testid="rules-kept">
              {record.kept} of {record.total} kept
            </p>
            <p className={cn('mt-2 text-[14px] leading-snug', ready ? 'text-canvas/85' : 'text-ink-2')} data-testid="record-status">
              {ready
                ? 'Ready to hand over. A new leader could pick this up without you in the room.'
                : allChosen
                  ? 'Not ready to hand over. The gaps are marked in the record.'
                  : 'A draft. Some choices are still open.'}
            </p>
          </div>
          <ul className="mt-4 px-1">
            {record.rules.map((check) => (
              <RuleRow key={check.rule.id} check={check} />
            ))}
          </ul>

          <div className="mt-5 flex flex-col gap-2 border-t border-rule-strong pt-5">
            <Button
              variant="primary"
              size="lg"
              icon={<FileText size={15} aria-hidden="true" />}
              onClick={download}
              data-testid="export-markdown"
            >
              Download the record (.md)
            </Button>
            <Button icon={<Copy size={14} aria-hidden="true" />} onClick={copy} data-testid="copy-record">
              Copy the record
            </Button>
            <p className="text-[12px] leading-snug text-ink-2">A local file. Nothing is sent, published or shared with anyone.</p>
            <Button variant="ghost" className="justify-start" onClick={() => dock.ask('record-why')} data-testid="ask-record-why">
              Why write a decision record at all?
            </Button>
          </div>
        </aside>
      </div>

      {ready && (
        <section className="mt-12 border-t border-rule-strong pt-8" aria-labelledby="closing-title" data-testid="closing">
          <h2 id="closing-title" className="font-display text-[28px] sm:text-[34px]">
            The decision is ready. Landing it comes next.
          </h2>
          <p className="mt-3 max-w-[66ch] text-[15.5px] leading-relaxed text-ink-2">
            You used a usage report for what it is for, turned three asks into one question, gave every part an owner and decided who hears
            first. The adoption plan takes those choices to the people they affect, and the measures say how anyone will know the decision
            held.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={onOpenAbout} data-testid="closing-about">
              See how this maps to the role
            </Button>
          </div>
        </section>
      )}

      <p className="mt-10 max-w-[70ch] text-[13.5px] leading-relaxed text-ink-2">
        You played the {YOU.role.toLowerCase()}. The choices, the leaders’ replies and the record are scripted, and the same choices always
        give the same page.
      </p>

      <StepNav back="align" next={commsChosen ? 'adoption' : undefined} nextLabel="Plan the adoption" testId="next-adoption" />
    </div>
  );
}
