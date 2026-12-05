import type { ReactNode } from 'react';
import { GROUND_RULES } from '../fixtures/company';
import { SOURCES } from '../fixtures/knowledge';
import { ROLE_FIT, ROLE_FIT_INTRO } from '../fixtures/roleFit';
import { analyticsStatus } from '../lib/analytics';
import { activeAskProvider } from '../providers/ask';
import { useStore } from '../state/store';
import { Modal } from './ui/Modal';
import { SourceLine, Tag } from './ui/primitives';

const BOUNDARIES: Array<{ what: string; status: string; detail: string }> = [
  {
    what: 'Larkfield, its leaders and what they said',
    status: 'Synthetic',
    detail: 'The company does not exist. Every name, quote, date and number was invented for this demo.',
  },
  {
    what: 'The four programs, their order and the week ahead',
    status: 'Synthetic',
    detail: 'Invented for the portfolio. One program can be worked through. The other three are summaries.',
  },
  {
    what: 'The Smart Report',
    status: 'Synthetic',
    detail:
      'Smart reports are a real Claude Enterprise feature. This one is invented. Its section names and units follow the public help article, and its layout is Groundwork’s own.',
  },
  {
    what: 'The choices, the feedback and the leaders’ replies',
    status: 'Scripted',
    detail: 'Fixed text, reviewed for this scenario. The same choices always give the same record. No model is called.',
  },
  {
    what: 'The guide dock',
    status: 'Scripted',
    detail: 'Pip answers from a fixed, reviewed set and says when it has no answer. Nothing you type is sent anywhere.',
  },
  {
    what: 'The adoption plan and its messages',
    status: 'Drafts',
    detail: 'Fixed text written for this scenario. Nobody has received a message, and no team has adopted anything.',
  },
  {
    what: 'The measures',
    status: 'Proposed',
    detail:
      'Baselines come from the synthetic report and the scenario. What each later read should show is a proposal. Nothing after go-live has been measured, and no outcome is claimed.',
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-rule py-4 first:border-t-0 first:pt-0">
      <h3 className="eyebrow mb-2.5">{title}</h3>
      {children}
    </section>
  );
}

export function AboutDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, save } = useStore();
  const visits = analyticsStatus();
  const ask = activeAskProvider();
  return (
    <Modal open={open} onClose={onClose} title="How this works" eyebrow="About Groundwork" width="md" testId="about-drawer">
      <Section title="What you are looking at">
        <p className="text-[14px] leading-relaxed">
          Groundwork is a working prototype with scripted guidance. It is an independent portfolio concept by Sean Gillespie about one idea:
          work that crosses teams gets decided when someone turns it into one question, one decider and one page.
        </p>
        <p className="mt-2 text-[14px] leading-relaxed">
          It has four views. The portfolio holds four programs in the order they need attention. The program view works one of them from a
          Smart Report to a decision record. The adoption plan and the measures show what follows the decision.
        </p>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
          It is not an Anthropic product and does not describe Anthropic’s internal systems.
        </p>
      </Section>

      <Section title="Why it is built this way">
        <p className="text-[13.5px] leading-relaxed">{ROLE_FIT_INTRO}</p>
        <ul className="mt-3 flex flex-col" data-testid="role-fit">
          {ROLE_FIT.map((row) => (
            <li key={row.id} className="border-t border-rule py-2.5 first:border-t-0">
              <p className="text-[13.5px] font-semibold">{row.asked}</p>
              <p className="mt-0.5 text-[13px] leading-snug">{row.shown}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-ink-2">
                <span className="font-semibold">Not shown. </span>
                {row.notShown}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[12.5px] leading-snug text-ink-2">
          The left-hand lines paraphrase the public role posting, listed under Sources. They are not quotations.
        </p>
      </Section>

      <Section title="The four ground rules">
        <ol className="flex flex-col gap-2" data-testid="ground-rules">
          {GROUND_RULES.map((rule) => (
            <li key={rule.id} className="text-[13px] leading-snug">
              <span className="font-semibold">
                {rule.number}. {rule.title}.
              </span>{' '}
              <span className="text-ink-2">{rule.statement}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Synthetic, scripted and real">
        <dl className="flex flex-col">
          {BOUNDARIES.map((row) => (
            <div
              key={row.what}
              className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-t border-rule py-2 first:border-t-0 first:pt-0"
            >
              <dt className="text-[13.5px] font-semibold">{row.what}</dt>
              <dd className="justify-self-end">
                <Tag tone="outline">{row.status}</Tag>
              </dd>
              <dd className="col-span-2 text-[13px] leading-snug text-ink-2">{row.detail}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] leading-snug" data-testid="ask-mode">
          <span className="font-semibold">Guide dock: {ask.label}. </span>
          <span className="text-ink-2">
            A live provider sits behind the same interface. It turns on only when a server route is configured, and it rejects any answer
            that cites a source it was not given. This build has no route, so no model is called.
          </span>
        </p>
      </Section>

      <Section title="Your data">
        <p className="text-[13.5px] leading-relaxed">
          {save.mode === 'local'
            ? 'Your choices are saved in this browser only, so a refresh keeps your place.'
            : 'Browser storage is blocked here, so your choices are held in memory and end when this tab closes.'}{' '}
          There is no account and no database. The record and the adoption plan download as local files.
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed" data-testid="visit-analytics">
          {visits.enabled
            ? 'Page visits are counted with GoatCounter, which sets no cookies and builds no profile. Only the name of the view you open is sent. Nothing you choose or type is included.'
            : `No visit analytics are running in this copy. ${visits.reason}`}
        </p>
        <p className="meta mt-2">
          {state.events.length} local {state.events.length === 1 ? 'event' : 'events'} recorded. They stay in this browser.
        </p>
      </Section>

      <Section title="Sources">
        <p className="mb-3 text-[13px] leading-snug text-ink-2">
          Summaries are written for this prototype. Each official page shows the date it was read.
        </p>
        <ul className="flex flex-col gap-3.5">
          {SOURCES.map((source) => (
            <li key={source.id}>
              <SourceLine sourceId={source.id} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Authorship">
        <p className="text-[13.5px] leading-relaxed">
          Product direction and the choice of role: Sean Gillespie. Scenario, copy and implementation: Claude Code, working from the role
          posting and Sean’s brief. Groundwork is a fork of Fieldwork, an earlier concept by Sean, and reuses its design tokens, guide dock
          and report rules. The portfolio, the adoption plan, the measures and the banner were added after Sean reviewed the first version.
          No testing with anyone else has been recorded yet.
        </p>
      </Section>
    </Modal>
  );
}
