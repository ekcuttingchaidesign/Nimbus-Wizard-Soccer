# Decisions

Newest at the bottom. "Owner" is the designer who runs the project; "Claude" is the AI working with them.
Status is one of: decided, proposed, rejected, replaced.

## 1. Combine skateboarding and basketball

- **Date / status:** 29 Dec 2026, decided
- **Options:** Quidditch-style game; skateboarding + basketball; pitthu; carrom + kushti; one player as a whole team
- **Pick:** skateboarding + basketball
- **Why:** two actions people understand at a glance, and doing both at once is the fun. Quidditch was dropped as the fixed idea by the owner; it also carries trademark risk.
- **Idea:** Owner. **Decided by:** Owner.

## 2. A run is long and builds a high score

- **Date / status:** 29 Dec 2026, decided
- **Options:** do one trick and share it; stay in a run and keep building score
- **Pick:** stay and build, then share the score and climb leaderboards
- **Why:** the owner read the first pitch as "one trick, then share" and said players must want to stay.
- **Idea:** Owner. **Decided by:** Owner.

## 3. No blocker under the hoop

- **Date / status:** 29 Dec 2026, rejected
- **Idea:** an uncle under the hoop remembers your last tricks and blocks repeats, so players must vary them.
- **Tested with:** a clickable demo, `prototypes/00-uncle-rule/`
- **Why rejected:** it is a different game from the owner's vision, which is a skate park where stunt x basket makes the score.
- **What survived:** the uncle himself, as a playable skater (decision 4).
- **Idea:** Claude. **Decided by:** Owner.

## 4. Skaters who break the skater image

- **Date / status:** 29 Dec 2026, decided in principle
- **Pick:** start as a cool skater in a hoodie, unlock people nobody expects on a board: an uncle in a lungi, an auto driver, a house help.
- **Why:** the contrast is the joke, and it makes the game recognisable in one screenshot.
- **Open points raised by Claude, not yet decided:** unlock the uncle in the first minute; equal power for all so leaderboards stay fair; the humour comes from how well they skate, never from their job.
- **Idea:** Owner. **Decided by:** Owner.

## 5. Core loop: bank stunts with a basket, then the hoop moves

- **Date / status:** 29 Dec 2026, proposed; accepted on 30 Dec 2026 as the version to test (decision 11)
- **Pick:** stunts add pending points. A basket multiplies them (x1, x2, x3 for baskets in a row without falling) and turns them into score. A miss loses the pending points; a fall also resets the multiplier. After a basket that hoop closes and another one lights up elsewhere. A repeated stunt is worth half.
- **Why:** with multiplication, stunts alone or baskets alone score nothing, so players need both. A moving target changes the route, and the route changes the stunts.
- **Controls to try first:** one thumb. The skater keeps rolling; steer on the ground, swipe for a stunt in the air, tap to shoot.
- **Still open:** how a run ends (a clock that baskets extend is the current favourite).
- **Idea:** stunt x basket from Owner, loop details from Claude. **Decided by:** open.

## 6. Document everything from day one

- **Date / status:** 30 Dec 2026, decided
- **Pick:** record process, problems, fixes and decisions for every step. The case study is not written now.
- **Why:** the project may become a portfolio case study, and reasons are forgotten quickly.
- **Idea:** Owner. **Decided by:** Owner.

## 7. Tech stack

- **Date / status:** 30 Dec 2026, decided
- **Pick:** TypeScript, Vite and three.js for the game, Rapier for collisions and the loose ball, our own code for skating feel and shot aim, Blender to glTF for models and animation, Vercel plus Upstash Redis for leaderboards later.
- **Alternatives for the engine:** Unity, Godot, PlayCanvas, Babylon.js
- **Alternatives for physics:** Jolt, Havok, cannon-es, or no engine (three-mesh-bvh plus our own code)
- **Why this pick:** opens from a link on a phone, every change can be tested from a link, the whole game is text files that Claude can read, change and test, and it builds on what the owner already ships. Download size alone does not rule out Unity; see the measurements in Episode 1.
- **Reopen the engine choice if:** the game becomes a native app-store or console game first.
- **Reopen the physics choice if:** the collider test (step 3) shows Rapier fighting the skating code, or phones cannot hold a steady frame rate.
- **Idea:** Claude. **Decided by:** Owner.

## 8. Document in episodes, with a Notion copy

