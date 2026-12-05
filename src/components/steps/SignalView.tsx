import { REPORT_OWNER } from '../../fixtures/company';
import { DECISION_BY_ID } from '../../fixtures/decisions';
import { SMART_REPORT } from '../../fixtures/smartReport';
import { readReport, summarizeSmartReport } from '../../rules/smartReport';
import { useStore } from '../../state/store';
import { ChoiceGroup } from '../Choice';
import { useGuideDock } from '../GuideDock';
import { SmartReportCard } from '../report/SmartReportCard';
import { StepHeader, StepNav } from '../StepParts';
import { useFeedback } from '../ui/feedback';
import { Stage } from '../ui/motion';
import { Button } from '../ui/primitives';

const summary = summarizeSmartReport(SMART_REPORT);
const reading = readReport(SMART_REPORT);

/**
 * Step 1. The page opens on the report and nothing else. Opening the workstream
 * that matters reveals how to read it, and then the first choice.
 */
export function SignalView() {
  const { state, dispatch } = useStore();
  const { announce } = useFeedback();
  const dock = useGuideDock();
  const focusOpen = state.openedWorkstream === summary.focus.id;
  const chosen = state.choices['report-use'] !== null;

  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-10 pb-28 sm:px-6 sm:pt-14">
      <StepHeader stepId="signal" title="Read what changed.">
        {REPORT_OWNER.name.split(' ')[0]} in People Analytics shared Customer Support’s Smart Report. One workstream now runs mostly on a
        workflow the team saved for itself. Open it.
      </StepHeader>

      <div className="mt-8">
        <SmartReportCard
          report={SMART_REPORT}
          summary={summary}
          opened={state.openedWorkstream}
          onOpen={(id) => {
            dispatch({ type: 'signal/open', workstreamId: id });
            announce(id === summary.focus.id ? 'Workstream opened. The next part is below the report.' : 'Workstream opened.');
          }}
        />
        {!focusOpen && (
          <p className="mt-4 text-center text-[14px] text-ink-2" data-testid="stage-hint">
            Look for the workstream with the highest share from a saved workflow.
          </p>
        )}
      </div>

      <Stage show={focusOpen} className="mt-14" testId="stage-read">
        <h2 className="font-display text-[28px] sm:text-[34px]">Read it like a program manager.</h2>
        <dl className="mt-5 border-t border-rule-strong">
          {[
            { term: 'The report shows', body: reading.shows },
            { term: 'It might mean', body: reading.mightMean },
            { term: 'It can’t tell you', body: reading.cannotShow },
          ].map((row) => (
            <div key={row.term} className="grid gap-x-8 gap-y-1 border-b border-rule py-4 sm:grid-cols-[180px_1fr]">
              <dt className="font-display text-[19px]">{row.term}</dt>
              <dd className="max-w-[66ch] text-[15px] leading-relaxed">{row.body}</dd>
            </div>
          ))}
        </dl>
        <Button variant="ghost" className="mt-3 -ml-3" onClick={() => dock.ask('automating')} data-testid="ask-automating">
          What does “Automating their own work” mean?
        </Button>

        <div className="mt-10">
          <ChoiceGroup decision={DECISION_BY_ID['report-use']} />
        </div>
      </Stage>

      <StepNav back="program" next={chosen && focusOpen ? 'frame' : undefined} nextLabel="Name the decision" testId="next-frame" />
    </div>
  );
}
