import type { HostClient } from "@openchamber/sdk";
import type { DerivedChange } from "../model.js";
import type { Client, Scope } from "./client.js";
import { findProject, ready } from "./project.js";
import { actionPrompt } from "./prompts.js";

declare const __OPENSPEC_PANEL_ID__: string;

export async function inspectWorktreeDestination(
  host: HostClient,
  directory: string,
  name: string,
) {
  const project = await findProject(host, directory);
  if (!project)
    throw new Error(
      "Cannot identify the originating registered project. No worktree was requested.",
    );
  const [trees, sessions] = await Promise.all([
    ready(
      () => host.listWorktrees(project.id),
      (listener) => host.onWorktrees(project.id, listener),
    ),
    ready(
      () => host.listSessions(project.id),
      (listener) => host.onSessions(project.id, listener),
    ),
  ]);
  if (sessions.coverage.some((item) => item.state !== "ready"))
    throw new Error("Session inspection is incomplete. Inspect the project before trying again.");
  const collision = trees.worktrees.find((tree) => tree.name === name || tree.branch === name);
  const session = sessions.sessions.find(
    (session) => session.worktree?.name === name || session.items.some((item) => item.id === name),
  );
  if (collision || session)
    throw new Error(
      `Worktree or session for ${name} already exists${collision ? ` at ${collision.directory}` : ` (session ${session!.id})`}. Inspect it instead of creating another worktree.`,
    );
  return project;
}

export const worktreeKey = (scope: Scope, id: string) =>
  JSON.stringify([scope.directory, scope.root, scope.planning, id]);

/**
 * Starts Apply for `change` in a new worktree session. `current` is the caller's stale check;
 * `pending` is the caller's set of in-flight keys, and `changed` re-renders its disabled state.
 */
export async function startWorktreeApply({
  host,
  client,
  scope,
  change,
  current,
  pending,
  changed,
}: {
  host: HostClient;
  client: Client;
  scope: Scope;
  change: DerivedChange;
  current: () => boolean;
  pending: Set<string>;
  changed: () => void;
}) {
  const key = worktreeKey(scope, change.id);
  if (pending.has(key)) return;
  pending.add(key);
  changed();
  let dispatched = false;
  let knownSession: string | null = null;
  try {
    const project = await inspectWorktreeDestination(host, scope.directory, change.id);
    if (!current()) return;
    const listing = await client.list(scope.directory, scope.root, scope.planning);
    if (!current()) return;
    const listed = listing.changes.find((item) => item.id === change.id);
    if (!listed || (listed.totalTasks > 0 && listed.completedTasks === listed.totalTasks))
      throw new Error("This change is no longer applicable. Refresh before starting Apply.");
    dispatched = true;
    const result = await host.startSession({
      providerId: __OPENSPEC_PANEL_ID__,
      id: change.id,
      data: { kind: "change", change: change.id },
      title: `Apply ${change.id}`,
      url: "https://openspec.dev/docs/quickstart",
      projectId: project.id,
      worktree: { kind: "new", name: change.id },
      navigation: "preserve",
      text: actionPrompt(change, "primary"),
    });
    knownSession = result.sessionId;
    if (!current()) return;
    const resource = result.worktree
      ? ` Worktree ${result.worktree.name} at ${result.worktree.directory} is retained.`
      : "";
    if (!result.sessionId || result.sent !== "sent") {
      await host.toast({
        kind: "error",
        persistent: true,
        message: result.sessionId
          ? `Session ${result.sessionId} exists, but Apply submission was not confirmed (${result.sent}).${resource} Inspect it before another attempt.`
          : `Apply creation failed (${"failure" in result ? result.failure : "unknown"}).${resource} Inspect worktrees and sessions before another attempt.`,
      });
      return;
    }
    if (
      !result.directory ||
      !result.worktree ||
      result.worktree.name !== change.id ||
      result.worktree.directory !== result.directory
    ) {
      await host.toast({
        kind: "error",
        persistent: true,
        message: `Session ${result.sessionId} was returned with an unexpected worktree result.${resource} Inspect it before another attempt.`,
      });
      return;
    }
    await host.toast({
      kind: result.linked === false ? "info" : "success",
      message: `Apply submitted in session ${result.sessionId}.${result.linked === false ? " Its workflow reference could not be saved." : ""}`,
    });
    if (current()) await host.openSession(result.sessionId);
  } catch (caught) {
    if (!current()) return;
    await host.toast({
      kind: "error",
      persistent: dispatched,
      message: knownSession
        ? `Apply session ${knownSession} exists, but it could not be opened. Inspect that session; submission will not be repeated.`
        : dispatched
          ? `Apply launch outcome is uncertain. A worktree, session or sent prompt may already exist. Inspect worktrees and sessions before another attempt; this launch will not be retried automatically. ${caught instanceof Error ? caught.message : ""}`
          : caught instanceof Error
            ? caught.message
            : "Worktree inspection failed. No creation was requested.",
    });
  } finally {
    pending.delete(key);
    changed();
  }
}
