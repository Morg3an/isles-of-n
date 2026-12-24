# Design system

Deep blue sea, glass panels, one warm yellow. Rounded and friendly, but clear first. The frames are in `assets/frames.jpg`.

## Type

- **Fredoka** for everything except code. Titles 600, body 400, buttons 600.
- **JetBrains Mono** for code, with ligatures off, so beginners see the characters they must type.
- Body 16 px or more. Nothing under 13 px. Sentence case.

## Colour

The player can change the gradient, the glass and Genny. Everything else is fixed.

| Token | Dark panels | Light panels | Used for |
|---|---|---|---|
| `panel` | `#071d49` | `#ffffff` | Panel colour, mixed over the gradient |
| `codeBackground` | `#041333` at 50% | `#0a2350` at 6% | Behind code, over the panel |
| `ink` | `#ffffff` | `#0a2350` | Text |
| `soft` | `#cfe3ff` | `#33507f` | Secondary text |
| `ok` | `#7df0c0` | `#0a7a52` | Passed |
| `bad` | `#ff93a5` | `#b81f3d` | Failed |
| `sun` | `#ffd84d` | `#ffd84d` | Main buttons, highlights, `any`. Always with `#2b2100` text |
| `sunEdge` | `#c79a10` | `#8a5a00` | Edge of main buttons, since yellow is hard to see on white |

Code colours:

| Token | Dark panels | Light panels |
|---|---|---|
| keyword | `#8fd0ff` | `#0b5cb5` |
| type | `#7df0c0` | `#0a7a52` |
| number | `#ffd84d` | `#8a5a00` |
| string | `#ffb38a` | `#a8400c` |
| comment | `#a9bcdc` | `#55698c` |

Never use colour alone to show meaning. Passed and failed also have an icon and a word.

## Presets

| Name | Start | End | Angle | Blur | Glass | Corners | Panels |
|---|---|---|---|---|---|---|---|
| Compiler blue (default) | `#0a2a66` | `#3178c6` | 165° | 14 px | 62% | 20 px | dark |
| Midnight | `#040a1e` | `#16376f` | 180° | 10 px | 70% | 20 px | dark |
| Daylight | `#cfe8ff` | `#8ec5f7` | 165° | 16 px | 90% | 24 px | light |
| Lagoon | `#063a52` | `#108189` | 150° | 18 px | 60% | 28 px | dark |
| Coral dusk | `#1b2766` | `#b8536e` | 170° | 22 px | 58% | 24 px | dark |
| Blueprint | `#1546a8` | `#1546a8` | 0° | 0 px | 90% | 4 px | dark |

Genny's colours: Compiler `#8fd6ff`/`#3178c6`, Banana `#fff0a0`/`#f2b705`, Coral `#ffc2b0`/`#e8604c`, Mint `#c5ffe3`/`#1fa67a`, Ink `#8a9cc8`/`#26345f`.

## The contrast guard

Players can pick any gradient. They must never end up with code they cannot read.

**Rule:** all text, including every code colour, has a contrast of at least 4.5:1 with what is really behind it. Icons, focus rings and control edges need 3:1.

The prototype showed why. These were the lowest values found across the gradient:

| Style | Problem | Measured |
|---|---|---|
| Daylight | `comment` and `type` in code | 4.4 and 4.3 |
| Lagoon | `bad` on a panel | 4.4 |
| Lagoon, Coral dusk | White headings straight on the gradient | 3.7 and 4.0 |
| Custom white at 35% glass | All code | 1.1 to 1.6 |
| Custom yellow at 62% glass | All code | 2.9 to 4.0 |

The first three were fixed in the presets above. The last two are the guard's job.

**How it works.** `src/domain/contrast.ts`, pure functions:

1. Sample the gradient at 9 even points, mixing in sRGB as CSS does.
2. At each point, lay the panel colour over it at the chosen glass strength, then lay the code background over that.
3. Take the lowest WCAG ratio of every text and code colour, on both the panel and the code background.
4. If any is under 4.5, raise the glass strength one point at a time, up to 100%. This is always enough: a solid panel is readable over anything, and a test checks that.
5. For headings on the bare gradient, sample 33 points, since no glass evens out the dips. Choose white or `#0a2350`, whichever is better at its worst point. If neither reaches 4.5, put headings on a panel strip.

**What the player sees.**

- Their colours are never changed. Only the glass gets stronger.
- The slider shows both their choice and what is in use: "62%, using 78% so code stays readable".
- Genny mentions it once per visit.
- The guard runs while a picker is being dragged, on "Surprise me", and when a save is imported.
- Blur is not counted, since it does not reliably help.

Genny's colours are free, but her eyes and mouth stay dark on light, and she gets a thin outline when her body is under 1.5:1 with what is behind her.

**Tests:** every preset passes for every colour. 1,000 random gradients end with every colour at 4.5 or more. Pure white, pure black, pure yellow and black-to-white are named cases.

## Hover

Five choices: Lift, Glow, Tilt, Squish, None. They apply only on devices with a real hover, never to controls that are off (`disabled` or `aria-disabled`), and never move neighbouring items. Glow is a shadow, not movement, so Calm keeps it. The area that catches the mouse stays still while the button moves, or it would shake at its edges.

Focus is always visible, whatever the choice. It has two rings that touch: yellow `sun` outside and dark `#2b2100` inside. Whatever is behind them, at least one has 3:1.

## Shape and space

- Glass panels with a 1 px edge. Blur 0 to 40 px, glass 35 to 100%, corners 0 to 36 px. The gradient's angle is 0 to 360 degrees.
- Main buttons are yellow with a solid lower edge. One main button per panel. Other buttons use the code background with a 1 px `soft` edge.
- The bar is always solid `#071d49`, on top from 800 px wide and with its links at the bottom below that. Dialogs are solid too, since the guard does not know what is behind them.
- Leave about 90 px above the first panel on a screen, so Genny has somewhere to sit.
- Drawings are flat shapes with light from the top left: a base, a darker side and a light edge.

## Motion

- 150 to 300 ms for controls, up to 500 ms for Genny, with a slight overshoot. The sea drifts slowly, and the islands and the boat bob by 2 to 3 px. Ripples show at the shores, behind the boat and where the player taps. Only the drawings move, never the buttons.
- "Calm", or the system's reduced-motion setting, turns off movement. Nothing important is shown by movement alone, and minigames get a slower turn-based mode.
- Nothing flashes more than three times a second.

## Sound

Short soft tones, made in code, for right and wrong answers, test results, and finishing a step, a lesson, an island or the boss. Sound is on at first. A mute button is always one tap away, and no sound plays before the player's first click.

## Rest reminders

Every 25 minutes of activity by default, adjustable from 10 to 60, or off. The timer runs only if the player did something in the last 2 minutes. It never interrupts a running minigame, boss or test. It waits for the next pause, and the player can always say "Ask again in 10 minutes".

## Accessibility

Target WCAG 2.2 AA.

- Everything works by keyboard, in a sensible order. Escape leaves the code editor, since Tab indents there, and the editor says so.
- Touch targets are at least 44 px.
- Visuals have a text version of each step.
- Dragging always has a button and keyboard alternative.
- Pages work at 200% zoom and 360 px wide.
