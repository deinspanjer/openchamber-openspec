# Spec Delta

## ADDED Requirements

### Requirement: Automatic focus does not raise the touch keyboard

When the host reports a coarse pointer or a phone, the viewer SHALL NOT move focus into a text field
on its own. Where a keyboard or mouse device receives a text field, a touch device SHALL receive a
non-text control or keep its current focus. Keyboard and mouse devices SHALL keep their existing
focus targets. A user's tap on a text field SHALL still focus it.

#### Scenario: Delete a change on a phone

- **WHEN** deletion succeeds on a touch device
- **THEN** focus moves to the board's Project and specs button, not Search changes

#### Scenario: Back after the change left the board

- **WHEN** the user selects Back on a touch device and the change's card is no longer on the board
- **THEN** focus moves to the Project and specs button, not Search changes
- **AND** when the card is still shown, focus returns to it as on other devices

#### Scenario: Open New change on a phone

- **WHEN** the New change dialogue opens on a touch device
- **THEN** Cancel has focus and the name field stays unfocused until the user taps it

#### Scenario: Remove a label by touch

- **WHEN** the user taps a label's Remove control on a touch device
- **THEN** focus stays in the label box without entering its input
- **AND** moving focus out of the box saves the change

#### Scenario: Keyboard or mouse device

- **WHEN** the host reports a fine pointer or no device
- **THEN** Delete and Back-without-card focus Search changes, and New change focuses the name field
