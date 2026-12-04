# Groundwork

A decision guide for work that crosses teams.

- Live prototype: https://nativebees.github.io/Groundwork/
- The finished record in one click: https://nativebees.github.io/Groundwork/?example=worked#/record

Groundwork is an independent portfolio concept by Sean Gillespie, built for the [Workforce Transformation Program Manager](https://job-boards.greenhouse.io/anthropic/jobs/5497737008) role at Anthropic. It is not an Anthropic product, and it does not describe Anthropic's internal systems.

![The Groundwork overview: three leaders' asks on the left converge on a one-page decision record on the right](docs/screenshots/overview.webp)

## The idea

Work that crosses teams tends to stall in the same place. Everyone can see the problem, three teams each hold a piece of it, and nobody has written down the one question a named person could decide. Groundwork walks through that moment in four steps and ends with a single page a new leader could pick up cold.

It starts where a people team would plausibly first notice a change in how work gets done, which is a Claude Smart Report. At Larkfield, a synthetic company, the Customer Support report shows a triage workflow the team saved for itself. In the same week Sales Operations asks for it, IT Helpdesk has already copied it, and Finance asks what it means for two open coordinator roles. You play the people program manager. The Chief People Officer decides.

| Step      | What you do                                              | The ground rule it applies          |
| --------- | -------------------------------------------------------- | ----------------------------------- |
| 1. Signal | Read the Smart Report and find the work that is changing | Reports describe work, never people |
| 2. Frame  | Turn three asks into one question                        | One question, one decider           |
| 3. Align  | Weigh three ownership options with three leaders         | Every part has a named owner        |
| 4. Record | Choose who hears first, then read the page               | The people affected hear it first   |

Each step has one choice with three options, and any choice is allowed. The record is built from what you chose and marks every gap in plain words, so a weak run teaches as much as a strong one. The whole thing takes about two minutes.

## What is real and what is invented

Smart reports are a real Claude Enterprise feature. The [help article](https://support.claude.com/en/articles/16893491-get-started-with-smart-reports) was read on 30 November 2026, and Groundwork follows what it says: the section names, the units (sessions and spend at list price), the 28-day limit, attribution off by default, and the statement that the reports are not designed for evaluating individual performance or making employment decisions. That statement is the first ground rule.

Everything else is invented. Larkfield, its people, the numbers in the report and the leaders' replies were written for this scenario. The layout of the report is Groundwork's own, because the real screen was never seen. The guide's answers come from a fixed, reviewed set. No model is called, no key is in the code, and nothing you type or choose leaves your browser.

## Screens

Step 1 opens on the report. The workstream that matters is the one where most sessions start from a workflow the team saved for itself.

![Step 1, Signal: a synthetic Smart Report for Customer Support with the triage workstream open](docs/screenshots/signal.webp)

Step 3 puts three options in front of three leaders and shows who would sign and who owns each part.

![Step 3, Align: three leaders, three ownership options and the option that keeps the ground rule](docs/screenshots/align.webp)

Step 4 is the output, one page with the question, the evidence, the recommendation, the owners and what was not decided.

![Step 4, Record: the finished decision record with four of four ground rules kept](docs/screenshots/record.webp)

## Run it

Node 22.12 or later.

```bash
npm ci
```

```bash
npm run dev
```

## Checks

Typecheck, 81 unit tests and the production build:

```bash
npm run check
```

Ten browser tests cover the full path, a weak path, an unfinished record, blocked storage, the "How this works" drawer, the guide dock, a phone-width run and an axe scan of every screen. On a new machine, run `npx playwright install chromium` once first.

```bash
npx playwright test --trace off
```

The Pages smoke test serves the build under the deployed path, then walks the overview, the worked example and a deep link. Pass the live URL as an argument to run it against the deployment.

```bash
npm run verify:pages
```

## Deploy

Every push to `main` runs `.github/workflows/deploy-pages.yml`. It runs the checks, builds the site and publishes it to GitHub Pages. A failing check blocks the deploy.

## More

| File             | What it covers                                                           |
| ---------------- | ------------------------------------------------------------------------ |
| `WALKTHROUGH.md` | A thirty-second path and a two-minute path through the prototype         |
| `ROLE_FIT.md`    | What the posting asks for, where it appears and what was left out        |
| `EVIDENCE.md`    | Sources and the dates they were read, what is synthetic, what is tested  |
| `DECISIONS.md`   | The choices that shaped the prototype and the reason for each            |
| `DESIGN.md`      | Colour, type, layout, motion and accessibility                           |
| `AUTHORSHIP.md`  | Who did what, and which claims this repository does and does not support |

## Where it came from

Groundwork is a fork of [Fieldwork](https://github.com/nativebees/Fieldwork-LMS), a prototype built for a different role, and it keeps that repository's history. It reuses Fieldwork's design tokens, guide dock and Smart Report idea. The product, the scenario and the screens are new.
