import { ASKS, DECIDER, YOU } from '../../fixtures/company';
import { DECISION_BY_ID } from '../../fixtures/decisions';
import { formatDate } from '../../lib/format';
import { useStore } from '../../state/store';
import { ChoiceGroup } from '../Choice';
import { StepHeader, StepNav } from '../StepParts';
import { Stage } from '../ui/motion';

/** Step 2. Three asks that sound like three problems become one question for one person. */
export function FrameView() {
  const { state } = useStore();
  const chosen = state.choices.framing !== null;

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-10 pb-28 sm:px-6 sm:pt-14">
      <StepHeader stepId="frame" title="Name the decision.">
        Three asks reached you in the same week. They sound like three problems. Your job is to find the one question underneath them.
      </StepHeader>

      <section className="mt-8" aria-labelledby="asks-title" data-testid="asks">
        <h2 id="asks-title" className="font-display text-[24px]">
          What landed this week
        </h2>
        <ul className="mt-3 border-t border-rule-strong">
          {ASKS.map((ask) => (
            <li key={ask.id} className="grid gap-x-8 gap-y-0.5 border-b border-rule py-3.5 sm:grid-cols-[180px_1fr]">
              <span className="text-[15px] font-semibold">{ask.from}</span>
              <span className="max-w-[62ch] text-[15px] leading-relaxed text-ink-2">{ask.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <ChoiceGroup decision={DECISION_BY_ID.framing} />
      </div>

      <Stage show={chosen} className="mt-10" testId="stage-decider">
        <div className="plate-grid rounded-[18px] bg-ink px-6 py-6 text-canvas sm:px-8">
          <p className="text-[13px] font-semibold text-canvas/75">Who decides</p>
          <p className="font-display mt-2 max-w-[32ch] text-[26px] leading-[1.2] text-canvas sm:text-[30px]">
            {DECIDER.name}, {DECIDER.role}.
          </p>
          <p className="mt-3 max-w-[60ch] text-[14.5px] leading-relaxed text-canvas/85">
            She decides at the {DECIDER.meeting.toLowerCase()} on {formatDate(DECIDER.date)}. As the {YOU.role.toLowerCase()} you bring one
            question, the options and a recommendation. You do not make the call.
          </p>
        </div>
      </Stage>

      <StepNav back="signal" next={chosen ? 'align' : undefined} nextLabel="Bring the leaders along" testId="next-align" />
    </div>
  );
}
