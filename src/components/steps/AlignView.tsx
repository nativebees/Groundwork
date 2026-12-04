import { Check, CircleAlert, X } from 'lucide-react';
import { DECIDER, LEADERS } from '../../fixtures/company';
import { DECISION_BY_ID, OWNERSHIP, TRADEOFFS } from '../../fixtures/decisions';
import { cn } from '../../lib/cn';
import { useStore } from '../../state/store';
import { ChoiceGroup } from '../Choice';
import { StepHeader, StepNav } from '../StepParts';
import { Stage } from '../ui/motion';
import { Tag } from '../ui/primitives';

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('');
}

/** Step 3. Three leaders with three working styles, three options and one recommendation. */
export function AlignView() {
  const { state } = useStore();
  const optionId = state.choices.option;
  const ownership = optionId ? OWNERSHIP[optionId] : null;
  const signing = ownership ? LEADERS.filter((l) => ownership.reactions[l.id].signs).length : 0;

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-10 pb-28 sm:px-6 sm:pt-14">
      <StepHeader stepId="align" title="Bring three leaders to one option.">
        Each of them wants something different, and each works differently. {DECIDER.name.split(' ')[0]} will ask whether they can all live
        with what you recommend.
      </StepHeader>

      <section className="mt-8" aria-labelledby="leaders-title">
        <h2 id="leaders-title" className="font-display text-[24px]">
          Who you need
        </h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          {LEADERS.map((leader) => (
            <li key={leader.id} className="rounded-xl border border-rule-strong bg-paper px-4 py-4" data-testid={`leader-${leader.id}`}>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-[12.5px] font-semibold text-ink"
                >
                  {initials(leader.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-[14.5px] leading-tight font-semibold">{leader.name}</p>
                  <p className="text-[12.5px] leading-tight text-ink-2">{leader.role}</p>
                </div>
              </div>
              <p className="font-display mt-3 text-[19px] leading-snug">“{leader.ask}”</p>
              <p className="mt-3">
                <Tag tone="neutral">{leader.style}</Tag>
              </p>
              <p className="mt-2 text-[13.5px] leading-snug text-ink-2">
                <span className="font-semibold text-ink">To say yes: </span>
                {leader.needs}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <ChoiceGroup
          decision={DECISION_BY_ID.option}
          layout="columns"
          renderExtra={(option) => (
            <span className="mt-3 block border-t border-rule pt-2.5">
              {TRADEOFFS.map((t) => (
                <span key={t.id} className="block py-1 text-[13px] leading-snug">
                  <span className="block text-ink-2">{t.label}</span>
                  <span className="block font-semibold">{OWNERSHIP[option.id].tradeoffs[t.id]}</span>
                </span>
              ))}
            </span>
          )}
        />
      </div>

      <Stage show={ownership !== null} className="mt-10" testId="stage-reactions">
        {ownership && (
          <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
            <section aria-labelledby="reactions-title">
              <h2 id="reactions-title" className="font-display text-[24px]">
                Where each leader lands
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-2" data-testid="signing-count">
                {signing} of {LEADERS.length} would sign.
              </p>
              <ul className="mt-3 border-t border-rule-strong">
                {LEADERS.map((leader) => {
                  const reaction = ownership.reactions[leader.id];
                  return (
                    <li
                      key={leader.id}
                      className="grid grid-cols-[auto_1fr] gap-x-3 border-b border-rule py-3"
                      data-testid={`reaction-${leader.id}`}
                      data-signs={reaction.signs}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-6 w-6 items-center justify-center rounded-full',
                          reaction.signs ? 'bg-sage-wash text-sage-deep' : 'bg-terracotta-wash text-terracotta-deep',
                        )}
                        aria-hidden="true"
                      >
                        {reaction.signs ? <Check size={14} strokeWidth={2.5} /> : <X size={14} strokeWidth={2.5} />}
                      </span>
                      <div>
                        <p className="text-[14px]">
                          <span className="font-semibold">{leader.name}</span>{' '}
                          <span className={reaction.signs ? 'text-sage-deep' : 'text-terracotta-deep'}>
                            {reaction.signs ? 'signs' : 'objects'}
                          </span>
                        </p>
                        <p className="font-display mt-0.5 text-[17px] leading-snug">“{reaction.says}”</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="owners-title" data-testid="owners">
              <h2 id="owners-title" className="font-display text-[24px]">
                Who owns what
              </h2>
              <p className="mt-1 text-[13.5px] text-ink-2">Under the option you chose.</p>
              <dl className="mt-3 border-t border-rule-strong">
                {ownership.owners.map((row) => (
                  <div
                    key={row.part}
                    className="grid gap-x-6 gap-y-0.5 border-b border-rule py-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
                  >
                    <dt className="text-[14px] text-ink-2">{row.part}</dt>
                    <dd className={cn('flex items-start gap-1.5 text-[14px] font-semibold', !row.owned && 'text-terracotta-deep')}>
                      {!row.owned && <CircleAlert size={15} className="mt-[3px] shrink-0" aria-hidden="true" />}
                      {row.owner}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        )}
      </Stage>

      <StepNav back="frame" next={ownership ? 'record' : undefined} nextLabel="Write it down" testId="next-record" />
    </div>
  );
}
