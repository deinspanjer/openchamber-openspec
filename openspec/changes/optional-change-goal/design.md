# Design

## Context

Creation passes through four layers: `create-dialog.ts` validates and builds the attempt,
`client.create` posts `/create`, `http.ts` reads the body, and `createChange` in
`src/service/openspec.ts` runs `openspec new change <name> --goal <goal>`. rc.2 rejected a blank goal
in the dialogue and again in the service (`BAD_GOAL`).

The user's fork removed the goal from creation entirely (`demote-change-goal`). This change keeps
the field and makes it optional, because the board still edits, generates and shows goals.

## Decisions

### Omit `--goal` instead of passing an empty one

The service decides whether a goal is recorded. A missing, empty or whitespace-only goal runs
`openspec new change <name>`; otherwise it passes the trimmed goal as before. Passing `--goal ""`
would leave the result to the CLI and could record an empty string.

The panel also omits `goal` from the request when blank. `http.ts` treats an absent or empty `goal`
as no goal and still rejects a non-string value.

### Clearing removes the key; blank reads as missing

`writeMetadata` deletes `goal` from the YAML document when the trimmed value is empty, preserving
other keys and comments. `metadataFor` returns `null` for a blank recorded goal, so a file edited by
hand or by an older version reads the same as one with no goal. Every panel consumer already treats
`null` as missing.

### Keep the `Goal` label

The field keeps its `Goal` label and says `Optional:` in its placeholder. Renaming the label would
change the accessible name that existing tests and the integration flow use, for no behavioural
gain.

## Risks / Trade-offs

- [Panel and service skew after an update without a service restart] → A name-only create gets a
  pre-write `400 Missing goal.` and the dialogue keeps the draft. Restarting the service fixes it.
