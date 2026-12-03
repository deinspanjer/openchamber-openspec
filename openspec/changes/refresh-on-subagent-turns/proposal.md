# Proposal

## Why

When a subagent checks off OpenSpec tasks, the parent chat's Work Status counts stay stale until the
parent finishes its own turn or the user chooses **Refresh**. The counts should update after each
subagent turn, even while the parent is still working.

## What Changes

- Re-read the shown session's tracked changes when a direct or nested subagent of the shown session
  finishes a turn. Keep the existing re-read when the shown session finishes its own turn.
- Read only the shown session's planning context. Edits in an isolated subagent worktree appear only
  after they reach the shown session's checkout.
- Keep refresh event-driven: no polling, timers, TTL, file watching or visibility revalidation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Refresh Work Status when a descendant session finishes a turn.

## Impact

Affects the session snapshot handling in `src/panel/status-controller.ts` and adds the pure
`src/panel/subagent-turns.ts`. No manifest permission, SDK API, service route or OpenSpec CLI change
is required.
