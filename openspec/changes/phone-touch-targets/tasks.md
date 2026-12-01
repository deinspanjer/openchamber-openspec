# Tasks

## 1. Touch targets

- [x] 1.1 Measure every visible control at a 390x844 touch viewport in the board, search, card and
      footer menus, New change, Archive all, Settings, Change (documents, specs, tasks, Delete),
      archived Change, Project and Work Status, and list those below 44x44 CSS pixels.
- [x] 1.2 Add coarse-pointer minimum sizes in `panel/index.html` and `panel/status.html`, and fit
      file disclosures, search clear and the reserved document height to them.
- [x] 1.3 Add a sweep test asserting no visible control in those views is below 44x44 on a coarse
      pointer; update coarse-pointer size expectations in existing tests.

## 2. Verification

- [x] 2.1 Run `npm run check` and `openspec validate phone-touch-targets --strict`.
