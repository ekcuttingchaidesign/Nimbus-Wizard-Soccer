# Episode 4: The steering toy

- **Dates:** 30 Dec 2026
- **Status:** done
- **Question:** does it feel good just to roll around, with no score and no stunts?
- **Answer:** good enough to build on. The owner liked Smooth best.

## The plan

**Why.** In a 3-minute run most of the time goes into rolling from one place to the next. If that is boring, stunts will
not save the game.

**In.** A grey park with banks around the edge, a few ramps and low humps. The skater rolls alone; one thumb steers. The
grey figure bends its knees and leans. Three ready-made feels (tight, smooth, heavy) and sliders to change them.

**Out.** Jump button, stunts, ball and hoop, score, sound, art.

**How we will test it.** First 100 runs without a screen, to find places where the skater gets stuck. Then the owner plays
on a phone, picks a feel and sends back the numbers.

**Our guess** (Claude, written before any code). The owner picks smooth. Heavy looks most like real skating but feels late
under a thumb. The banks at the edge turn out to be more fun than the ramps in the middle.

## What happened

1. The movement was written first, without any drawing, so it could be tried 900 times in 15 seconds: 100 rides of 30
   seconds for each feel, with a restless thumb, with no thumb, and with the thumb held hard left.
2. The first count found a skater stuck on the banks in 7 of 900 rides. After the fix: 0 stuck, 0 outside the park.
3. The figure got a moving body. Nothing is a recorded animation. Code places hips, chest and hands on springs, and IK
   works out the knees and elbows.
4. The page counts how long each feel is really steered, because what people do says more than what they say.

5. The owner suggested Rive for rigging and motion. We checked it on the side and wrote a small moving multiplier with it.
   Our first answer about its 3D was partly wrong; running its samples corrected it (decision 16).

![A basket multiplier made with Rive, written as text](../media/04-rive-multiplier.png)

How the three feels answer a thumb that goes from the middle to full right:

| Feel | Path starts to bend after | Quarter turn takes |
| --- | --- | --- |
| Tight | 0.13 s | 0.67 s |
| Smooth | 0.25 s | 0.97 s |
| Heavy | 0.50 s | 1.53 s |

![The same thumb movement, three different paths](../media/04-three-paths.png)

![Leaning into a turn, and turning round on a bank](../media/04-rolling.png)

**Play it:** run any small web server inside `prototypes/02-steering`. The numbers come from `node check.mjs`.

## Problems and fixes

| Problem | Fix |
| --- | --- |
| The skater hung on a bank for seconds. The rule "sideways speed becomes forward speed" also worked while rolling backwards, and pushed against gravity. | The rule only works when rolling forward. Out of speed on a bank, or rolling backwards, the skater swings the board round (a kickturn). |
| Looking for the ground straight below sometimes found nothing, exactly on the line between two ground squares. | Look again 1 mm further. |
| Riding onto a ramp at an angle made the figure jump 15 cm sideways. | Draw the board straight below the capsule, not at the point where the capsule touches. |
| The first park was so small that the edge came every few seconds. | From 44 x 30 m to 54 x 40 m. |

## The decisions

| No. | Decision | Status |
| --- | --- | --- |
| 16 | Rive for the flat 2D layer, not for the 3D skater | Proposed |
| 17 | Smooth steering is the starting point | Decided |
| 18 | The 20 mechanics are a menu, not a checklist | Proposed |

## What we learned

- The guess that the owner picks Smooth was right. It is weak proof: one person, and our closing question offered Smooth
  as its first answer. The other parts of the guess, such as banks being more fun than ramps, were not answered.
- The owner sent no changed numbers, so Smooth keeps its own values.
- Next time, ask which feel was best without naming one.

New words:

- **IK (inverse kinematics):** you say where the foot is, and the computer works out how the knee must bend.
- **Kickturn:** a skater stops on a slope, swings the board round and rolls back down.
- **Feel:** how a game answers your hand. Here it is mostly delay, sharpness and sliding.

## Keep for later

- Not checked: how smoothly it runs on a real phone.
- A skater who keeps rolling without ever pushing looks like an electric board. A push animation belongs in game feel.
- The banks already throw the skater into the air a little. The jump toy should use that.

## Next episode

The jump toy: does it feel good to leave the ground and land?
