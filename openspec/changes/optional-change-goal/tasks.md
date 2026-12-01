# Tasks

## 1. Creation without a goal

- [x] 1.1 Drop the required-goal check from `create-dialog.ts`; treat a blank goal as none and mark
      the field optional in its placeholder.
- [x] 1.2 Make `client.create`'s goal optional and omit it from the request when blank.
- [x] 1.3 Accept an absent or empty `goal` in `/create`; in `createChange`, run
      `openspec new change <name>` without `--goal` when the trimmed goal is empty.

## 2. No empty goal in metadata

- [x] 2.1 Remove the `goal` key when a cleared goal is saved.
- [x] 2.2 Read a blank recorded goal as no goal.

## 3. Verification

- [x] 3.1 `test/service.test.mjs`: real-CLI creation with an absent, empty and whitespace goal
      records no `goal` key and lists `goal: null`; clearing a goal removes the key.
- [x] 3.2 `test/panel.test.mjs`: a name-only creation submits and sends no `goal`.
- [x] 3.3 `npm run check` and `openspec validate optional-change-goal --strict` pass.
