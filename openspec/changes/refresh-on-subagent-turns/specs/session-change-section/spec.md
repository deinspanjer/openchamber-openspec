# Delta for session-change-section

## MODIFIED Requirements

### Requirement: Track automatically with exact directory coverage

Tracking SHALL remain scoped to the current project, chat, exact checkout, OpenSpec root, planning
target and installation. The section SHALL show every matching new-format active-change link on that
chat, deduplicated in listing order. Other chats, worktree names, titles and conversation text SHALL
NOT establish membership. Activity and task completion SHALL NOT determine membership.

#### Scenario: Apply the track automatically with exact directory coverage constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The snapshot project, current session's project/directory/id and attached item's directory, root,
planning target, active collection and change identity SHALL match. Project and bulk references
SHALL NOT qualify. The exact directory's coverage SHALL be ready before inferring either links or
their absence. Aggregate project topology errors SHALL not override ready directory coverage.
Missing, loading or errored directory coverage SHALL not become empty success.

#### Scenario: Attached change

- **WHEN** the authoritatively covered current chat has a matching scoped item for `add-login`
- **THEN** the section shows `add-login` if it is in the fresh active listing

#### Scenario: Several links on the current chat

- **WHEN** the current chat has matching links to two active changes, including duplicate references
- **THEN** both changes appear once, in listing order
- **AND** neither the first link nor the session's activity hides the other change

#### Scenario: Switch sessions

- **WHEN** another chat opens in the same checkout
- **THEN** the list follows only that chat's matching links
- **AND** late reads, cached rows and pending actions from the previous chat cannot populate or
  mutate the replacement context

#### Scenario: No chat open

- **WHEN** a checkout is selected without an open chat
- **THEN** no tracked rows or link-mutation targets are offered
- **AND** the section does not aggregate other chats to fill the list

#### Scenario: Aggregate topology failure

- **WHEN** the aggregate sessions snapshot is in error but this exact directory's coverage is ready
- **THEN** the matching current chat and change items remain usable without weaker identity checks

#### Scenario: Unknown coverage

- **WHEN** the exact directory's session metadata is loading or failed
- **THEN** membership stays pending or unavailable, not a saved empty list

#### Scenario: Worktree fallback

- **WHEN** no matching item exists and the session's worktree name equals an active change
- **THEN** that name does not introduce a tracked row

#### Scenario: Other chats and worktrees

- **WHEN** another chat links to a change, including in the same checkout or a worktree sharing its
  planning root
- **THEN** that link contributes no Work Status row, activity or completion-triggered read for the
  current chat
- **AND** a subagent of the current chat still triggers a read when it finishes a turn, because of
  its parent chain rather than its links

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, current-chat/context replacement, explicit Refresh, current-chat
completed turns, finished turns of the current chat's direct or nested subagents, and changes to
matching link membership or resolved pending coverage. A subagent turn SHALL count as finished when
a session whose parent chain reaches the current chat changes from a known active state to idle
between consecutive session snapshots. Initial signals SHALL coalesce, reads SHALL not overlap and at
most one refresh SHALL queue. Activity-only updates, completions of chats that are neither the
current chat nor its descendants, polling and visibility changes SHALL NOT trigger change-data
reads.

#### Scenario: Other session finishes

- **WHEN** a session that is neither the current chat nor its descendant finishes a turn
- **THEN** this section does not read, even if that chat links to the same change

#### Scenario: Current chat finishes

- **WHEN** the current chat completes an observed turn after ordinary work
- **THEN** the section refreshes listing counts and workflow summaries for its linked active changes
- **AND** the main board is not reloaded

#### Scenario: Nested subagent finishes

- **WHEN** a subagent of a subagent of the current chat changes from running to idle in a session
  snapshot
- **THEN** the section reads its linked active changes once and shows the updated counts
- **AND** the main board is not reloaded

#### Scenario: Subagent idle at first observation

- **WHEN** the first observed snapshot after a context change shows a subagent as idle
- **THEN** this section does not read for that subagent

#### Scenario: Membership changes

- **WHEN** the current chat gains or loses a matching change link
- **THEN** the section reconciles membership and required data in that same scoped context
- **AND** a removed link cannot survive through a restored display cache

#### Scenario: Completion during a read

- **WHEN** another eligible refresh signal arrives during a read
- **THEN** at most one follow-up read is queued, with no overlapping reads
