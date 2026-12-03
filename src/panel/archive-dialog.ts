import { mountButton } from "@openchamber/sdk/ui";

export function mountArchiveDialog(
  root: HTMLElement,
  callbacks: {
    current: () => object | null;
    canStart: () => boolean;
    start: () => void;
    /** Whether Archive all will hand the work to the installed bulk-archive skill. */
    bulk: () => boolean;
  },
) {
  const dialog = document.createElement("dialog");
  const heading = document.createElement("h2");
  heading.id = "archive-all-title";
  heading.textContent = "Archive all completed changes?";
  dialog.setAttribute("aria-labelledby", heading.id);
  const description = document.createElement("p");
  description.id = "archive-all-description";
  const describe = () => {
    description.textContent = callbacks.bulk()
      ? "This starts a new session that archives completed changes with the installed bulk-archive skill. Unfinished changes are skipped."
      : "This archives each completed change with the OpenSpec CLI, syncing specs first. Unfinished changes are skipped. If any archive fails, a new session opens with a prompt to fix it.";
  };
  describe();
  dialog.setAttribute("aria-describedby", description.id);
  const actions = document.createElement("div");
  actions.className = "archive-actions";
  const cancelRoot = document.createElement("span");
  const startRoot = document.createElement("span");
  let origin: object | null = null;
  let opener: HTMLElement | null = null;
  function close() {
    dialog.close();
    origin = null;
    if (opener?.isConnected) opener.focus();
    opener = null;
  }
  const cancel = mountButton(cancelRoot, {
    label: "Cancel",
    variant: "secondary",
    size: "sm",
    onClick: close,
  });
  const start = mountButton(startRoot, {
    label: "Start archiving",
    size: "sm",
    onClick: () => {
      if (!origin || origin !== callbacks.current() || !callbacks.canStart()) return;
      close();
      callbacks.start();
    },
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  actions.append(cancelRoot, startRoot);
  dialog.append(heading, description, actions);
  root.append(dialog);
  return {
    open() {
      if (!callbacks.canStart()) return;
      origin = callbacks.current();
      describe();
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      cancelRoot.querySelector("button")?.focus();
    },
    update() {
      if (dialog.open && origin !== callbacks.current()) close();
      start.update({ disabled: !callbacks.canStart() });
    },
    dispose() {
      cancel.dispose();
      start.dispose();
      dialog.remove();
    },
  };
}
