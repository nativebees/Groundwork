# Authorship

A factual note on who did what. Update it as the facts change.

## Product direction: Sean Gillespie

On 4 December 2026 Sean asked for Fieldwork, his earlier prototype, to be evolved for a different role, the Workforce Transformation Program Manager at Anthropic. He set these terms:

- keep the Smart Reports structure
- focus on that role's audience and the output it is expected to produce
- make it more approachable and less complex than Fieldwork, so a recruiter can see its value quickly
- fork the original so it is not overwritten, give the new prototype a fitting name and publish it from a new repository

He left the product decisions to Claude Code, to be made from the role posting. The honesty boundaries of his original Fieldwork brief still apply: synthetic data labelled as synthetic, scripted guidance labelled as scripted, no fabricated outcomes, no key in frontend code and no Anthropic wordmark or mascot.

On 5 December 2026 Sean reviewed the published first version and asked for a wider scope. The first version showed one decision, and its own notes said that a portfolio, adoption content and a dashboard had been left out. He asked for:

- several priorities and programs in place of a single decision
- a portfolio view, adoption content and a measurement dashboard
- a simple way to move between them, and he suggested a switch at the top with up to four positions
- subtle animation, and a banner with some personality that does not get in the way of what was already there
- the repository's About text rewritten once the scope had changed

He again left the design of each part to Claude Code.

## Implementation: Claude Code

The first version of Groundwork was written by Claude Code in one session on 4 December 2026. That includes:

- the name and the concept, a four-step decision guide that ends in a one-page record
- the four ground rules
- the scenario: Larkfield, its people and their quotes, the three asks and every number in the report
- the choices, their verdicts and feedback, and the answers in the guide
- the screens, the rules that build the record, the tests and these documents
- decisions 1 to 17 in `DECISIONS.md`

The wider scope was written by Claude Code on 5 December 2026, to Sean's request above. That includes:

- the switch with four views, and the six stages that tie them together
- the portfolio: the four programs, the reason for each one's place, the week ahead and the three questions that set the order
- the adoption plan: the five groups, the order, the dates, the draft messages, the questions to expect and the first week
- the measures: the five measures, their baselines, what each later read should show and the three requests that are turned down
- the banner and its drawing, and the other motion
- ten further answers in the guide, which now has twenty-five
- decisions 18 to 32 in `DECISIONS.md`, and the repository's About text

Sean has seen the first version and directed the second. He has not edited any of the copy. Anything he rewrites should be noted here.

## What carries over from Fieldwork

Groundwork is a fork of [Fieldwork](https://github.com/nativebees/Fieldwork-LMS), and this repository keeps Fieldwork's history up to commit `247fe9c`. From Fieldwork it reuses the colour and type tokens, which come from Sean's original brief, and several pieces Claude Code wrote there: the interface primitives, the guide dock, the boundary between scripted and live answers, the visit-count switch and the Pages workflow. Pip, the guide character, follows the character brief Sean wrote for Fieldwork and was drawn by Claude Code. The idea of grounding the demo in a synthetic Smart Report comes from Fieldwork v0.2.

Fieldwork's history includes an interface revision that Codex made at Sean's request on 1 December 2026. Groundwork uses none of that revision's layout, stylesheets or illustration. Three small mechanisms that first appeared in it were adapted: the worked example that opens from a link and runs in memory, the outline of the Pages smoke test and the licence notices file.

## Testing

On 4 December 2026 the first version passed 81 unit tests and 10 browser tests, including an axe-core accessibility scan, and the Pages smoke test passed against the live site. On 5 December 2026 the wider version passed 124 unit tests and 15 browser tests, again including the accessibility scan on desktop and at phone width. The current results are in `EVIDENCE.md`.

Sean reviewed the first version through its public address. No other person has used the application, and no test session has been observed. No screen reader, Safari, Firefox or physical touch device was used.

## Publication

On 4 December 2026 Sean asked for Groundwork to be published through GitHub Pages. He created the repository `nativebees/Groundwork` and set its Pages source to GitHub Actions. Claude Code pushed the build to `main`, and the repository's workflow deployed it. The wider version was published the same way on 5 December 2026.

## Reviewer feedback

| Date       | Reviewer role                 | Task attempted                             | What was observed                                                                                                   | Change made                                                                           |
| ---------- | ----------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 5 Dec 2026 | Sean Gillespie, product owner | Read the first version at its live address | It showed a single decision. The role holds several programs, and adoption and measurement were missing altogether. | The portfolio, the adoption plan, the measures, the switch and the banner were added. |

No feedback from anyone else has been recorded.

## Claims this repository supports

- Sean directed a working prototype built with Claude Code, forked from his earlier prototype.
- The prototype shows four programs on synthetic data and works one of them from a signal to a decision record, an adoption plan and a set of measures, with scripted guidance.
- Its scope changed once, on Sean's direction, after he reviewed the first version.

## Claims it does not support

- That Sean ran this decision, or one like it, in a previous role.
- That it uses Claude at runtime.
- That it shows a real Smart Report or the real Smart reports screen.
- That Sean ran a portfolio like this one, or sent any of these messages.
- That anything in the adoption plan was delivered, or that any measure after the November baseline has a reading.
- That it has been tested with users or improved any business result.
