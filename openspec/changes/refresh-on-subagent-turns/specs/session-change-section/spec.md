# Delta for session-change-section

## MODIFIED Requirements

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, session/project replacement, explicit Refresh, a completed turn of the
shown session and a completed turn of a direct or nested subagent of the shown session. Initial
signals SHALL coalesce; reads SHALL not overlap and SHALL retain at most one queued refresh. Session
snapshots SHALL trigger another read only when automatic tracking changes, pending coverage
resolves, or a session whose parent chain reaches the shown session changes from a known active
state to idle between consecutive snapshots. There SHALL be no polling or visibility-triggered
reads.

#### Scenario: Other session finishes

- **WHEN** a session that is neither the shown session nor its descendant finishes a turn
- **THEN** this section does not read

#### Scenario: Nested subagent finishes

- **WHEN** a subagent of a subagent of the shown session changes from running to idle in a session
  snapshot
- **THEN** this section reads the scoped listing once and shows the updated counts

#### Scenario: Subagent idle at first observation

- **WHEN** the first observed snapshot after a context change shows a subagent as idle
- **THEN** this section does not read for that subagent
