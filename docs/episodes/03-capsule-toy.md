# Episode 3: The capsule toy

- **Dates:** 30 Dec 2026 to now
- **Status:** in progress (measured; waiting for the owner to play)
- **Question:** which invisible shape should stand in for the skater: a box, a ball or a capsule?
- **Answer so far:** the capsule. It got through in 300 of 300 runs.

## The plan

**Why.** The computer does not check the detailed skater for bumps. It checks a simple shape around them, and that shape
decides whether riding feels smooth or sticky. Everything we build later stands on it.

**In.** Three lanes with the same bump, the same ramp and the same narrow gate. A box, a ball and a capsule, each just
big enough to cover the whole skater, get the same push. Plain grey, no art.

**Out.** Steering, jumping, stunts, the ball and hoop.

**How we will test it.** First without a screen, so the result is measured. Then the owner plays with it on a phone.

**Our guess** (Claude, written before any code). The box catches at the corner of the ramp, the ball rolls away, and the
capsule goes up smoothly as long as it is kept upright.

**A doubt, also before any code.** On a clean ramp the box may be fine too. It might only catch on a small upright edge,
such as a raised paving stone. The ball may be too wide for the gate, because it has to be as wide as the skater is tall.

## What happened

![Three shapes after the same push](../media/03-three-shapes.png)

1. The test was built without a screen first ([physics.js](../../prototypes/01-capsule/physics.js)).
2. The first run said the box climbs a clean ramp as well as the capsule. That looked like a clear "no" to our guess.
3. Moving the ramp a little closer gave the opposite result: the box stopped dead at the foot of the same ramp. One run
   was not enough to trust.
4. So every shape ran 100 times, each time from a slightly different starting point.

Runs that made it to the end, out of 100, kept upright:

| Shape | No bump | 3 cm bump | 10 cm bump | Where it stops |
|---|---|---|---|---|
| Box | 68 | 24 | 0 | at the foot of the ramp, or at the bump |
| Ball | 0 | 0 | 0 | at the gate, every time |
| Capsule | 100 | 100 | 100 | nowhere |

When nothing keeps them upright, the box and the capsule fall over before the ramp. The ball rolls on to the gate.

**Why the box stops.** It meets the bump with a flat front, so the hit pushes straight back.

![The box is pushed straight back](../media/03-box-stuck.png)

**Why the capsule goes over.** It meets the bump with its round end, so the hit pushes mostly up: 62 degrees up for a 3 cm
bump, 47 degrees for 10 cm.

![The capsule is pushed up and over](../media/03-capsule-over.png)

**Why the box is luck.** The computer checks for bumps 60 times a second. At 4 m/s the skater moves about 7 cm between two
checks, so the box sometimes lands a little inside the 3 cm bump and gets lifted over. With 120 checks a second it stopped
there 100 times out of 100. On the ramp it stayed a matter of luck however often we checked.

5. The page was then built around the same test, with a close view, slow motion and a button that repeats the 100 runs.

6. After playing, the owner asked two things: why test three shapes when the capsule was already the likely answer, and
   whether the grey figure is how the skater will look. It is not; it is a stand-in made of simple shapes. The owner set
   the goal: the same level as Shopify's skate game.

**Play it:** run any small web server in `prototypes/01-capsule`. The owner's private link is in Notion.
**Check it:** `node check.mjs` in the same folder prints all the numbers above.

## Problems and fixes

| Problem | Fix |
|---|---|
| A single run gave the wrong answer. | Run it 100 times from different starts, and count. |
| The preview service we picked first (raw.githack.com) refused our check. | Publish the toy as a private artifact instead. |
| On a phone the course was tiny, and in the close view the other shapes were in the way. | The camera looks along the course on tall screens, and the close view hides the other lanes. |

## The decisions

| No. | Decision | Status |
|---|---|---|
| 12 | Toys open from a plain link (raw.githack.com) | Replaced by 13 |
| 13 | Toys open as private Claude artifacts | Decided |
| 14 | The skater's stand-in is a capsule that is held upright | Proposed |
| 15 | Shopify's skate game is the quality bar | Decided |

## What we learned

- The guess was partly right. The box does catch at the ramp, but only about one time in three. The small bump is worse.
- "The ball rolls away" was wrong. A ball as tall as the skater is also as wide as the skater is tall, so it does not fit
  through a gap a skater would.
- We could have started with the capsule. It is a common choice, and Shopify used it too. The test was for learning, and
  it left us with a size, the "held upright" rule and a way to count 100 runs. From here on, take the known answer when
  there is one, and test only what nobody can tell us: does it feel good, is it fun?
- A shape that works most of the time is worse than one that never works: a player would blame the game.

**New words**

- **Fixed step:** the game world moves in small equal jumps, here 60 a second, whatever the phone's speed.
- **Contact normal:** the direction in which a surface pushes back when something hits it. It is the orange arrow.

## Keep for later

- How Shopify made its skaters, from search summaries of [their write-up](https://shopify.engineering/bfcm-skate-game),
  which could not be opened from here: one artist modelled and animated all characters by hand. Code then adds leaning and
  crouching and adjusts the limbs. Head, top, bottom and shoes are joined into one model while the game runs. A simple
  cartoon shader and a slightly wobbly outline give the hand-drawn look.

- The push is steady even in the air. Real pushing should only work on the ground.
- The shapes only drag on the ground when they are loose. That amount is chosen, not measured.
- Test again when jumping starts: what happens when the capsule lands on an edge?

## Next episode

Steering: does it feel good just to roll around?
