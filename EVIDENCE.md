# Evidence

What Groundwork rests on, what was invented and what has been checked. Last updated 5 December 2026.

## Sources that were read

| Source                                                                                                                                 | Read on     | What it is used for                                   |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- |
| [Get started with smart reports](https://support.claude.com/en/articles/16893491-get-started-with-smart-reports), Claude Help Center   | 30 Nov 2026 | The structure of the report and the first ground rule |
| [Workforce Transformation Program Manager](https://job-boards.greenhouse.io/anthropic/jobs/5497737008), Anthropic careers              | 4 Dec 2026  | The role this concept responds to                     |
| [Brand guidelines skill](https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md), anthropics/skills on GitHub | 25 Nov 2026 | Starting points for the colours                       |

None of the three was read again on 5 December, so anything that changed after the dates above is not reflected here.

From the article, Groundwork takes these facts and nothing more. Smart reports are an Enterprise analytics feature that is off by default. An owner or admin creates one for a team or department and a range of up to 28 days. The report covers workstreams, task outcomes, pain points, work people are automating and recommendations, counted in sessions and spend at list price. Attribution to individuals is off by default. The article says the reports are not designed for evaluating individual performance or making employment decisions.

## What was never seen

The real Smart reports screen. The layout of the report in Groundwork, the order of its tabs, the bars and the drill-down are Groundwork's own design. It should not be read as a picture of the product.

No real program portfolio, adoption plan or measurement plan from any company was used as a model. The portfolio board, the adoption plan and the measures table are Groundwork's own.

## What is synthetic

Larkfield does not exist. Its people, their titles and quotes, the three asks, every number in the report, the dates and the decision record were written for this scenario. So were the four programs, their order, their stages and the week ahead. So were the five draft messages in the adoption plan, the questions each group is expected to ask and the three requests for measures that are turned down. No real company, customer or person is described, and nothing in it comes from Sean's previous employers.

## What is scripted

Each step offers three fixed options. The verdict and feedback for each option, the leaders' replies and the twenty-five answers in the guide were written in advance. The same choices always produce the same record. The adoption plan is fixed text. It follows the choices that keep their ground rules, and it says so when the visitor's record chose differently. No model is called at runtime, and the build contains no API key. A provider for live answers exists behind a server-side endpoint setting, and that setting is empty.

## What the figures on the measures page are

Two kinds, and the page keeps them apart.

The three bars at the top are counts read from the visitor's own record: ground rules kept, parts with a named owner and leaders who would sign. They change with the visitor's choices and show "Open" until a choice exists.

The baselines in the table come from the synthetic November report or from the scenario. Two are computed from the report's own numbers by the same code that draws the report, so they cannot drift from it: 214 of 1,310 triage sessions with the instructions pasted in by hand, and 932 of 1,310 done in one pass. The other three are facts of the scenario, such as no team yet running a shared version.

Everything after go-live on 8 January 2027 is empty. Day 30 and day 90 carry what a read should show under a hatched bar, and the key above the table reads "No reading yet". Those entries are proposals.

## What has been checked by machine

Run on 5 December 2026.

| Check                                                                                      | Result             |
| ------------------------------------------------------------------------------------------ | ------------------ |
| Typecheck, strict                                                                          | Pass               |
| Unit tests                                                                                 | 124 pass, 11 files |
| Browser tests, desktop                                                                     | 13 pass            |
| Browser tests, phone width                                                                 | 2 pass             |
| axe-core scan of every screen and state against WCAG 2.1 A and AA rules, desktop and phone | No violations      |
| Pages smoke test against the build, served under the Pages path                            | Pass               |

The same smoke test is run against the live address after each deploy. That result is reported with the deploy and is not recorded in this file.

The unit tests cover the report arithmetic, the record builder, the reducer, storage, the guide's answer matching, the portfolio order, the adoption plan, the measures and the integrity of the scenario. One of them requires every choice to have exactly one option that keeps its ground rule. Another requires that the record never decides the staffing question, whatever the visitor chooses. A third fails if any draft message in the adoption plan contains a usage number or a claim about time saved.

An automated scan finds a subset of accessibility problems. It does not replace a screen reader.

## What has not been checked

No person other than Sean has used Groundwork, and no observation from a test session has been recorded. No screen reader, Safari, Firefox or physical touch device was used. Nobody in a people, legal or analytics role has reviewed the ground rules, the wording of the record, the draft messages or the choice of measures.

## Outcomes

None. Groundwork claims no time saved, no adoption lift and no business result. The three checks at the end of the record are proposals, and the page labels them "Proposed, not measured". The measures page has no reading after the November baseline, and it turns down a request for hours saved because nobody measured the hours before.
