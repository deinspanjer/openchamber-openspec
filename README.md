# OpenSpec for OpenChamber

A kanban board for the OpenSpec changes in your OpenChamber project or worktree. See each change's
stage, artefacts and task progress in one place, create or delete changes, and kick start the next
workflow step.

![OpenSpec board grouping changes by stage, with task progress and workflow actions.](docs/images/board-view.jpg)
![OpenSpec change detail showing the selected Specs tab and its specification.](docs/images/change-view.jpg)

This extension is simply another way to use OpenSpec, without adding planning features or
conventions of its own. OpenSpec's own CLI and skills remain the core.

Contributions that keep this extension in step with OpenSpec or take advantage of it's additional
features are welcome.

## Get started

The extension requires OpenChamber 2.7.1 or later.

1. Install the [OpenSpec CLI](https://openspec.dev/docs/installation) on the OpenChamber server
   (tested with 1.13.1 and 2.1.0).
2. Run `openspec config profile` and choose skills delivery. Add **verify** if you want the
   **verify** action on completed changes.
3. In your project, run `openspec init --tools opencode`.
4. In OpenChamber, open **Settings > Extensions** and add
   `https://github.com/jaythomasonprojects/openchamber-openspec.git`. Its service runs `openspec`
   and `git` with your user access. The `sessions` permission lets it start worktree Apply sessions
   and recovery sessions for bulk archive failures. If you trust that, choose **Allow and enable**.
5. Open the **OpenSpec** rail panel, or find it under **Extension pages**.

On a phone, open the board from the workspace drawer or the sessions list's **More** menu.

Existing installations need one-time approval for the new `git` permission. In **Settings >
Extensions**, open OpenSpec and choose **Review permissions**, then **Allow and enable**.

The board's help button opens the OpenSpec quickstart. The extension disables telemetry for its
OpenSpec CLI calls so they don't wait for a telemetry request. Your CLI settings are unchanged.

## Browse changes and specs

Use **Changes** to work on active changes, **Archived** to read past changes' dates and task counts,
and **Specs** to read the project's main OpenSpec specs. **Archived** requires OpenSpec 2.x.

Board cards, the board detail and Work Status cards show the same actions. Each shows its stage's
main action; select **⌄** beside it for the others. The actions follow the workflows you select with
`openspec config profile`:

| Stage              | Main action                                                             | **⌄** menu                                                             |
| ------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Planning           | **ff** if configured, else **continue** if configured, else **propose** | **validate**, once the change has delta specs                          |
| Ready, In Progress | **apply**, prepared in the current chat                                 | **apply in new worktree**, **validate**, **reconcile with main specs** |
| Complete           | **archive**                                                             | **archive without sync**, **sync only**, **validate**, **verify**      |

**validate**, **sync only** and **reconcile with main specs** need delta specs, so they are hidden
for a change that skips specs. **reconcile with main specs** needs the **update** workflow, and
**verify** needs the **verify** workflow. Run `openspec update` after changing the profile to
install the selected skills. All actions except **archive**, **archive without sync**, **Run in new
worktree** and **validate** prepare unsent drafts. **reconcile with main specs** asks the agent to
compare the change's delta specs with the current main specs, which other changes may have updated
since. It revises only the change.

**validate** runs OpenSpec validation. Work Status shows the result in a flyout and the board detail
lists it below the documents. A board card shows a summary toast. For the full report, run
`openspec validate <change> --type change --json`.

Archiving from the extension requires OpenSpec 2.0 or later. **archive** syncs specs and archives
the change directly. **archive without sync** archives it without updating the main specs. If a
normal archive fails, the extension prepares an unsent recovery prompt. **archive all** processes
completed changes one at a time and opens a recovery session only for failures.

To create a change, enter its name. Record its purpose in the proposal. Goals already recorded on
older changes remain visible.

## Track changes from Work Status

Open **Work Status > OpenSpec** to see task progress for the current session. Select **＋ Track a
change** to add another active change. To remove one, select its name and then **Untrack**. Your
choices follow the session on devices connected to the same server.

Use **Search changes** when the picker has more than one choice. If Git finds uncommitted edits in
the current checkout's OpenSpec changes, those choices appear first with a **Modified in this
checkout** icon. Nothing is tracked until you select a change.

Expand **Tasks:** to see up to five tasks around the current task. Select a task title to read its
description. Each card shows its stage's actions, as listed under
[Browse changes and specs](#browse-changes-and-specs). If the CLI cannot report the profile, the
section uses the core workflows.

The footer contains **＋ Track a change**, **new** (when configured), **board**, and **Refresh**.
**board** opens the board without changing its current view. To open a specific change, select its
name and then **Open in board**. A tracked archive stays visible until it reaches the checkout's
base. The section also refreshes when the shown session or one of its subagents finishes a turn. On
touch screens, action buttons are 28px tall with 8px gaps, while the board keeps 44px touch targets.

## Planning across worktrees

Commit your `openspec/` directory and worktrees pick up changes through Git like any other file.
**apply in new worktree** starts from your project's default base, so commit the change there first.

Optionally, to share uncommitted planning between worktrees, use your project's setup hook to link
each worktree's `openspec/` to the main checkout's. The board follows the link but does not create
or repair it.

## Develop

Requires Node 22.13+, npm and the OpenSpec CLI. Run `npm ci`, `npx playwright install chromium`,
then `npm run check`. OpenChamber does not build extensions on install. Use `npm run build` to
rebuild the release package. Before shipping, run `npm run check:version` to check that changes to
shipped files or the extension manifest have a new version.

GitHub Actions runs the suite natively on Windows and macOS with Node 24 and OpenSpec 2.1.0. Linux
verification remains local. Docker is not required for the suite. Each job runs the full suite
against the npm installation, then checks the standalone executable with the focused installed-CLI
test. The selected command and installation type are checked so one installation cannot hide a
broken launch of the other.

Validate workflow changes on a separate testing branch: temporarily add that exact branch to the
push filter in `.github/workflows/verify.yml`, push, and inspect results with `gh run list`,
`gh run watch` and `gh run view --log-failed`. Repeat until both platforms pass the candidate
revision. Restore only the `dev`/`main` push and pull-request targets before merging into `dev`,
then check its resulting run. The temporary branch rule is not part of the permanent workflow.

### Test a worktree on the live host

Use **OpenSpec (dev)** to test without changing the Git-installed extension. If the dev extension is
already installed, disable it before deploying. From the worktree you want to test, with its
dependencies installed, run:

```bash
npm run dev:deploy
```

The command builds the current worktree, including uncommitted edits, into
`~/.local/share/openchamber-openspec-dev` and prints the absolute path.

1. For the first test, open **Settings > Extensions > Add extension**. Add the printed folder path
   on the OpenChamber server. Review the permissions for **OpenSpec (dev)** and approve the
   extension if you trust the build.
2. Disable the Git-installed **OpenSpec** and enable **OpenSpec (dev)**. Open the project or
   worktree you want to test in OpenChamber. Deployment selects the extension code, not the project
   it displays.
3. When you finish, disable **OpenSpec (dev)** and re-enable the Git install.

To test another worktree, deploy from that worktree while dev is disabled. The same Settings entry
works for each build. Enabling dev starts a fresh service. Reloading its iframe does not.
