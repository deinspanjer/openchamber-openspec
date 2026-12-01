# Spec Delta

## MODIFIED Requirements

### Requirement: Detail toolbar retains space below navigation

The viewer SHALL reserve at least 8 CSS pixels beneath the detail toolbar's tabs, inside the shared
Change scroller immediately before document/task content.

#### Scenario: Apply the detail toolbar retains space below navigation constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The toolbar SHALL follow Goal/Labels, stick at the scroller top and use an opaque panel background.
The gap SHALL remain when the toolbar wraps at narrow widths. Tabs SHALL remain reachable without
content showing through them.

The document/tasks panel SHALL reserve at least the scroller's content height minus the sticky
toolbar, using the SDK tab height on fine pointers (28px at the reference scale), the 44px
touch-target tab height on coarse pointers, and the existing 8px toolbar gap. The tab-switch target
SHALL be reachable for loading and short files without a JavaScript re-scroll on load.
Ordinary-render scroll/focus retention and reset on change replacement SHALL remain unchanged.

#### Scenario: Scroll a long specification

- **WHEN** a user opens a long specification and scrolls the detail content
- **THEN** document content starts at least 8 CSS pixels below the toolbar controls
- **AND** content does not show through the sticky toolbar

#### Scenario: Wrap controls at sidebar width

- **WHEN** the detail toolbar wraps at a 320px viewport width
- **THEN** the space below the last toolbar row remains at least 8 CSS pixels
- **AND** every tab remains reachable without horizontal page overflow
