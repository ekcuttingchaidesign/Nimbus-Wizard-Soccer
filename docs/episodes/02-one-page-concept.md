# Episode 2: The one-page concept

- **Dates:** 30 Dec 2026
- **Status:** done
- **Question:** what are we making, and what are we not making?
- **Answer:** one park, two skaters and a 3-minute run where baskets multiply stunts. No live multiplayer at first. It is
  all on [the concept page](../concept.md).

## The plan

**Why.** New ideas keep coming, and most games grow until they cannot be finished. One page lets us say no.

**In.** The rules of a run, what the first version has, and what it leaves out.
**Out.** Art style, name and code.

**How we will test it.** The owner reads it and changes whatever feels wrong.

**Our guess** (Claude, before the owner read it). The list of things left out will cause the most discussion, most of
all leaving out live multiplayer, because a multiplayer mode was part of the first request.

## What happened

1. The owner chose how a run ends: 3 minutes or 3 lives, for now. Claude had argued for a clock that baskets extend.
2. The owner asked whether the capsule collider comes first. It is now the first thing we build. The number test moves
   to just before the core loop, because it only checks the scoring and nothing in the capsule toy depends on it.
3. Claude wrote [the concept page](../concept.md).
4. The owner read it and agreed to it without changes.

![One run](../media/02-one-run.png)

**The order from here:** concept, toys (capsule first), number test, core loop, game feel, vertical slice, full game.

## Problems and fixes

| Problem | Fix |
|---|---|
| The diagrams and the first demo look finished, so it was unclear whether the art style was chosen. | The concept page says it is not. The toys will be plain grey boxes. |

## The decisions

| No. | Decision | Status |
|---|---|---|
| 9 | A run ends after 3 minutes or 3 falls | Decided for now |
| 10 | Build the capsule toy before the number test | Decided |
| 11 | The concept page is what we build first | Decided |

## What we learned

- The guess was wrong. Leaving out live multiplayer caused no discussion; it was pointed out and accepted.
- Agreeing on paper is easy. The page still has to survive being played.

**New words**

- **Design pillars:** the two or three things every idea in the game must respect.
- **Scope:** how much we agree to make. Keeping it small is what gets a game finished.

## Keep for later

- Watch in the core loop: do new players use up 3 lives in the first half minute?

## Next episode

The capsule toy: a box, a ball and a capsule on the same ramp.
