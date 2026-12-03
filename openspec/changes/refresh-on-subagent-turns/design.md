# Design

## Context

The OpenChamber host sends `onSessionLifecycle` events only for the frame's current session
(`PluginPane` posts `{ sessionId: currentSessionId, phase }`), so relaxing the controller's session
ID check would not expose subagent turns. The controller already subscribes to project session
snapshots through `host.onSessions`; each record carries `parentId` and `activity`.

## Decisions

- Keep `onSessionLifecycle` for the shown session. Compare consecutive `onSessions` snapshots for
  subagents. Follow `parentId` to identify direct and nested descendants of the shown session,
  stopping on a cycle. Exclude the shown session itself and unrelated sessions.
- Treat a known active state (`running`, `retrying`, `waiting-permission`, `waiting-question`)
  followed by `idle` as a finished turn, whether it succeeded or failed. `unknown`, initial idle
  records and records missing from the next snapshot do not establish a finished turn.
- Request at most one read per qualifying snapshot through the existing `queueRead`, which coalesces
  with a tracked-set read from the same snapshot and with an in-flight read.
- Keep the comparison baseline separate from the snapshot that `read()` may fetch with
  `listSessions`, so only subscription updates are compared. Reset it on context replacement so an
  old session's snapshot cannot trigger a read in the new context.
- The decision is a pure function on plain records, tested directly; one fake-host test covers the
  wiring.

## Turns already running at mount

The first subscription snapshot becomes the baseline. A subagent that is active in that snapshot and
later becomes idle triggers a read, so a turn already running when the panel mounted is handled once
the subscription exists. The shown session's own running turn is covered by the SDK replaying the
last lifecycle phase from `ready.session.busy`.

A subagent turn that ends after the first listing request but before the subscription's first
snapshot is not detected: the baseline already shows it idle. Closing that gap would need a
timestamp comparison between host records and the listing, or subscribing before the first listing.
Both widen the change; **Refresh** covers this short window.

## Risks / Trade-offs

- A host snapshot can merge a short turn's active and idle states, hiding the transition. The next
  observed transition or **Refresh** recovers.
- A subagent with isolated planning can trigger a read that finds no change. Accept that extra read
  rather than resolving the subagent's planning scope.
