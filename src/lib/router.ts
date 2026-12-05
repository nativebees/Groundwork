import { useCallback, useEffect, useState } from 'react';
import type { StepId } from '../types';

/**
 * Hash navigation. Direct links such as #/align survive a reload on any static
 * host with no server configuration. The URL identifies a view, not a visitor's choices.
 */

/** The portfolio is 'home'. The program brief and its four steps follow, then what comes after the decision. */
export type ViewId = 'home' | 'program' | StepId | 'adoption' | 'measures';

/** The four views of the switch at the top of every page. */
export type SectionId = 'portfolio' | 'program' | 'adoption' | 'measures';

export const SECTIONS: Array<{ id: SectionId; label: string; view: ViewId }> = [
  { id: 'portfolio', label: 'Portfolio', view: 'home' },
  { id: 'program', label: 'Program', view: 'program' },
  { id: 'adoption', label: 'Adoption', view: 'adoption' },
  { id: 'measures', label: 'Measures', view: 'measures' },
];

/** The four steps of the guide. They sit inside the program view and end in the decision record. */
export const STEPS: Array<{ id: StepId; label: string; step: number; action: string; summary: string }> = [
  {
    id: 'signal',
    label: 'Signal',
    step: 1,
    action: 'Read what changed',
    summary: 'Open the Smart Report and find the work that is changing.',
  },
  {
    id: 'frame',
    label: 'Frame',
    step: 2,
    action: 'Name the decision',
    summary: 'Turn three asks into one question that one person can decide.',
  },
  {
    id: 'align',
    label: 'Align',
    step: 3,
    action: 'Bring the leaders along',
    summary: 'Weigh three options with three leaders who want different things.',
  },
  {
    id: 'record',
    label: 'Record',
    step: 4,
    action: 'Write it so it holds',
    summary: 'Leave one page a new leader could pick up without you.',
  },
];

const VIEWS: ViewId[] = ['home', 'program', ...STEPS.map((s) => s.id), 'adoption', 'measures'];

export function isViewId(value: string): value is ViewId {
  return (VIEWS as string[]).includes(value);
}

/** Which of the four switch positions a view belongs to. The steps belong to the program. */
export function sectionOf(view: ViewId): SectionId {
  if (view === 'home') return 'portfolio';
  if (view === 'adoption' || view === 'measures') return view;
  return 'program';
}

export interface Route {
  view: ViewId;
}

export function parseHash(hash: string): Route {
  const [, view = ''] = hash.replace(/^#/, '').split('/');
  return { view: isViewId(view) ? view : 'home' };
}

export function hrefFor(view: ViewId): string {
  return view === 'home' ? '#/' : `#/${view}`;
}

export function useHashRoute(): { route: Route; navigate: (view: ViewId) => void } {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((view: ViewId) => {
    const next = hrefFor(view);
    if (window.location.hash === next) return;
    window.location.hash = next;
  }, []);

  return { route, navigate };
}
