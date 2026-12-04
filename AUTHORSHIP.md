# Authorship

A factual note on who did what. Update it as the facts change.

## Product direction: Sean Gillespie

On 4 December 2026 Sean asked for Fieldwork, his earlier prototype, to be evolved for a different role, the Workforce Transformation Program Manager at Anthropic. He set these terms:

- keep the Smart Reports structure
- focus on that role's audience and the output it is expected to produce
- make it more approachable and less complex than Fieldwork, so a recruiter can see its value quickly
- fork the original so it is not overwritten, give the new prototype a fitting name and publish it from a new repository

He left the product decisions to Claude Code, to be made from the role posting. The honesty boundaries of his original Fieldwork brief still apply: synthetic data labelled as synthetic, scripted guidance labelled as scripted, no fabricated outcomes, no key in frontend code and no Anthropic wordmark or mascot.

## Implementation: Claude Code

Groundwork was written by Claude Code in one session on 4 December 2026. That includes:

- the name and the concept, a four-step decision guide that ends in a one-page record
- the four ground rules
- the scenario: Larkfield, its people and their quotes, the three asks and every number in the report
- the choices, their verdicts and feedback, and the fifteen answers in the guide
- the screens, the rules that build the record, the tests and these documents
- the decisions in `DECISIONS.md`

Sean has not yet reviewed or edited that copy. Anything he rewrites should be noted here.

## What carries over from Fieldwork

Groundwork is a fork of [Fieldwork](https://github.com/nativebees/Fieldwork-LMS), and this repository keeps Fieldwork's history up to commit `247fe9c`. From Fieldwork it reuses the colour and type tokens, which come from Sean's original brief, and several pieces Claude Code wrote there: the interface primitives, the guide dock, the boundary between scripted and live answers, the visit-count switch and the Pages workflow. Pip, the guide character, follows the character brief Sean wrote for Fieldwork and was drawn by Claude Code. The idea of grounding the demo in a synthetic Smart Report comes from Fieldwork v0.2.

Fieldwork's history includes an interface revision that Codex made at Sean's request on 1 December 2026. Groundwork uses none of that revision's layout, stylesheets or illustration. Three small mechanisms that first appeared in it were adapted: the worked example that opens from a link and runs in memory, the outline of the Pages smoke test and the licence notices file.

## Testing

On 4 December 2026 Groundwork passed 81 unit tests and 10 browser tests, including an axe-core accessibility scan, and the Pages smoke test passed against the live site. The current results are in `EVIDENCE.md`.

No person has tested the application. No screen reader, Safari, Firefox or physical touch device was used.

## Publication

On 4 December 2026 Sean asked for Groundwork to be published through GitHub Pages. He created the repository `nativebees/Groundwork` and set its Pages source to GitHub Actions. Claude Code pushed the build to `main`, and the repository's workflow deployed it.

## Reviewer feedback

None recorded.

| Date | Reviewer role | Task attempted | What was observed | Change made |
| ---- | ------------- | -------------- | ----------------- | ----------- |
|      |               |                |                   |             |

## Claims this repository supports

- Sean directed a working prototype built with Claude Code, forked from his earlier prototype.
- The prototype runs one complete scenario on synthetic data with scripted guidance.

## Claims it does not support

- That Sean ran this decision, or one like it, in a previous role.
- That it uses Claude at runtime.
- That it shows a real Smart Report or the real Smart reports screen.
- That it has been tested with users or improved any business result.