- **Date / status:** 30 Dec 2026, decided
- **Options:** one running journal; episodes in the repository only; episodes in Notion only; both
- **Pick:** every milestone or feature is an episode with the same format, before and after launch. The text is written in the repository next to the code, and Notion gets the same episode with its pictures.
- **Why:** a feature added a year from now should be as easy to look up as the first idea. The repository copy is there for every working session; the Notion copy is easier for the owner to read and organise.
- **Watch out for:** the two copies drifting apart. Notion is updated at the end of an episode, not after every edit.
- **Idea:** Owner (episodes and Notion), Claude (keeping both). **Decided by:** Owner asked for it on 30 Dec 2026.

## 9. A run ends after 3 minutes or 3 falls

- **Date / status:** 30 Dec 2026, decided for now
- **Options:** a clock that starts at 45 seconds and grows with each basket; three lives; a fixed time and three lives together
- **Pick:** 3 minutes or 3 lives, whichever runs out first. A fall costs a life; a missed shot does not (Claude's reading, open to correction).
- **Why:** simple to explain, and everyone on the leaderboard had the same amount of time.
- **Watch out for:** lives can make people play safe, and new players may be out very early.
- **Reopen if:** testers avoid risky stunts to protect a life, or many first runs end within half a minute.
- **Idea:** Owner. **Decided by:** Owner.

## 10. Build the capsule toy before the number test

- **Date / status:** 30 Dec 2026, decided
- **Options:** number test first, as planned in Episode 1; capsule first
- **Pick:** capsule first. The number test moves to just before the core loop.
- **Why:** the owner expected to start there, and the scoring test does not affect how the skater moves.
- **Idea:** Owner. **Decided by:** Owner.

## 11. The concept page is what we build first

- **Date / status:** 30 Dec 2026, decided
- **Pick:** [the concept page](concept.md) as written: 1 park, 3 hoops, 6 stunts, 2 skaters, the core loop from
  decision 5, and no live multiplayer in the first version.
- **Why:** small enough to finish, and the scoring game has to be fun alone before friends are added.
- **Reopen if:** playing shows that a rule does not work, or testers ask to play together before anything else.
- **Idea:** Claude wrote the page around the owner's idea. **Decided by:** Owner.

## 12. Toys open from a plain link; Vercel comes later

- **Date / status:** 30 Dec 2026, replaced by decision 13 the same day
- **Options:** Vercel previews now; GitHub Pages; plain pages served straight from the public repository
- **Pick:** each toy is a plain page with no build step, opened through raw.githack.com, a free service that shows files
  from a public repository as web pages. TypeScript, Vite and Vercel start with the core loop.
- **Why:** nothing to set up, and the link is always the exact code in the repository.
- **Reopen if:** the links are slow or down, or people outside the project start testing.
- **Idea:** the owner asked whether Vercel is needed yet; Claude picked the way. **Decided by:** Claude, open to correction.

## 13. Toys open as private Claude artifacts

- **Date / status:** 30 Dec 2026, decided. Replaces decision 12.
- **Options:** raw.githack.com; Vercel previews; GitHub Pages; Claude artifacts
- **Pick:** each toy is published as an artifact, a web page on claude.ai that only the owner can open until they share it.
  The files are the same plain pages kept in `prototypes/`. TypeScript, Vite and Vercel still start with the core loop.
- **Why:** raw.githack.com refused our check with a 403, and we do not hand over a link we could not open. An artifact
  needs no setup, opens on the owner's phone, and could be checked first.
- **Reopen if:** a toy needs a server, or testers outside the project cannot open the link.
- **Idea:** Claude. **Decided by:** Claude, open to correction.

## 14. The skater's stand-in is a capsule that is held upright

- **Date / status:** 30 Dec 2026, decided
- **Options:** box; ball; capsule
- **Pick:** a capsule, 1.8 m tall and 0.7 m wide, that cannot tip over on its own. Leaning and falling are added later as
  something we choose, not something that happens by accident.
- **Why:** it was the only shape that got through every time: 300 of 300 runs. The box depended on luck and the ball was
  too wide for the gate. See [Episode 3](episodes/03-capsule-toy.md).
- **Reopen if:** the steering or jump toy feels wrong because of the shape, for example when landing on an edge.
- **Idea:** the owner brought up the capsule after reading about it. **Decided by:** Owner.

## 15. Shopify's skate game is the quality bar

- **Date / status:** 30 Dec 2026, decided
- **Pick:** the finished game should look and feel as good as Shopify's skate game. The size stays as on the concept page:
  1 park and 2 skaters.
- **Why:** the owner wants this to be a clear step up from Hitman Cricket.
- **Watch out for:** Shopify had about 3 months and 6 to 7 people, one of them a 3D artist who made every character and
  animation. We have no 3D artist yet. Who makes our skaters is open, and it is the biggest risk to this goal.
- **When it is tested:** in the vertical slice, on one skater and one corner of the park.
- **Idea:** Owner. **Decided by:** Owner.

## 16. Rive for the flat 2D layer, not for the 3D skater

- **Date / status:** 30 Dec 2026, proposed
- **Options:** Rive for everything that moves; Rive for the 2D layer only; no Rive
- **Pick:** Rive draws what is flat: score pops, the multiplier, the waiting points, menus, skater cards, the share card.
  The 3D skater gets a 3D skeleton made in Blender and is drawn by three.js.
- **Why:** Rive's bones bend flat artwork. Rive can now show 3D, through a new part called GPU Canvas, but on the web it is
  marked experimental, someone has to write the model loader, and we found nothing about 3D skeletons.
- **Correction, same day, after installing the Rive CLI (1.16.0):** 3D skeletons do work in Rive. Its own sample bends a 3D
  model with a skeleton. But that sample needs about 1,300 lines of script for loading and moving the model, and draws only
  the outlines. three.js has all of that built in. The pick stays the same, for this reason.
- **What it costs:** about 1.1 MB more to download with scripting (`@rive-app/webgl2` 2.61.0), or 0.4 MB with the lite
  version, which showed no sign of scripting inside. Files exported on the free plan show a Rive splash screen.
- **Scripting:** small programs in the Luau language inside the Rive file, for example to draw a new shape or react to the
  score. **Rive CLI:** builds and previews Rive files from text on a computer, so Claude can write them and the owner can
  open the same file in the Rive editor. Tried: a jumping x2, x3 multiplier written as one text file of about 60 lines
  (`prototypes/rive-multiplier/`, picture in `docs/media/04-rive-multiplier.png`). Not tried: showing it on top of our 3D page,
  which needs a file exported with a Rive account.
- **Still open, and more original:** a flat skater rigged in Rive, standing like a paper cut-out in the 3D park. It would
  need no 3D artist, but it has to survive a camera that turns and stunts that flip.
- **Reopen if:** Rive ships its own 3D model import, or the paper cut-out test works.
- **Idea:** Owner (Rive), Claude (where to use it, and the paper cut-out). **Decided by:** open.

## 17. Smooth steering is the starting point

- **Date / status:** 30 Dec 2026, decided
- **Options:** Tight, Smooth, Heavy ([Episode 4](episodes/04-steering-toy.md))
- **Pick:** Smooth, with the values it had in the toy. The path starts to bend after 0.25 s and a quarter turn takes 0.97 s.
- **Why:** the owner played and liked it best.
- **Reopen if:** other players find it late or slippery, or landing a jump feels wrong with it.
- **Idea:** Claude (the three feels). **Decided by:** Owner.

## 18. The 20 mechanics are a menu, not a checklist

- **Date / status:** 30 Dec 2026, proposed
- **Where it comes from:** the owner shared a post by @gognaa with 20 mechanics that make games fun and asked if we follow
  them. We could not open the post. The 20 names came from a web search; how each one fits our game is our own reading.
- **Options:** put in all 20; use none; pick the ones that serve "one more stunt, or shoot now?"
- **Pick:** the third. This checks our rules on paper. No toy has points yet, so none of it has been played.

| Where we stand | Mechanics |
| --- | --- |
| Already in our rules (5) | Risk and Reward, Press Your Luck, The Combo Meter, Tension and Release, Synergy (stunts x baskets) |
| Missing, and the first version needs them (5) | Perfect Timing, Telegraphed Danger, Instant Retry, So Close, The Comeback |
| Later (6) | Race Your Ghost, The Hidden Shortcut, The Power Spike, The Surprise Reward, One Resource Two Uses, Systems That Collide |
| Not for this game (4) | Pick One of Three, Hard Counters, The Closing Space, Tools That Open the World |

- **First use, in the jump toy:** a clean landing gives speed (Perfect Timing), a mark on the ground shows where you will
  land (Telegraphed Danger), and a fall puts you back on the board in under a second (Instant Retry).
- **Limits:** "So Close" only shows what really happened, never a faked near miss. "The Surprise Reward" never touches the
  score, or the leaderboard is luck.
- **Weakest spot it showed:** a fall late in a run takes the points and the multiplier, and then there is no reason to go on.
  To solve in the number test.
- **Reopen if:** a playtest shows people stop for a reason one of the skipped mechanics would fix.
- **Idea:** Owner (the list), Claude (the sorting). **Decided by:** open.
