import { GROUND_RULES } from '../fixtures/company';
import { AGENDA, PROGRAMS, STAGES } from '../fixtures/portfolio';
import type { AgendaItem, AppState, Program, StageId } from '../types';
import { buildRecord } from './record';

/**
 * The portfolio as the visitor sees it. Three programs are fixed. The program
 * worked in depth takes its stage from the visitor's own run, so the board moves
 * when they do.
 */

export interface ProgramRow extends Program {
  /** 0 to 5 along the six stages, or null when the program has not started. */
  stageIndex: number | null;
  /** "At Align, stage 3 of 6", or "Not started". */
  stageLine: string;
}

/** Where the program worked in depth stands, read from the choices made so far. */
export function inDepthStanding(state: AppState): { stage: StageId; standing: string } {
  const open = GROUND_RULES.find((rule) => state.choices[rule.decisionId] === null);
  if (open?.stepId === 'signal') return { stage: 'signal', standing: 'The Smart Report is in. Nothing has been chosen yet.' };
  if (open?.stepId === 'frame') return { stage: 'frame', standing: 'The report has been read. The question is not named yet.' };
  if (open?.stepId === 'align') return { stage: 'align', standing: 'The question is named. No option has gone to the three leaders.' };
  if (open) return { stage: 'record', standing: 'An option is chosen. One choice is left: who hears first.' };

  const record = buildRecord(state);
  if (record.status === 'ready') {
    return { stage: 'adopt', standing: 'The record is ready to hand over. The adoption plan and the measures are drafted.' };
  }
  return { stage: 'record', standing: `The record is not ready to hand over. It keeps ${record.kept} of ${record.total} ground rules.` };
}

function stageLine(stageIndex: number | null): string {
  if (stageIndex === null) return 'Not started';
  return `At ${STAGES[stageIndex].label}, stage ${stageIndex + 1} of ${STAGES.length}`;
}

/** Every program in the order it needs attention, with its stage worked out. */
export function portfolioRows(state: AppState): ProgramRow[] {
  return [...PROGRAMS]
    .sort((a, b) => a.rank - b.rank)
    .map((program) => {
      const live = program.inDepth ? inDepthStanding(state) : { stage: program.stage, standing: program.standing };
      const stageIndex = live.stage === null ? null : STAGES.findIndex((s) => s.id === live.stage);
      return { ...program, ...live, stageIndex, stageLine: stageLine(stageIndex) };
    });
}

/** The coming week across every program, in date order. */
export function agenda(): AgendaItem[] {
  return [...AGENDA].sort((a, b) => a.date.localeCompare(b.date));
}
