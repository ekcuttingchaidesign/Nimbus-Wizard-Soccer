# Episode 1: The beginning

- **Dates:** 29 to 30 Dec 2026
- **Status:** done
- **Question:** what is the next game after Hitman Cricket, and how will we build it?
- **Answer:** a skate park game where stunts and baskets multiply into a high score, built for the browser with three.js
  and Rapier, in small steps that each have to prove themselves. Whether it is fun is still unproven.

## The plan

**Why this game.** The owner wants a game on the scale of Hitman Cricket that feels like a level up. They have no
game-design background and want to learn the real process while building.

**The rule for the whole project.** The heart of the game is fun. If it is not fun, building it is a waste.

**In this episode.** Agree on the idea, the rules, the process and the tools.

**Not in this episode.** Any game code.

**The road ahead.** Each step answers one question before the next begins.

| Step | Question it answers | What gets made |
|---|---|---|
| 1. Concept | What are we making, and what are we not making? | One page |
| 2. Number test | Is "one more stunt or shoot now" a real risk? | A simulation without graphics |
| 3. Toys | Does each piece feel good alone? | Collider, steering, jump, stunt, shot, one at a time |
| 4. Core loop | Do people replay without being asked? | A park made of plain boxes, 3 hoops |
| 5. Game feel | Does every action feel alive? | Camera, sound, lean, landing |
| 6. Vertical slice | Will the final game look like this? | One corner of the park, fully finished |
| 7. Full game | Do people come back the next day? | Park, characters, leaderboards, launch |

Gate at step 4: at least 6 of 10 people replay on their own, or we do not go further.

**Our guess.** None was written down. Guessing first starts with Episode 2.

## What happened

![How the idea changed](../media/01-how-the-idea-changed.png)

1. The owner started from a Quidditch-style game, then opened it up: two sports combined, or an invented one.
2. Claude compared five ideas and pitched skateboarding + basketball with one ramp and one hoop.
3. The owner pushed back: it sounded like one trick and a share button. Players should stay and build a score.
4. The owner asked how to stop tricks feeling repetitive. Claude proposed an uncle under the hoop who remembers your
   last tricks and blocks them.
5. The text explanation did not land, so Claude made a clickable demo of the rule.
6. With the rule clear, the owner rejected it and set the direction: a skate park, stunt x basket, and skaters nobody
   expects on a board.
7. Claude proposed the core loop below. It still has to be proven by playing.
8. The owner asked for the real game-development process, and for everything to be documented.
9. We compared engines and physics libraries, and the owner chose three.js + Rapier.

| A new trick scores | A repeated trick gets caught |
|---|---|
| ![New trick](../media/01-uncle-new-trick-scores.png) | ![Repeated trick](../media/01-uncle-repeat-caught.png) |

![The core loop](../media/01-core-loop.png)

### What we took from Shopify's skate game

Source: [the thread by its maker](https://x.com/pushmatrix/status/2128134410180448618).

- **Take:** predict the landing and help the player reach it; add lean and crouch in code on top of a few base
  animations; a capsule as the skater's collision shape; stay under 20 MB; test on real phones all the time.
- **Leave:** automatic tricks, because choosing the trick is our game; any code or art, because no official source was
  found and the fan rewrite is GPL v3.
- **Scale check:** they reported about 3 months with 6 to 7 people. We must stay much smaller.

### What we measured for the tech stack

Web libraries: a minimal scene, bundled and minified with esbuild, then Brotli-compressed. Physics: the shipped
WebAssembly file, Brotli-compressed. Measured 30 Dec 2026.

| Library | Version | Download | Licence | Last release |
|---|---|---|---|---|
| three.js | 0.188.0 | 0.11 MB | MIT | 21 Dec 2026 |
| PlayCanvas (whole engine) | 2.25.0 | 0.42 MB | MIT | 17 Dec 2026 |
| Babylon.js (default import, not trimmed) | 9.40.0 | 1.22 MB | Apache 2.0 | 14 Dec 2026 |
| Rapier 3D | 0.21.0 | 0.85 MB | Apache 2.0 | 25 Sep 2026 |
| Jolt | 1.1.2 | 0.51 MB | MIT | 21 Nov 2026 |
| Havok | 1.3.14 | 0.50 MB | MIT | 29 Jul 2026 |
| cannon-es | 0.20.0 | 0.02 MB | MIT | 12 Aug 2022 |
| three-mesh-bvh (collision lookups only) | 0.10.1 | 0.01 MB | MIT | 9 Dec 2026 |

Reported by others, not measured by us: a default Unity 6 web build was
[10.7 MB, about 2 MB after trimming](https://gist.github.com/aras-p/740c2d4f9977ce92b7de72b1394dd365). A tiny Godot 4 web
export was [8.7 MB zipped, 2.7 MB after heavy trimming](https://popcar.bearblog.dev/how-to-minify-godots-build-size/).

So download size does not rule out Unity or Godot. The stronger reasons for three.js are how we work: everything is
text, and every test is a link that opens on a phone.

## Problems and fixes

| Problem | Fix |
|---|---|
| Two text explanations did not make the blocker rule clear. | One small demo did, and the idea could be rejected the same day. From now on, show a rule instead of describing it. |
| The first pitch sounded like a one-trick game. | The long scoring run is now the main mode. Sharing comes after it. |
| X could not be opened from the working environment. | The thread was read through search results and articles. Not every post was seen, and the video was not watched. |
| Rapier's [docs](https://rapier.rs/docs/user_guides/javascript/determinism/) and package notes disagree on whether results match on every machine. | Use `@dimforge/rapier3d-deterministic` (0.86 MB) and test it before relying on it for ghosts or score checks. |

## The decisions

Full entries with options and reasons are in [decisions.md](../decisions.md).

| No. | Decision | Status |
|---|---|---|
| 1 | Combine skateboarding and basketball | Decided |
| 2 | A run is long and builds a high score | Decided |
| 3 | An uncle who blocks repeated tricks | Rejected |
| 4 | Skaters who break the skater image | Decided |
| 5 | Core loop: bank stunts with a basket, then the hoop moves | Proposed |
| 6 | Document everything from day one | Decided |
| 7 | three.js + Rapier, not Unity or Godot | Decided |
| 8 | Document in episodes, with a Notion copy | Decided |

## What we learned

- A clickable demo settles an argument faster than an explanation.
- Rejecting an idea after a small demo is cheap. The uncle survived as a playable skater.
- A multiplication makes both halves matter: stunts without a basket, or a basket without stunts, score nothing.

**New words**

- **Core loop:** the few actions a player repeats for the whole game.
- **Physics engine:** the part that works out gravity, bumps and bounces. It draws nothing.
- **Collider:** the invisible shape the computer uses to check bumps, instead of the detailed character.
- **Capsule:** a pill-shaped collider. Its round end should slide up a ramp where a box corner would catch. We will test this.
- **Grey box:** a playable level made of plain boxes, to test fun before art.
- **Vertical slice:** one small part of the game finished to final quality.

![What a capsule collider is](../media/01-capsule-collider.png)

## Keep for later

- Playable demo: [prototypes/00-uncle-rule](../../prototypes/00-uncle-rule/index.html)
- Still open: how a run ends, the controls, the game's name.

## Next episode

The one-page concept, then the number test.
