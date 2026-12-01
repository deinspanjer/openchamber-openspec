# Spec Delta

## ADDED Requirements

### Requirement: Board commands can opt out of telemetry

While the board-only telemetry mode is on, every OpenSpec command the service starts SHALL have
`OPENSPEC_TELEMETRY=0` in its own environment. The service SHALL NOT change its own environment.
While the mode is off, commands SHALL inherit the service environment unchanged.

The service SHALL keep the mode in its own data folder so it applies to every command, whether or
not a panel is open, and survives service restarts. A missing or unreadable setting SHALL mean on.

#### Scenario: Mode on

- **WHEN** the board-only mode is on and the board reads project data
- **THEN** the OpenSpec command runs with `OPENSPEC_TELEMETRY=0`

#### Scenario: Mode off

- **WHEN** the user has turned the board-only mode off
- **THEN** OpenSpec commands run without an added `OPENSPEC_TELEMETRY` value

#### Scenario: Service restart

- **WHEN** the user turns the mode off and the service later restarts
- **THEN** the mode is still off
