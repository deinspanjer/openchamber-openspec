# Tasks

## 1. Discovery

- [x] 1.1 Add `openspec-bulk-archive-change` to the discovered skills in `src/contracts.ts`, so the
      existing service skills read and contract decoder report it. Extend the service discovery test
      in `test/service.test.mjs` with an installed bulk skill.

## 2. Prompt choice

- [x] 2.1 Make `archiveAllPrompt(installedSkills)` in `src/panel/archive-prompt.ts` return the bulk
      prompt when the list contains `openspec-bulk-archive-change`, and the existing sequential
      prompt otherwise, including for a pending or failed read.
- [x] 2.2 Pass the controller's latest skills read to `archiveAllPrompt` at launch, leaving the
      confirmation and launch flow unchanged.
- [x] 2.3 Add a fake-host panel regression in `test/panel.test.mjs` that confirms Archive all with
      the bulk skill reported and checks the submitted prompt invokes it. The existing Archive all
      prompt test covers the sequential fallback. Confirm the new test fails when the choice always
      returns the sequential prompt.

- [x] 2.4 Clear Archive all's skills list when a skills read starts, so a Refresh read still pending
      at launch gives the sequential prompt even when the previous read reported the bulk skill. Add
      a fake-host regression that holds the refreshed read, and confirm it fails when Archive all
      uses the previous result.

## 3. Verification

- [x] 3.1 Run `openspec validate archive-all-with-bulk-archive --strict` and `npm run check`.
