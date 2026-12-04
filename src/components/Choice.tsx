import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, OctagonAlert } from 'lucide-react';
import { RULE_BY_ID } from '../fixtures/company';
import { cn } from '../lib/cn';
import { useStore } from '../state/store';
import type { ChoiceOption, Decision, Verdict } from '../types';
import { useFeedback } from './ui/feedback';

/**
 * One scripted choice: a question, three options and the reason each one keeps or
 * breaks the step's ground rule. The reason appears once an option is chosen, and
 * the choice can be changed at any time.
 */

const VERDICT: Record<Verdict, { icon: ReactNode; className: string; word: (rule: number) => string }> = {
  keeps: {
    icon: <CircleCheck size={15} aria-hidden="true" />,
    className: 'text-sage-deep',
    word: (rule) => `Keeps ground rule ${rule}`,
  },
  gap: {
    icon: <CircleAlert size={15} aria-hidden="true" />,
    className: 'text-terracotta-deep',
    word: (rule) => `Leaves a gap in ground rule ${rule}`,
  },
  'out-of-bounds': {
    icon: <OctagonAlert size={15} aria-hidden="true" />,
    className: 'text-ochre-deep',
    word: () => 'Out of bounds for a usage report',
  },
};

export function VerdictLine({ option, ruleNumber }: { option: ChoiceOption; ruleNumber: number }) {
  const verdict = VERDICT[option.verdict];
  return (
    <p className={cn('flex items-center gap-1.5 text-[13px] font-semibold', verdict.className)} data-verdict={option.verdict}>
      {verdict.icon}
      {verdict.word(ruleNumber)}
    </p>
  );
}

interface ChoiceGroupProps {
  decision: Decision;
  /** Rendered inside each option, under its label. Used for the trade-offs in step 3. */
  renderExtra?: (option: ChoiceOption) => ReactNode;
  /** 'columns' lays the options side by side on wide screens. */
  layout?: 'stack' | 'columns';
}

export function ChoiceGroup({ decision, renderExtra, layout = 'stack' }: ChoiceGroupProps) {
  const { state, dispatch } = useStore();
  const { announce } = useFeedback();
  const chosenId = state.choices[decision.id];
  const chosen = decision.options.find((o) => o.id === chosenId) ?? null;
  const rule = RULE_BY_ID[decision.ruleId];

  return (
    <fieldset data-testid={`choice-${decision.id}`} className="min-w-0">
      <legend className="font-display max-w-[34ch] text-[23px] leading-[1.2] sm:text-[26px]">{decision.prompt}</legend>
      <div className={cn('mt-4 grid gap-2.5', layout === 'columns' && 'lg:grid-cols-3 lg:gap-3')}>
        {decision.options.map((option) => {
          const selected = option.id === chosenId;
          return (
            <label
              key={option.id}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors duration-150',
                selected
                  ? 'border-terracotta bg-terracotta-wash shadow-[inset_3px_0_0_var(--color-terracotta)]'
                  : 'border-rule-strong bg-paper hover:border-control',
              )}
            >
              <input
                type="radio"
                name={decision.id}
                value={option.id}
                checked={selected}
                data-testid={`option-${option.id}`}
                onChange={() => {
                  dispatch({ type: 'choice/set', decisionId: decision.id, optionId: option.id });
                  announce('Choice recorded. The reason is below the options.');
                }}
                className="mt-[5px] h-4 w-4 shrink-0 accent-[var(--color-terracotta-deep)]"
              />
              <span className="min-w-0">
                <span className={cn('block text-[15px] leading-snug', layout === 'columns' && 'font-display text-[20px]')}>
                  {option.label}
                </span>
                {option.detail && <span className="mt-1 block text-[13.5px] leading-snug text-ink-2">{option.detail}</span>}
                {renderExtra?.(option)}
              </span>
            </label>
          );
        })}
      </div>
      <div aria-live="polite" data-testid={`feedback-${decision.id}`}>
        {chosen && (
          <div key={chosen.id} className="mt-4 animate-rise border-l-2 border-rule-strong pl-4">
            <VerdictLine option={chosen} ruleNumber={rule.number} />
            <p className="mt-1 max-w-[68ch] text-[15px] leading-relaxed">{chosen.feedback}</p>
          </div>
        )}
      </div>
    </fieldset>
  );
}
