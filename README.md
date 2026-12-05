# Groundwork

A working model of a People program manager's desk. Four programs are held at once, and the one that is due is worked from a signal to a decision, an adoption plan and its measures.

- Live prototype: https://nativebees.github.io/Groundwork/
- The finished record in one click: https://nativebees.github.io/Groundwork/?example=worked#/record

Groundwork is an independent portfolio concept by Sean Gillespie, built for the [Workforce Transformation Program Manager](https://job-boards.greenhouse.io/anthropic/jobs/5497737008) role at Anthropic. It is not an Anthropic product, and it does not describe Anthropic's internal systems.

![The Groundwork portfolio: a dark banner with a drawing of a plot being set out, above a board of four programs in the order they need attention](docs/screenshots/portfolio.webp)

## The idea

The role owns a few company-wide programs at the same time. It sets their order, connects the ones that overlap, brings each to a documented decision and then helps teams take the change up. Groundwork shows that work as four views behind one switch at the top of every page.

| View      | What it shows                                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Portfolio | Four programs in the order they need attention. Each has the reason for its place, its stage, what happens next and what it touches      |
| Program   | The program that is due, worked in four steps from a Claude Smart Report to a one-page decision record                                   |
| Adoption  | Who hears the decision, from whom, on which day and in what words, and what a team does in its first week                                |
| Measures  | Whether the decision is ready to hold today, what gets read at day 30 and day 90, and three measures that were asked for and turned down |

The setting is Larkfield, a synthetic company. Its Customer Support report shows a triage workflow the team saved for itself. In the same week Sales Operations asks for it, IT Helpdesk has already copied it, and Finance asks what it means for two open coordinator roles. That is program 1, and a decision on it is due in a week. Three other programs sit behind it: the ground rules for using reports like this one, a guide for managers whose teams' work has changed, and a review of the coordinator role that waits on purpose. You play the people program manager. The Chief People Officer decides.

Program 1 is the one you can work through. Its four steps each apply one ground rule.

| Step      | What you do                                              | The ground rule it applies          |
| --------- | -------------------------------------------------------- | ----------------------------------- |
| 1. Signal | Read the Smart Report and find the work that is changing | Reports describe work, never people |
| 2. Frame  | Turn three asks into one question                        | One question, one decider           |
| 3. Align  | Weigh three ownership options with three leaders         | Every part has a named owner        |
| 4. Record | Choose who hears first, then read the page               | The people affected hear it first   |

Each step has one choice with three options, and any choice is allowed. The record is built from what you chose and marks every gap in plain words, so a weak run teaches as much as a strong one. The other three views read from the same choices. Program 1 moves along the portfolio board as you make them, the adoption plan says whether it matches your record, and the measures show which parts of the decision are still open. The four steps take about two minutes.

## What is real and what is invented

Smart reports are a real Claude Enterprise feature. The [help article](https://support.claude.com/en/articles/16893491-get-started-with-smart-reports) was read on 30 November 2026, and Groundwork follows what it says: the section names, the units (sessions and spend at list price), the 28-day limit, attribution off by default, and the statement that the reports are not designed for evaluating individual performance or making employment decisions. That statement is the first ground rule.

Everything else is invented. Larkfield, its people, its four programs, their dates, the numbers in the report and the leaders' replies were written for this scenario. The messages in the adoption plan are drafts that nobody has received. The measures have baselines from the synthetic November report and nothing after it, because nothing has been measured, and the page shows those later readings as empty. The layout of the report is Groundwork's own, because the real screen was never seen. The guide's answers come from a fixed, reviewed set. No model is called, no key is in the code, and nothing you type or choose leaves your browser.

## Screens

Step 1 opens on the report. The workstream that matters is the one where most sessions start from a workflow the team saved for itself.

![Step 1, Signal: a synthetic Smart Report for Customer Support with the triage workstream open](docs/screenshots/signal.webp)

Step 3 puts three options in front of three leaders and shows who would sign and who owns each part.

![Step 3, Align: three leaders, three ownership options and the option that keeps the ground rule](docs/screenshots/align.webp)

Step 4 is the output, one page with the question, the evidence, the recommendation, the owners and what was not decided.

![Step 4, Record: the finished decision record with four of four ground rules kept](docs/screenshots/record.webp)

The adoption plan puts five groups in the order they are told. Each has a day, a messenger, a draft message and the question to expect.

![Adoption: a timeline from the decision to the day 90 check, and the plan for the first group to hear](docs/screenshots/adoption.webp)

The measures start from what the record says today, then set out what will be read later. Readings that do not exist yet are hatched.

![Measures: three bars read from the record, and a table of five measures with November baselines and hatched cells for day 30 and day 90](docs/screenshots/measures.webp)

## Run it

Node 22.12 or later.

```bash
npm ci
```

```bash
npm run dev
```

## Checks

Typecheck, 124 unit tests and the production build:

```bash
npm run check
```

Fifteen browser tests cover the full path from the portfolio to the measures, a weak path, an unfinished record, the plan and the measures before any choice, blocked storage, the "How this works" drawer, reduced motion, the guide dock, the worked example, keyboard use, a phone-width run and an axe scan of every screen. On a new machine, run `npx playwright install chromium` once first.

```bash
npx playwright test --trace off
```

The Pages smoke test serves the build under the deployed path, then walks the portfolio, the program, the worked example and three deep links. Pass the live URL as an argument to run it against the deployment.

```bash
npm run verify:pages
```

## Deploy

Every push to `main` runs `.github/workflows/deploy-pages.yml`. It runs the checks, builds the site and publishes it to GitHub Pages. A failing check blocks the deploy.

## More

| File             | What it covers                                                           |
| ---------------- | ------------------------------------------------------------------------ |
| `WALKTHROUGH.md` | A thirty-second path and a three-minute path through the prototype       |
| `ROLE_FIT.md`    | What the posting asks for, where it appears and what was left out        |
| `EVIDENCE.md`    | Sources and the dates they were read, what is synthetic, what is tested  |
| `DECISIONS.md`   | The choices that shaped the prototype and the reason for each            |
| `DESIGN.md`      | Colour, type, layout, motion and accessibility                           |
| `AUTHORSHIP.md`  | Who did what, and which claims this repository does and does not support |

## Where it came from

Groundwork is a fork of [Fieldwork](https://github.com/nativebees/Fieldwork-LMS), a prototype built for a different role, and it keeps that repository's history. It reuses Fieldwork's design tokens, guide dock and Smart Report idea. The product, the scenario and the screens are new.

The first version, published on 4 December 2026, showed one decision and nothing else. The portfolio, the adoption plan, the measures and the banner were added on 5 December 2026 after Sean reviewed it.
