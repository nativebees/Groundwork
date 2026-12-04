# Design

## What the design has to do

A recruiter should understand what Groundwork is for within a minute and finish it within two. So each screen does one thing, each step asks for one choice, and the last screen is the output.

## Colour

The palette comes from Sean's original Fieldwork brief. Its starting points are the colours in Anthropic's public brand guidelines skill, read on 25 November 2026.

| Role                                         | Token             | Value     |
| -------------------------------------------- | ----------------- | --------- |
| Page                                         | `canvas`          | `#faf9f5` |
| Cards and the record                         | `paper`           | `#ffffff` |
| Quiet fills                                  | `surface`         | `#e8e6dc` |
| Text and the dark panels                     | `ink`             | `#141413` |
| Secondary text                               | `ink-2`           | `#5c5b57` |
| The chosen option, a gap, sessions in charts | `terracotta`      | `#d97757` |
| Primary buttons and accent text              | `terracotta-deep` | `#a8482a` |
| A ground rule that is kept                   | `sage-deep`       | `#4c6035` |
| A choice that is out of bounds               | `ochre-deep`      | `#7a5a12` |
| Spend in charts                              | `chart-project`   | `#3f74ad` |

Apart from the primary button, colour carries three meanings. Clay is the visitor's own choice and anything that leaves a gap. Sage is a rule that is kept. Ochre is a use the report was not designed for. `src/styles/tokens.test.ts` asserts contrast for the text pairings the app uses.

## Type

Two families, both bundled so nothing loads from a font service. Newsreader sets the headings, the leaders' quotes and the title of the record, because the output is a document and should read like one. Instrument Sans sets everything a visitor operates: buttons, options, labels and tables. Labels are sentence case throughout.

## The overview's one picture

The overview shows the idea working before it explains anything. Three leaders' asks sit on the left of a dark panel, a decision record sits on the right, and three lines run from the asks into the page. Choosing a leader lights the line of the record that answers them. This is the only decorative motion in the product. The lines draw once and the rows of the record arrive in order.

## The steps

Every step has the same four parts in the same order: where you are, the ground rule the step applies, the material to read and one choice. Feedback appears under the choice, and the button to the next step appears only after a choice is made. Step 1 holds its choice back until the visitor has opened the workstream that matters, so the page reads one thing at a time.

## The report

The Smart Report card borrows the documented structure of the feature and nothing else. Its dark header carries the scope, the dates, the attribution setting and a label that says the report is synthetic. Workstreams are paired bars, with share of sessions in clay and share of spend in blue, and the count beside them. The layout is Groundwork's own.

## The record

The record is a white page on the ivory canvas, with the question in the display face and every other part under a small plain label. Its first line says that Larkfield is a synthetic company, so the page carries that label wherever it is seen or captured. A gap is a clay-washed line directly under the part it affects, and a part with no owner reads "Nobody" in clay. The panel beside the record counts the ground rules kept and turns dark when all four are.

## Motion

Motion answers an action. A stage appears when it is reached, and an option fills when it is chosen. All of it is switched off under the reduced-motion setting, and the Pages smoke test runs with that setting on.

## Accessibility

Each choice is a fieldset of native radio buttons with the question as its legend. The stepper, the report tabs and every button are reachable from the keyboard with a visible focus ring, the drawer and the start-over dialog close with Escape, and the layout holds at phone width. An axe-core scan of every screen and state runs in the browser tests. No screen reader has been used.

## What is original

The mark is an ink tile with two ivory corner lines, one inside the other, and a clay dot where the outer lines meet. Pip, the guide character, was drawn for Fieldwork and carries over. Neither is Anthropic's logo or mascot, and no Anthropic wordmark appears anywhere.
