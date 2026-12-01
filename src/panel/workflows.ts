import { CORE_WORKFLOWS, type Workflow } from "../contracts.js";
import type { DerivedChange, Stage } from "../model.js";
import type { Client } from "./client.js";

export { CORE_WORKFLOWS };

export async function loadWorkflows(
  client: Client,
  directory: string,
): Promise<ReadonlySet<Workflow>> {
  try {
    return new Set(await client.workflows(directory));
  } catch (caught) {
    console.warn("Could not read OpenSpec workflows; using the core workflows.", caught);
    return new Set(CORE_WORKFLOWS);
  }
}

export function planningWorkflow(set: ReadonlySet<Workflow>) {
  return set.has("ff") ? "ff" : set.has("continue") ? "continue" : "propose";
}

export function primaryWorkflow(stage: Stage, set: ReadonlySet<Workflow>) {
  return stage === "planning" ? planningWorkflow(set) : stage === "complete" ? "archive" : "apply";
}

export type PrimaryWorkflow = ReturnType<typeof primaryWorkflow>;
export type MenuAction = "worktree" | "validate" | "reconcile" | "skip-specs" | "sync" | "verify";

export const menuLabels: Record<MenuAction, string> = {
  worktree: "apply in new worktree",
  validate: "validate",
  reconcile: "reconcile with main specs",
  "skip-specs": "archive without sync",
  sync: "sync only",
  verify: "verify",
};

/** A schema without a specs artefact counts as having delta specs. */
export function hasDeltaSpecs(change: Pick<DerivedChange, "artifacts">) {
  return !change.artifacts.some(({ id, status }) => id === "specs" && status !== "done");
}

export function stageActions(
  change: Pick<DerivedChange, "stage" | "artifacts">,
  set: ReadonlySet<Workflow>,
): { primary: PrimaryWorkflow; items: MenuAction[] } {
  const specs = hasDeltaSpecs(change);
  const primary = primaryWorkflow(change.stage, set);
  const items: (MenuAction | false)[] =
    change.stage === "planning"
      ? [specs && "validate"]
      : change.stage === "complete"
        ? ["skip-specs", specs && "sync", specs && "validate", set.has("verify") && "verify"]
        : ["worktree", specs && "validate", specs && set.has("update") && "reconcile"];
  return { primary, items: items.filter((item): item is MenuAction => item !== false) };
}

/**
 * Whether `intent` may run for `change` now. A rendered Planning card keeps the planning workflow
 * it captured even if the profile changed since; menu actions must still be on offer.
 */
export function offersAction(
  change: Pick<DerivedChange, "stage" | "artifacts">,
  set: ReadonlySet<Workflow>,
  intent: PrimaryWorkflow | MenuAction,
) {
  const { primary, items } = stageActions(change, set);
  return (
    intent === primary ||
    items.some((item) => item === intent) ||
    (change.stage === "planning" &&
      (intent === "ff" || intent === "continue" || intent === "propose"))
  );
}
