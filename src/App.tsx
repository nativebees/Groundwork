import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, CircleAlert, Info, RotateCcw, X } from 'lucide-react';
import { AboutDrawer } from './components/AboutDrawer';
import { AdoptionView } from './components/adoption/AdoptionView';
import { GuideDock } from './components/GuideDock';
import { HomeView } from './components/home/HomeView';
import { MeasuresView } from './components/measures/MeasuresView';
import { ProgramView } from './components/program/ProgramView';
import { RecordView } from './components/record/RecordView';
import { AlignView } from './components/steps/AlignView';
import { FrameView } from './components/steps/FrameView';
import { SignalView } from './components/steps/SignalView';
import { FeedbackProvider, useFeedback } from './components/ui/feedback';
import { Modal } from './components/ui/Modal';
import { Button, Tag } from './components/ui/primitives';
import { cn } from './lib/cn';
import { startAnalytics, trackView } from './lib/analytics';
import { isWorkedExample, workedExampleUrl } from './lib/example';
import { formatTime } from './lib/format';
import { PROGRAM_BY_ID } from './fixtures/portfolio';
import { SECTIONS, STEPS, hrefFor, sectionOf, useHashRoute, type ViewId } from './lib/router';
import { activeAskProvider } from './providers/ask';
import { stepProgress } from './rules/record';
import { createExampleStorage } from './state/example';
import { StoreProvider, useStore } from './state/store';

export function App() {
  const [exampleStorage] = useState(() => (isWorkedExample() ? createExampleStorage() : undefined));
  return (
    <StoreProvider storage={exampleStorage}>
      <FeedbackProvider>
        <Shell />
      </FeedbackProvider>
    </StoreProvider>
  );
}

const VIEW_TITLE: Record<ViewId, string> = {
  home: 'Four programs, held at once',
  program: 'Who owns the triage workflow',
  signal: 'Read what changed',
  frame: 'Name the decision',
  align: 'Bring the leaders along',
  record: 'Write it so it holds',
  adoption: 'Help three teams take it up',
  measures: 'Know whether it held',
};

/** Three contour corners and a stake: the first lines set out before anything is built. */
function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} fill="none" aria-hidden="true" className="shrink-0">
      <rect width="40" height="40" rx="11" fill="#141413" />
      <g stroke="#faf9f5" strokeWidth="1.7" strokeLinecap="round">
        <path d="M12 12H31M12 12V31" />
        <path d="M20 20H31M20 20V31" />
      </g>
      <circle cx="12" cy="12" r="3" fill="#d97757" />
    </svg>
  );
}

