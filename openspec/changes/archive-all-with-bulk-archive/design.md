# Design

## Decisions

### Reuse the board-load skills read

The service already discovers known skill names by resolving real `SKILL.md` files, and the panel
reads that list with each board load. Since 1.5.0 `openspec-bulk-archive-change` is already one of
the discovered workflow skills, so no second detection path, route or contract shape is added.
`Archive all` reads the list held by the controller at launch time.

### Fall back to the sequential prompt when unknown

Archive all uses only the result of the latest skills read that has succeeded. While a read is
pending, including one started by Refresh, or after it failed, the controller holds no list for
Archive all. Other users, such as the Project view, keep showing the previous result until the read
settles. The prompt choice treats that as "not installed" and submits the sequential
`openspec-archive-change` prompt, which works with the core profile. This never asks an agent to
invoke a skill the board has not seen.

### One choice function

`archiveAllPrompt(installedSkills)` is the only place that decides which archive path to use. A
later direct-CLI archive path can replace the sequential fallback at this point without touching the
confirmation or launch flow.

### Bulk skill is optional

`openspec-bulk-archive-change` is not a core-profile skill, so its absence is not reported in the
Project view's missing-skills guidance. Its presence alone counts towards the `Skills` location,
like any other discovered OpenSpec skill.

## Prompt content

The bulk prompt keeps the qualification rules of the sequential prompt: fresh listing and status,
every applicable artefact done or skipped, a positive task total with all tasks complete, no
incomplete-work override and no verification inferred from counts. It asks the agent to offer only
qualifying changes at the skill's selection step and to preserve the skill's spec-sync assessment,
user choices and blockers.
