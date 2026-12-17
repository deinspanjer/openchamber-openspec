# Tasks

## 1. Confirm the host signal

- [x] 1.1 Confirm from the SDK and host source that `onSessionLifecycle` reports only the frame's
      current session, and that session snapshot records carry `parentId` and `activity`.

## 2. Refresh Work Status

- [x] 2.1 Add `finishedDescendantTurn` in `src/panel/subagent-turns.ts` and test it on plain
      records: each active state to idle, nested descendants, cycles, siblings, unknown states,
      missing records, no baseline and the shown session itself.
- [x] 2.2 Compare consecutive `onSessions` snapshots in `status-controller.ts`, queue one read on a
      qualifying transition and reset the baseline on context replacement.
- [x] 2.3 In `test/panel.test.mjs`, check with the fake SDK host that a nested subagent's finished
      turn triggers exactly one listing read with updated counts, and an unrelated session's does
      not. Confirm the test fails without the trigger and with a trigger that ignores the parent
      chain.

## 3. Verify the change

- [x] 3.1 Run `openspec validate refresh-on-subagent-turns --strict` and `npm run check`.