function Shell() {
  const { route, navigate } = useHashRoute();
  const { state, save, reset } = useStore();
  const { announce, toast, dismissToast } = useFeedback();
  const [aboutOpen, setAboutOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [issueDismissed, setIssueDismissed] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const ask = activeAskProvider();
  const example = isWorkedExample();
  const progress = stepProgress(state);
  const section = sectionOf(route.view);
  const sectionIndex = SECTIONS.findIndex((s) => s.id === section);
  const inDepth = PROGRAM_BY_ID.triage;

  // Keep the document title, scroll position and focus predictable on navigation.
  const firstRender = useRef(true);
  useEffect(() => {
    document.title = `${VIEW_TITLE[route.view]} | Groundwork`;
    if (firstRender.current) {
      firstRender.current = false;
      startAnalytics();
      return;
    }
    trackView(`/${route.view}`);
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
    dismissToast();
  }, [route.view, dismissToast]);

  // Anchors and pinned panels sit just below the pinned header, whatever its height.
  // On a phone the header scrolls away, so the offset is only a small gap.
  const stickyRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const update = () => {
      const pinned = window.getComputedStyle(el).position === 'sticky';
      document.documentElement.style.setProperty('--stick', `${(pinned ? el.offsetHeight : 0) + 16}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <GuideDock view={route.view}>
      <div className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:rounded-sm focus:bg-ink focus:px-3 focus:py-2 focus:text-canvas"
          onClick={(event) => {
            event.preventDefault();
            mainRef.current?.focus();
          }}
        >
          Skip to content
        </a>

        {/* The header stays in view on larger screens. In the worked example its notice stays with it. */}
        <div ref={stickyRef} className="z-40 md:sticky md:top-0">
          <header>
            {/* Identity and boundary strip. Always visible, so the nature of the demo is never in doubt. */}
            <div className="border-b border-rule bg-surface-soft">
              <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 sm:px-6">
                <p className="text-[11.5px] text-ink-2">Independent portfolio concept by Sean Gillespie</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Tag tone="outline" className="bg-paper">
                    Demo, synthetic company data
                  </Tag>
                  <Tag tone="outline" className="bg-paper" title={ask.note}>
                    <span className="h-1.5 w-1.5 rounded-full bg-ink-2" aria-hidden="true" />
                    Scripted guidance
                  </Tag>
                  {example ? (
                    <span className="meta text-[11px]" data-testid="save-status">
                      Example choices last until refresh
                    </span>
                  ) : (
                    <SaveIndicator mode={save.mode} savedAt={save.savedAt} />
                  )}
                </div>
              </div>
            </div>

            <div className="border-b border-rule bg-canvas">
              <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 sm:px-6">
                <a href={hrefFor('home')} className="flex items-center gap-2.5 no-underline" data-testid="nav-home">
                  <Mark />
                  <span className="flex flex-col leading-none">
                    <span className="font-display text-[24px] leading-none tracking-[-0.02em] text-ink">Groundwork</span>
                    <span className="mt-1 text-[11px] text-ink-2">People program guide</span>
                  </span>
                  <span className="sr-only">, portfolio</span>
                </a>

                {/* One switch for the four views. The pill slides to the view that is open. */}
                <nav aria-label="Views" className="order-last flex w-full justify-center lg:order-none lg:w-auto lg:flex-1">
                  <ul className="relative grid w-full max-w-[460px] grid-cols-4 rounded-full border border-rule-strong bg-paper p-1 shadow-paper lg:w-[420px]">
                    <li
                      role="presentation"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full bg-ink transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                      style={{ transform: `translateX(${sectionIndex * 100}%)` }}
                    />
                    {SECTIONS.map((item) => {
                      const active = item.id === section;
                      return (
                        <li key={item.id} className="relative">
                          <a
                            href={hrefFor(item.view)}
                            aria-current={active ? (route.view === item.view ? 'page' : 'true') : undefined}
                            data-testid={`switch-${item.id}`}
                            className={cn(
                              'flex h-8 items-center justify-center rounded-full px-1 text-[13px] whitespace-nowrap no-underline transition-colors duration-300',
                              active ? 'font-semibold text-canvas' : 'text-ink-2 hover:text-ink',
                            )}
                          >
                            {item.label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <div className="ml-auto flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Info size={14} aria-hidden="true" />}
                    onClick={() => setAboutOpen(true)}
                    data-testid="open-about"
                  >
                    How this works
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<RotateCcw size={14} aria-hidden="true" />}
                    onClick={() => setResetOpen(true)}
                    data-testid="open-reset"
                  >
                    Start over
                  </Button>
                </div>
              </div>
            </div>

            {/* The program has its own steps. They show only while the program is open. */}
            {section === 'program' && (
              <div className="view-in border-b border-rule bg-paper" data-testid="program-bar">
                <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-5 gap-y-1.5 px-4 py-1.5 sm:px-6">
                  <p className="text-[12.5px] text-ink-2">
                    <span className="font-semibold text-ink">Program {inDepth.rank}</span> {inDepth.name}
                  </p>
                  <nav aria-label="Program steps" className="w-full sm:w-auto">
                    <ul className="flex items-center justify-between gap-0.5 sm:justify-start">
                      <li>
                        <a
                          href={hrefFor('program')}
                          aria-current={route.view === 'program' ? 'page' : undefined}
                          data-testid="nav-brief"
                          className={cn(
                            'flex h-8 items-center rounded-full px-3 text-[13px] whitespace-nowrap no-underline transition-colors duration-200',
                            route.view === 'program'
                              ? 'bg-ink font-semibold text-canvas'
                              : 'text-ink-2 hover:bg-surface-soft hover:text-ink',
                          )}
                        >
                          Brief
                        </a>
                      </li>
                      {STEPS.map((step) => {
                        const active = route.view === step.id;
                        const done = progress[step.id];
                        return (
                          <li key={step.id}>
                            <a
                              href={hrefFor(step.id)}
                              aria-current={active ? 'page' : undefined}
                              data-testid={`nav-${step.id}`}
                              className={cn(
                                'flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13px] whitespace-nowrap no-underline transition-colors duration-200 sm:pr-3.5 sm:pl-1.5',
                                active ? 'bg-ink font-semibold text-canvas' : 'text-ink-2 hover:bg-surface-soft hover:text-ink',
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  'tabular hidden h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold sm:flex',
                                  active ? 'bg-canvas text-ink' : done ? 'bg-sage-wash text-sage-deep' : 'bg-surface text-ink-2',
                                )}
                              >
                                {done && !active ? <Check size={12} strokeWidth={3} /> : step.step}
                              </span>
                              {step.label}
                              {done && <span className="sr-only">, choice made</span>}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              </div>
            )}
          </header>

          {example && (
            <aside className="border-b border-[#ead9a8] bg-ochre-wash" aria-label="Worked example" data-testid="example-notice">
              <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-[13px] sm:px-6">
                <p>
                  <span className="font-semibold">Worked example. </span>
                  The four choices that keep every ground rule, and the record, plan and measures they lead to.
                </p>
                <a href={workedExampleUrl(false)} className="font-semibold text-ink underline underline-offset-4">
                  Return to my own run
                </a>
              </div>
            </aside>
          )}
        </div>

        {save.issue === 'corrupt' && !issueDismissed && (
          <div className="border-b border-rule bg-ochre-wash">
            <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-2 text-[13px] text-ochre-deep sm:px-6">
              <p className="flex items-center gap-2">
                <CircleAlert size={15} aria-hidden="true" />
                Saved choices from an earlier version could not be read, so the demo started fresh.
              </p>
              <button type="button" aria-label="Dismiss notice" className="rounded-sm p-1" onClick={() => setIssueDismissed(true)}>
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
          {/* Each view fades in when it is opened. The key restarts the fade on every change. */}
          <div key={route.view} className="view-in">
            {route.view === 'home' && <HomeView />}
            {route.view === 'program' && <ProgramView />}
            {route.view === 'signal' && <SignalView />}
            {route.view === 'frame' && <FrameView />}
            {route.view === 'align' && <AlignView />}
            {route.view === 'record' && <RecordView onOpenAbout={() => setAboutOpen(true)} />}
            {route.view === 'adoption' && <AdoptionView />}
            {route.view === 'measures' && <MeasuresView />}
          </div>
        </main>

        <footer className="border-t border-rule">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-20 text-[12px] text-ink-2 sm:pr-52 sm:pb-6 sm:pl-6 2xl:pr-6">
            <p>Groundwork is an independent concept. It is not an Anthropic product, and it does not call Claude at runtime.</p>
            <button
              type="button"
              className="underline decoration-rule-strong underline-offset-2 hover:text-ink"
              onClick={() => setAboutOpen(true)}
            >
              What is synthetic, what is scripted
            </button>
          </div>
        </footer>

        <AboutDrawer open={aboutOpen} onClose={() => setAboutOpen(false)} />

        <Modal
          open={resetOpen}
          onClose={() => setResetOpen(false)}
          variant="dialog"
          width="sm"
          title={example ? 'Restore the worked example?' : 'Start over?'}
          eyebrow={example ? 'Sample run' : 'Local data only'}
          testId="reset-dialog"
          footer={
            <>
              <Button variant="ghost" onClick={() => setResetOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="accent"
                data-testid="reset-everything"
                onClick={() => {
                  setResetOpen(false);
                  if (example) {
                    // The example lives in memory. Reloading its address rebuilds it.
                    window.location.reload();
                    return;
                  }
                  reset();
                  navigate('home');
                  // Navigation clears toasts, so show this one after the view has changed.
                  window.setTimeout(() => toast({ message: 'Cleared. You are back at the start.' }), 120);
                  announce('Your choices were cleared.');
                }}
              >
                {example ? 'Restore' : 'Clear my choices'}
              </Button>
            </>
          }
        >
          <p className="text-[14px] leading-relaxed">
            {example
              ? 'This puts the sample run back to its four choices. Your own run is separate and is not touched.'
              : 'Your four choices are stored in this browser only. Starting over clears them and takes you back to the portfolio.'}
          </p>
        </Modal>
      </div>
    </GuideDock>
  );
}

function SaveIndicator({ mode, savedAt }: { mode: 'local' | 'memory'; savedAt: string | null }) {
  if (mode === 'memory') {
    return (
      <Tag tone="ochre" title="Browser storage is blocked or unavailable.">
        <CircleAlert size={11} aria-hidden="true" />
        <span data-testid="save-status">Not saved to this browser. Choices last until this tab closes</span>
      </Tag>
    );
  }
  return (
    <span className="meta text-[11px]" data-testid="save-status">
      {savedAt ? `Saved in this browser at ${formatTime(savedAt)}` : 'Choices save in this browser'}
    </span>
  );
}
