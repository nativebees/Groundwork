import { useCallback, useEffect, useState } from 'react';
import type { StepId } from '../types';

/**
 * Hash navigation. Direct links such as #/align survive a reload on any static
 * host with no server configuration. The URL identifies a step, not a visitor's choices.
 */

export type ViewId = 'home' | StepId;

/** The four steps of the guide. The overview ('home') sits in front of them. */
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

export interface Route {
  view: ViewId;
}

export function parseHash(hash: string): Route {
  const [, view] = hash.replace(/^#/, '').split('/');
  const known = STEPS.find((s) => s.id === view);
  return { view: known ? known.id : 'home' };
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
