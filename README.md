# OpenSpec for OpenChamber

A GUI for [OpenSpec](https://openspec.dev) in OpenChamber. Pass changes to an agent and follow them
from an idea to implementation.

![The fictional Fart Atlas project, with changes grouped by stage and task progress.](docs/images/board-view.jpg)
![A Fart Atlas change with its goal, labels and proposal open.](docs/images/change-view.jpg)

## Get started

Requires:

- OpenChamber 2.7.3 or later
- OpenSpec CLI 2.0 or later
- Node.js 22.20 or later, for the npm install

1. Install OpenSpec on the machine that runs OpenChamber:

   ```sh
   npm install --global @fission-ai/openspec@latest
   ```

2. Run `openspec config profile` to keep the core workflows and add **Verify change**.
3. Run `openspec init --tools opencode` in your project to set up OpenSpec and install its skills.
4. In OpenChamber's **Settings > Extensions**, add
   `https://github.com/jaythomasonprojects/openchamber-openspec.git`.
5. Choose **Allow and enable** if you trust the requested permissions:
   - `prompt`: prepare workflows in the current chat.
   - `sessions`: read session activity and start workflow sessions or worktrees.
   - `model`: generate goals and labels with your Small Model.
   - `service` (`exec: openspec, git`): run the CLI and read-only Git commands with your full user
     access.
6. Open **OpenSpec** in the rail or under **Extension pages**.

Existing installations need one-time approval for the new `git` permission. In **Settings >
Extensions**, open OpenSpec, choose **Review permissions**, then **Allow and enable**.

## Making a change

1. Create a change with **New change**.
2. Choose **Explore** to think it through, or **Propose** to prepare a plan.
3. Follow the change and its linked session activity on the board.
4. Choose **Apply** to implement the plan. Using **New worktree**? Commit the change first. A new
   worktree only gets files already committed on your base branch.
5. Once complete, choose **Verify** to check the implementation against the plan.
6. Choose **Archive** to finish the change. It runs `openspec archive`, syncing specs first; from
   its arrow, **Archive without sync** skips the spec sync. If the archive fails, a prompt to fix it
   is placed in the current chat.

Other workflow buttons prepare a draft in the current chat for you to send; from a button's arrow,
click **New chat** and **New worktree** to start the workflow separately.

## The tour

**Board.** Changes grouped by stage, with task progress and workflow actions. Search changes,
collapse stages, or use **Archive all** to archive every completed change; a new session opens only
to fix archives that fail. Use **Refresh** after agent edits.

**Change view.** Read planning documents and tasks. Edit **Goal** and **Labels**, or generate them
with your Small Model.

**Project page.** Select the caret beside the project name to see project-wide OpenSpec **Config**
and **Specs**.

**Work Status.** See the current session's linked change, session activity and task progress. Choose
**Open** to review the change on the board. After the change is archived, it stays as **Archived ·
not landed** until its archive folder reaches the base branch (`origin/HEAD`, `origin/main`,
`origin/master`, `main` or `master`, otherwise `HEAD`). Fetch to notice a merged remote branch.
Without Git, or with shared planning, the row disappears when the change is archived.

**Linking a chat.** Workflows link their chat to the change. To link a chat yourself, choose
**OpenSpec** in the composer's attach menu, pick the change and send your message. The board then
shows the chat's activity on that change. Remove the link from the chat's context sources. The
message carries the change as a link to this repository with `?change=<name>`; clicking it, the chip
or its context sources row opens the change on the board. The extension asks once for permission to
claim these links.

Having trouble?
[Raise an issue](https://github.com/jaythomasonprojects/openchamber-openspec/issues).

## Contribute

Use Node 22.20+, npm and OpenSpec. Run `npm ci`, `npx playwright install chromium`, then
`npm run check`. After extension changes, run `npm run build`, update the installation, then
**Disable** and **Enable** it to restart the service. See [AGENTS.md](AGENTS.md).

### Release features

Maintainers select features in [src/release-features.json](src/release-features.json): true makes
the UI available; false hides it. Board filtering, Project authoring and Work Status are all hidden
for 1.3.0. These are source-controlled release choices, not runtime preferences or automatic
activation at a target version. The board, linked session activity and read-only Project documents
remain available.

Work Status also requires a manual manifest edit. While `workStatus` is false, omit
`openchamber.contributes.statusSection` from `package.json`. To enable it, restore
`{ "entry": "panel/status.html", "title": "OpenSpec", "height": 160, "requiresProject": true }`; the
unconditional manifest test checks consistency with the flag. Retain the status source, HTML, bundle
and build command while hidden.

Before re-enabling any feature, review its implementation, rebuild with `npm run build`, run its
applicable enabled-feature tests and accept its visible behaviour in the development host. Update
the installation and restart the extension as above. Named disabled-feature test skips do not
establish acceptance of the retained implementation.

To try a build beside the released extension on the same host, use a separate copy of the checkout.
In its `package.json`, change `name` and `openchamber.contributes.panel.id` (and the panel's
`name`), for example to `openchamber-openspec-dev` and `openspec-board-dev`. Then run
`npm run build` and install that copy. The panel reads its id from the manifest, so the copy links
its own sessions and opens its own board.
