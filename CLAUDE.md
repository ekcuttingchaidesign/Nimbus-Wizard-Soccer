# Skate + basketball game

A browser game set in a skate park. Stunts build up points, baskets multiply them into the score.
Working title only; the repository name is left over from the first idea.

## Documentation is part of the work

Nothing counts as done until it is written down. The owner may turn these notes into a case study
later, so record what happened, not a polished story. Do not write the case study itself until asked.

The notes are written as **episodes**. One episode is one question, milestone or feature, before or after
launch, in the format of `docs/episodes/_format.md`.

For every episode:

1. **Before building**, create `docs/episodes/NN-short-name.md` and fill in the plan, including our guess at
   the answer. A guess written afterwards is worthless.
2. **While working**, add what was tried, what went wrong and how it was solved. Keep failures in.
3. **When a choice is made**, add it to `docs/decisions.md`: the options, the pick, the reason, who had the
   idea, who decided, and what would make us reopen it. Never rewrite an old decision; add a new one that
   replaces it.
4. **Keep proof**: screenshots or short clips in `docs/media/`, named `NN-what-it-shows`, where NN is the episode.
5. **Keep every prototype playable** in its own `prototypes/NN-name/` folder. Never overwrite one with the next.
6. **At the end**, fill in the answer and what we learned, then update the owner's Notion project,
   "Skate + Basketball Game HQ": the episode page with its pictures, and its rows in the Decisions table.
   Read the Notion page first and keep anything the owner added. Without a Notion connection, say so and leave
   it for later.

Keep each part short enough to write in a few minutes. Notes must not outgrow the game.

## Working rules

- Agree what a step is and why before building it. Take tiny steps, one question each.
- Fun is the gate. Only people playing can judge it, not a test script.
- Toys in `prototypes/` are plain pages without a build step. Publish each as a private Claude artifact so the owner can play
  it on a phone, and republish the same artifact after a change. Its link goes in Notion, not here.
- Measure physics over many runs from slightly different starts. One run can be luck.
- Explain each game-design or engine term in plain words the first time it appears.
- This repository is public. Keep private numbers, account details and personal information out of it.
