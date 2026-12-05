# Design

## What the design has to do

A recruiter should understand what Groundwork is for within a minute. The first screen has to say that this role holds several programs at once, and the rest has to stay one press away without crowding it. So there is one switch with four positions, each view does one job, each step asks for one choice, and every view names the next one at its foot.

## Colour

The palette comes from Sean's original Fieldwork brief. Its starting points are the colours in Anthropic's public brand guidelines skill, read on 25 November 2026.

| Role                                          | Token             | Value     |
| --------------------------------------------- | ----------------- | --------- |
| Page                                          | `canvas`          | `#faf9f5` |
| Cards and the record                          | `paper`           | `#ffffff` |
| Quiet fills                                   | `surface`         | `#e8e6dc` |
| Text and the dark panels                      | `ink`             | `#141413` |
| Secondary text                                | `ink-2`           | `#5c5b57` |
| The thing in focus, a gap, sessions in charts | `terracotta`      | `#d97757` |
| Primary buttons and accent text               | `terracotta-deep` | `#a8482a` |
| A ground rule that is kept                    | `sage-deep`       | `#4c6035` |
| A choice that is out of bounds                | `ochre-deep`      | `#7a5a12` |
| Spend in charts                               | `chart-project`   | `#3f74ad` |

Apart from the primary button, colour carries three meanings. Clay marks the thing in focus: the visitor's own choice, the stage a program has reached, the day of the group that is selected and sessions in a chart. A gap also carries clay, always with the word "Gap" or "Nobody" beside it. Sage is a rule that is kept. Ochre is a use the report was not designed for, and the tag on a draft. Status never rests on colour alone. Each one has an icon and words. `src/styles/tokens.test.ts` asserts contrast for the text pairings the app uses.

## Type

Two families, both bundled so nothing loads from a font service. Newsreader sets the headings, the leaders' quotes, the draft messages and the title of the record, because those are documents and should read like documents. Instrument Sans sets everything a visitor operates and every figure: buttons, options, labels, tables and the numbers beside the bars. Labels are sentence case throughout.

## The switch

Four positions in one pill at the top of every page: Portfolio, Program, Adoption and Measures. An ink marker sits behind the open view and slides when another is chosen. The four steps of the program have their own bar under the header. It appears only while Program is open, so the other three views never show navigation they do not need. Below desktop width the switch takes a full row of its own.

## The banner

The portfolio opens on a dark banner with the product's one drawing. It makes the name literal: a plot being set out before anything is built. Four stakes stand for the four programs, string runs between them, one flag flies on the program that is due and a level on a tripod is sighted on it. Pip, the guide character, stands beside the level. The sentence under the heading says the same thing in words, and the caption explains the picture.

The drawing builds once, in order: the ground, the level, the stakes, the string and then the flag. After that only four things move, slowly. The flag stirs, the plumb bob swings, the dashes on the line of sight travel towards the flag and Pip blinks. A control in the corner pauses all of it. Under the reduced-motion setting nothing moves and the control is not shown, because there is nothing to pause. The drawing is hidden from assistive technology.

## The portfolio board

One row for each program, in the order it needs attention. The rank is a large numeral, the name is in the display face and the line under it gives the reason for the program's place. A track of six pegs shows the stage. Pegs behind the program are filled, the stage it has reached is a clay peg with a halo, and the rest are open rings. The stage is also written under the track, so nothing is read from the pegs alone. The header and the rows share one grid, which keeps each stage name over its peg.

A row opens to show the question, where it stands, who decides, who runs it, who it affects and where it touches the other programs. The program that is due is open when the page loads. Under the board, "The week ahead" sets out the coming week's dated events across the programs in one row, and "How the order is set" gives the three questions the order rests on.

## The program

The brief states the situation, says where the program stands on the six stages and shows the idea working before any step begins. Three leaders' asks sit on the left of a dark panel, a decision record sits on the right, and three lines run from the asks into the page. Choosing a leader lights the line of the record that answers them.

Every step has the same four parts in the same order: where you are, the ground rule the step applies, the material to read and one choice. Feedback appears under the choice, and the button to the next step appears only after a choice is made. Step 1 holds its choice back until the visitor has opened the workstream that matters, so the page reads one thing at a time.

## The report

The Smart Report card borrows the documented structure of the feature and nothing else. Its dark header carries the scope, the dates, the attribution setting and a label that says the report is synthetic. Workstreams are paired bars, with share of sessions in clay and share of spend in blue, and the count beside them. The layout is Groundwork's own.

## The record

The record is a white page on the ivory canvas, with the question in the display face and every other part under a small plain label. Its first line says that Larkfield is a synthetic company, so the page carries that label wherever it is seen or captured. A gap is a clay-washed line directly under the part it affects, and a part with no owner reads "Nobody" in clay. The panel beside the record counts the ground rules kept and turns dark when all four are.

## The adoption plan

A timeline runs from the decision to the day 90 check. Its points are evenly spaced, so the dates carry the timing and the distances carry none. The shape of a peg says what kind of day it is: filled for the decision and go-live, a ring for a day someone is told, a dashed ring for a check that has not happened. The label under each peg says the same in words.

Five groups are listed in the order they are told. Choosing one shows its plan in the panel beside the list and marks its day on the timeline in clay. The draft message is set in the display face on a quiet fill with a "Draft, not sent" tag, so it cannot be mistaken for something that was sent.

## The measures

The page has two kinds of figure and keeps them apart. Bars in ink are counts read from the visitor's own record. Bars in clay are shares of sessions from the Smart Report, in the colour the report card uses for sessions. A hatched track means there is no reading yet, and the key above the table says so.

The five measures are a real table with a header row, because each one is read across the same four columns. Below desktop width it stacks into blocks, with the baseline and the two later reads side by side on a tablet and in a column on a phone. Each later cell then carries its own "Not due" label, since the header row is no longer in view.

Every bar is one share of one whole on a 10px track. It starts square at the left and ends on a 4px corner. The figure is always written beside it in the sans face, and hovering a bar shows the exact count. The two guardrail bars also take keyboard focus. The three measures that were turned down are a plain list, each with a struck circle, who asked, the reason and what to read in its place.

## Motion

Outside the banner, motion is small and each piece shows what changed. The switch's marker slides to the view that was opened. A view fades in. The pegs on a track land in order, bars grow from zero, a board row opens and the audience panel rises when another group is chosen. In the steps, a stage appears when it is reached and an option fills when it is chosen. The guide character blinks and breathes slowly. All of it is switched off under the reduced-motion setting, and the Pages smoke test runs with that setting on.

## Accessibility

Each choice is a fieldset of native radio buttons with the question as its legend. The switch and the step bar are lists of links, and the open view is marked as current. The report tabs, the board rows, the audience buttons and every other control are reachable from the keyboard with a visible focus ring. A board row's button says whether it is open, and an audience button says whether it is selected. The drawer and the start-over dialog close with Escape. The measures table keeps its table semantics when it stacks. Every bar has a text equivalent that states its reading, and the hatched cells say "No reading yet" to a screen reader. The layout holds at phone width, where the guide's launcher shrinks to the character alone so that it covers as little of the page as it can.

An axe-core scan of every screen and state runs in the browser tests, on desktop and at phone width. No screen reader has been used.

## What is original

The mark is an ink tile with two ivory corner lines, one inside the other, and a clay dot where the outer lines meet. The banner's drawing was made for Groundwork as line art in the product's own ink, ivory and clay. Pip, the guide character, was drawn for Fieldwork and carries over. None of these is Anthropic's logo or mascot, and no Anthropic wordmark appears anywhere.
