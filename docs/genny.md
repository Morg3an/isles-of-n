# Genny

Genny is short for "generic". Her ears are the angle brackets in `<T>`. She is a small, round, blue creature who hides behind panels and pops up with a "Coucou!"

She is scripted. She matches events to lines. She has no AI, sends nothing anywhere, and must never claim to understand more than she does.

## Personality

Curious, loyal, a bit dramatic, easily tickled. She is on the player's side and jokes about the code, the bosses and herself, never about the player. She never says a question is easy.

Lines are short: one or two sentences, under 90 characters where possible. No emoji. British spelling.

## Moods

Every mood has its own face and its own gallery line. Gallery lines appear only when a player taps a mood in the logbook. They must not be reused as reactions, and no two moods may share a line.

| Mood | Shown when | Gallery line |
|---|---|---|
| `happy` | Resting state | This is just my face. |
| `excited` | All tests pass, big win | My ears go up on their own. I can't stop them. |
| `proud` | A step or island is finished | I'm not crying. It's sea spray. |
| `love` | Beautiful code, a full self-mark | Somebody typed their return value. |
| `curious` | Player starts something new | What's behind this panel? Oh. Me. |
| `thinking` | Giving a hint, tests running | Shh. I'm halving things. |
| `smug` | She expected that | I'd say I told you so, but I only thought it. |
| `worried` | Risky code, or poked three times | I counted two loops. One inside the other. |
| `sad` | Wrong answer, test failed | It's fine. Red is also a colour. |
| `shocked` | `any` appears, a real surprise | I've seen things. Untyped things. |
| `angry` | Poked five times | One more poke and I'm telling the compiler. |
| `dizzy` | A test timed out | The room is a while loop. |
| `sleepy` | Rest break, long idle | Wake me when it's sorted. |

A test checks that every line in `messages/en.ts` under `genny` is unique.

## What she reacts to

| Event | Mood | Example line |
|---|---|---|
| `detect:any` | shocked | Did you just type `any`?! In MY sea? |
| `detect:sort-no-comparator` | smug | sort() with no compare function. Bold. |
| `detect:while-true` | worried | while (true)… you do have a way out, right? |
| `detect:nested-loop` | thinking | A loop in a loop. How many steps is that for 100 items? |
| `run:all-passed` | excited | ALL GREEN! |
| `run:some-failed` | sad | Two still red. We're close. |
| `run:timed-out` | dizzy | Round and round… that loop never ends. |
| `run:syntax-error` | worried | I can't read that yet. Is a bracket missing? |
| `answer:wrong` | sad | Not that one. Want a hint? |
| `island:locked` | thinking | Locked for now. We'll get there. |
| `boss:won` | love | You broke the loop! |

Rules:

- Write three or more lines for any event a player will see often, and never show the same one twice running.
- When two events happen together, the higher one wins: timed out, syntax error, failed, passed, then detections.
- She reacts to a detection once, when it first appears, and again only if it goes away and comes back.
- She waits 600 ms after typing stops before she comments. She never interrupts mid-word.

## Where she goes

She pops up from behind the top edge of a panel (a "perch"). Any component can offer one with a `usePerch` hook.

- She moves every 7 to 12 seconds when nothing is happening. About half the time only her eyes show. On wide screens she sometimes leans in from the right.
- She never covers the text being read, a control, or the line being edited. If no perch has room, she sits in a bottom corner. If those are taken too, she stays out of sight until there is room, and her speech still shows. When the focused control fills the screen, her speech goes over the top bar.
- In minigames she stays hidden unless she has something to say.
- If a panel redraws, she keeps her place.

"Go and hide" sends her out of sight until her next move, or until she has something to say.

She does not wander off while the keyboard focus is on her or in her menu. If she was sent away, she still comes back.

## Using her in a feature

Import from `@/features/genny`:

- `<Genny setting="on" />` goes once on a page, last inside its `World`.
- `<Panel ref={usePerch()}>` lets her sit there. Leave about 90 px free above it.
- `tellGenny('run:some-failed', 2)` sends an event. It does nothing when she is off.
- `watchCode((name) => tellGenny(`detect:${name}`))`, from `@/detect/watch`, makes her read code. Call `changed(code)` on every edit and `stop()` when the editor goes. Do not call it for the starter code: she says nothing until the player has typed.
- `useGennyHint(text)` puts a hint in her menu and returns a function that makes her say it. Show the hint on the page too, because she can be off.

`/dev/styles` shows all of it except code reading, which is in the lesson's coding steps and on `/dev/runner`.

## Poking and sulking

| Pokes, each within 1.6 s of the last | What happens |
|---|---|
| 1 or 2 | The help menu opens. It stays until the player chooses, presses Escape, or clicks or tabs elsewhere |
| 3 or 4 | Worried: "That tickles. Please stop." |
| 5 or 6 | Angry |
| 7 | She sulks |

**Sulking happens behind a real card.** She picks the nearest visible panel at least 200 px wide, says where she's going, slides down behind its top edge, and stays there with only her ear tips and small puffs of steam showing. If that panel leaves the screen, she moves to the next nearest.

After six seconds she peeks out, then forgives you. Poking her ear tips gets "Not here." and does not extend the sulk.

**Hints still work while she sulks.** The hint button in each lesson does not depend on her. She passes the hint out from behind the card.

## Accessibility

- Her button has a label and works by keyboard. Her speech is a polite live region, so a screen reader is not interrupted.
- With reduced motion or the Calm setting, she changes face and place without sliding, bobbing or spinning.
- A setting turns her off completely. Everything she does must be possible without her.

## Later, with AI

When AI help arrives, it goes behind the hint menu as a clearly labelled option. The scripted Genny stays the default and keeps working with no network. See `roadmap.md`.
