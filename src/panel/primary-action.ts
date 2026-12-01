import { mountButton, mountMenu } from "@openchamber/sdk/ui";
import type { Stage } from "../model.js";
import { menuLabels, type MenuAction, type PrimaryWorkflow } from "./workflows.js";

export type PrimaryIntent = PrimaryWorkflow | MenuAction;
type State = {
  id: string;
  stage: Stage;
  workflow: PrimaryWorkflow;
  items: readonly MenuAction[];
  disabled: boolean;
  /** Complete: an archive is pending. Ready and In Progress: a worktree request is pending. */
  pending?: boolean;
  action: (intent: PrimaryIntent) => void;
};

/** The stage's primary action as a split button, with its less common actions in a menu. */
export function mountPrimaryAction(root: HTMLElement, size: "sm" | "xs" = "sm") {
  const wrapper = document.createElement("span");
  wrapper.className = "primary-action";
  const buttonRoot = document.createElement("span");
  const menuRoot = document.createElement("span");
  buttonRoot.className = "primary-action-button";
  menuRoot.className = "primary-action-menu";
  wrapper.append(buttonRoot, menuRoot);
  root.append(wrapper);
  let state: State | null = null;
  let opened: State | null = null;
  const blocked = (current: State, id: MenuAction) =>
    current.disabled ||
    (current.stage === "complete" && !!current.pending) ||
    (id === "worktree" && !!current.pending);
  const button = mountButton(buttonRoot, {
    label: "",
    size,
    onClick: () => {
      if (state) state.action(state.workflow);
    },
  });
  const menu = mountMenu(menuRoot, {
    label: "⌄",
    size,
    variant: "default",
    items: [],
    onSelect: (id) => {
      const captured = opened;
      opened = null;
      const item = id as MenuAction;
      if (
        !captured ||
        !state ||
        captured.id !== state.id ||
        captured.stage !== state.stage ||
        captured.items.join() !== state.items.join() ||
        !state.items.includes(item) ||
        blocked(state, item)
      )
        return;
      captured.action(item);
    },
  });
  const trigger = menuRoot.querySelector("button")!;
  const capture = () => {
    if (trigger.getAttribute("aria-expanded") !== "true") opened = state;
  };
  trigger.addEventListener("click", capture, true);
  return {
    element: wrapper,
    update(next: State) {
      state = next;
      const split = next.items.length > 0;
      menuRoot.hidden = !split;
      wrapper.classList.toggle("split-action", split);
      button.update({
        label: next.workflow,
        disabled: next.disabled || (next.stage === "complete" && !!next.pending),
      });
      menu.update({
        items: next.items.map((id) => ({ id, label: menuLabels[id], disabled: blocked(next, id) })),
      });
      trigger.setAttribute("aria-label", `More ${next.workflow} actions`);
      trigger.disabled = next.disabled;
    },
    dispose() {
      trigger.removeEventListener("click", capture, true);
      menu.dispose();
      button.dispose();
      wrapper.remove();
      opened = state = null;
    },
  };
}
