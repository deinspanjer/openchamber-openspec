# Spec Delta

## MODIFIED Requirements

### Requirement: Bulk archive prompts exclude unfinished changes

The submitted prompt SHALL request a fresh active-change listing in the session's OpenSpec context
and inspection of current status and CLI-reported task completion. When the board's latest skills
read reports `openspec-bulk-archive-change`, the prompt SHALL request that skill for qualifying
changes only, offering only those changes at its selection step. Otherwise, including while the
skills read is pending or after it failed, the prompt SHALL request sequential use of
`openspec-archive-change` for qualifying changes only. Completion SHALL require every applicable
planning artefact to be done or explicitly skipped and a positive task total with all tasks
complete. The prompt SHALL NOT treat a Complete card as proof of verification. It SHALL exclude
unfinished, unavailable or unreadable changes rather than permit archiving them with an
incomplete-work override. It SHALL preserve the archive workflow's spec-sync assessment, user
choices and blockers. It SHALL request a final report of archived, skipped and blocked changes, and
no mutation when none qualify.

#### Scenario: Completion changed since board load

- **WHEN** a previously Complete change now has incomplete tasks or artefacts
- **THEN** the prompt requires it to be skipped rather than archived with a warning override

#### Scenario: Several completed changes affect the same capability

- **WHEN** multiple changes qualify for archival and `openspec-bulk-archive-change` is not reported
- **THEN** the prompt requests sequential processing and fresh sync assessment for each change
- **AND** it does not bypass required user choices or unresolved sync blockers

#### Scenario: Bulk archive skill installed

- **WHEN** the skills read reports `openspec-bulk-archive-change` and the user confirms archive all
- **THEN** the prompt requests `openspec-bulk-archive-change` with only qualifying changes offered
- **AND** it does not request sequential `openspec-archive-change` runs

### Requirement: Workflow prompts explicitly request skill invocation

Every generated workflow prompt SHALL ask the agent in ordinary prose to load and invoke the named
OpenSpec skill through its skill tool. The extension SHALL preserve user goal text, workflow
guidance, change identity, destinations and approval boundaries, and SHALL request rather than claim
invocation.

#### Scenario: Keep invocation independent of host injection

- **WHEN** the extension generates a workflow instruction
- **THEN** it uses bare skill names, not slash commands or dollar-prefixed mentions
- **AND** it asks for invocation before the workflow without relying on host skill injection
- **AND** it does not claim that the skill was loaded

#### Scenario: Prepare a per-change workflow

- **WHEN** a user prepares Explore, Propose, Apply, Verify or Archive in the current chat
- **THEN** the editable, unsent prompt explicitly requests loading and invoking `openspec-explore`,
  `openspec-propose`, `openspec-apply-change`, `openspec-verify-change` or `openspec-archive-change`
  respectively through the agent's skill tool
- **AND** the generated workflow instruction uses neither a slash command nor a dollar mention
- **AND** the existing change-specific guidance and recorded goal or progress remain present

#### Scenario: Apply in a new worktree

- **WHEN** a user explicitly chooses new-worktree Apply
- **THEN** the submitted first message contains the same ordinary Apply prompt used for current-chat
  preparation, including the explicit request to invoke `openspec-apply-change`
- **AND** skill invocation does not depend on composer processing

#### Scenario: Archive completed changes in bulk

- **WHEN** a user confirms archive all
- **THEN** the submitted prompt explicitly requests loading and invoking
  `openspec-bulk-archive-change` through the agent's skill tool when the skills read reports it, and
  otherwise `openspec-archive-change` for qualifying changes sequentially
- **AND** fresh completion checks, skips, spec-sync assessment, user choices and reporting remain
  required
