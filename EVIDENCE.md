# Evidence

What Groundwork rests on, what was invented and what has been checked. Last updated 4 December 2026.

## Sources that were read

| Source                                                                                                                                 | Read on     | What it is used for                                   |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- |
| [Get started with smart reports](https://support.claude.com/en/articles/16893491-get-started-with-smart-reports), Claude Help Center   | 30 Nov 2026 | The structure of the report and the first ground rule |
| [Workforce Transformation Program Manager](https://job-boards.greenhouse.io/anthropic/jobs/5497737008), Anthropic careers              | 4 Dec 2026  | The role this concept responds to                     |
| [Brand guidelines skill](https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md), anthropics/skills on GitHub | 25 Nov 2026 | Starting points for the colours                       |

The help article was not read again on 4 December, so anything that changed after 30 November is not reflected here.

From the article, Groundwork takes these facts and nothing more. Smart reports are an Enterprise analytics feature that is off by default. An owner or admin creates one for a team or department and a range of up to 28 days. The report covers workstreams, task outcomes, pain points, work people are automating and recommendations, counted in sessions and spend at list price. Attribution to individuals is off by default. The article says the reports are not designed for evaluating individual performance or making employment decisions.

## What was never seen

The real Smart reports screen. The layout of the report in Groundwork, the order of its tabs, the bars and the drill-down are Groundwork's own design. It should not be read as a picture of the product.

## What is synthetic

Larkfield does not exist. Its people, their titles and quotes, the three asks, every number in the report, the dates and the decision record were written for this scenario. No real company, customer or person is described, and nothing in it comes from Sean's previous employers.

## What is scripted

Each step offers three fixed options. The verdict and feedback for each option, the leaders' replies and the fifteen answers in the guide were written in advance. The same choices always produce the same record. No model is called at runtime, and the build contains no API key. A provider for live answers exists behind a server-side endpoint setting, and that setting is empty.

## What has been checked by machine

Run on 4 December 2026.

| Check                                                                                      | Result           |
| ------------------------------------------------------------------------------------------ | ---------------- |
| Typecheck, strict                                                                          | Pass             |
| Unit tests                                                                                 | 81 pass, 8 files |
| Browser tests, desktop                                                                     | 8 pass           |
| Browser tests, phone width                                                                 | 2 pass           |
| axe-core scan of every screen and state against WCAG 2.1 A and AA rules, desktop and phone | No violations    |
| Pages smoke test against the live site                                                     | Pass             |

The unit tests cover the report arithmetic, the record builder, the reducer, storage, the guide's answer matching and the integrity of the scenario. One of them requires every choice to have exactly one option that keeps its ground rule. Another requires that the record never decides the staffing question, whatever the visitor chooses.

An automated scan finds a subset of accessibility problems. It does not replace a screen reader.

## What has not been checked

No person has used Groundwork. No screen reader, Safari, Firefox or physical touch device was used. Nobody in a people, legal or analytics role has reviewed the ground rules or the wording of the record.

## Outcomes

None. Groundwork claims no time saved, no adoption lift and no business result. The three checks at the end of the record are proposals, and the page labels them "Proposed, not measured".
