## ADDED Requirements

### Requirement: A cleared goal records no goal

Saving an empty or whitespace-only goal SHALL remove `goal` from the change's `.openspec.yaml`,
preserving its other keys and comments, rather than recording an empty string. A blank recorded goal
SHALL be read as no goal.

#### Scenario: Clear a goal

- **WHEN** the user clears the goal of a change that has one and saves
- **THEN** `.openspec.yaml` has no `goal` key and the change reads as having no recorded goal

#### Scenario: Read a blank recorded goal

- **WHEN** a change's `.openspec.yaml` records `goal` as an empty or whitespace-only string
- **THEN** the change reads as having no recorded goal
