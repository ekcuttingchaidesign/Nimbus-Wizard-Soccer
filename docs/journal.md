# Journal

What we did, in order. Newest at the bottom.

## Plan of steps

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

## 29 Dec 2026: from Quidditch to a skate park

**Question.** What is the next game after Hitman Cricket, and what makes it fun?

**What happened.**

1. Started from a Quidditch-style game. The owner then opened it up: two sports combined, or an invented one.
2. Claude compared five ideas and pitched skateboarding + basketball with one ramp and one hoop.
3. The owner pushed back: it sounded like one trick and a share button. Players should stay and build score.
4. The owner asked how to stop tricks feeling repetitive. Claude proposed a blocker who remembers tricks.
5. The owner did not follow the text explanation, so Claude made a clickable demo to show the rule.
6. With the rule clear, the owner rejected it and restated the vision: a skate park, stunt x basket.

**Problem and fix.** Three rounds of text did not make the blocker rule clear; one small demo did, and it let us
reject the idea the same day. From here on, show a rule instead of describing it.

**Proof.** `prototypes/00-uncle-rule/index.html`, `docs/media/00-uncle-rule.png`

**Decisions.** 1 to 5 in `decisions.md`.

## 29 Dec 2026: learning from Shopify's skate game

**Question.** What can we use from the [Shopify skate game thread](https://x.com/pushmatrix/status/2128134410180448618)?

**Problem and fix.** X was not reachable from the working environment, so the thread was read through search results
and articles about it. Not every post was seen, and the video was not watched.

**Take.** Predict the landing and help the player reach it; add lean and crouch in code on top of a few base
animations; a capsule as the character's collision shape; stay under 20 MB; test on real phones all the time.

**Leave.** Automatic tricks (choosing the trick is our game) and any code or art. No official source was found, and
the fan rewrite is GPL v3.

**Scale check.** They reported about 3 months with 6 to 7 people. We need to stay much smaller.

## 30 Dec 2026: choosing the tech stack

**Question.** Which engine and physics library should we use? Are Unity or Godot better?

**Guess.** None was written down before measuring. The guess-first rule starts with the next step.

**What we measured.** Web libraries: a minimal scene bundled and minified with esbuild, then Brotli-compressed.
Physics: the shipped WebAssembly file, Brotli-compressed.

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

**What others reported (not measured by us).** A default Unity 6 web build was
[10.7 MB, or about 2 MB after trimming](https://gist.github.com/aras-p/740c2d4f9977ce92b7de72b1394dd365). A tiny Godot 4
web export was [8.7 MB zipped, 2.7 MB after heavy trimming](https://popcar.bearblog.dev/how-to-minify-godots-build-size/).

**Result.** Download size does not rule out Unity or Godot: both are heavy by default but can be trimmed. The stronger
reasons for three.js are how we work: everything is text, and every test is a link that opens on a phone.

**Found on the way.** Rapier can give the same result on every machine, which would let us replay a run from the
player's inputs (ghosts, checking scores). Its [docs](https://rapier.rs/docs/user_guides/javascript/determinism/) and
package notes disagree on whether the normal package guarantees this, so use `@dimforge/rapier3d-deterministic`, which
is the same size (0.86 MB), and test it before relying on it.

**Decision.** 7 in `decisions.md`, waiting for the owner.
