import type { HostClient } from "@openchamber/sdk";
import { mountButton, mountSwitch, mountTextField } from "@openchamber/sdk/ui";
import { ServiceRequestError, type Client } from "./client.js";
import { setTooltips } from "./tooltips.js";
import { createNotifier, fieldLabelRow, mountAlert, mountIconButton } from "./presentation.js";
import manifest from "../../package.json";

export function mountSettings(
  root: HTMLElement,
  host: HostClient,
  client: Client,
  callbacks: { setup: () => void },
) {
  const notify = createNotifier(host);
  const dialog = document.createElement("dialog");
  dialog.className = "settings-dialog section-stack";
  const title = document.createElement("h2");
  title.id = "settings-title";
  title.textContent = "Settings";
  dialog.setAttribute("aria-labelledby", title.id);
  const body = document.createElement("div");
  body.className = "section-stack";
  const preferences = document.createElement("div");
  preferences.className = "field-group";
  let canSetup = false;
  const project = document.createElement("section");
  project.className = "settings-project section-stack";
  project.hidden = true;
  const setupRoot = document.createElement("div");
  const setup = mountButton(setupRoot, {
    label: "Set up OpenSpec",
    size: "sm",
    onClick: () => {
      if (!canSetup) return;
      dialog.close();
      callbacks.setup();
    },
  });
  project.append(setupRoot);
  const tooltipRoot = document.createElement("div");
  let tooltips = true;
  let disposed = false;
  let tooltipGeneration = 0;
  const tooltipsSwitch = mountSwitch(tooltipRoot, {
    label: "Tooltips",
    description: "Show hints on hover. Saved in this extension.",
    checked: true,
    onChange: (enabled) => {
      const operation = ++tooltipGeneration;
      const current = () => !disposed && tooltipGeneration === operation;
      tooltips = enabled;
      setTooltips(enabled);
      tooltipsSwitch.update({ checked: enabled });
      const capturedDirectory = directory;
      void host.storage
        .set("settings:tooltips", enabled)
        .then(async () => {
          if (!capturedDirectory) return;
          try {
            await client.notifySettings(capturedDirectory, "tooltips");
          } catch (caught) {
            if (current())
              notify(
                "error",
                `Tooltips saved, but synchronisation failed: ${caught instanceof Error ? caught.message : "notification unavailable"}`,
              );
          }
        })
        .catch((caught: unknown) => {
          if (current())
            notify(
              "error",
              caught instanceof Error ? caught.message : "Tooltips could not be saved.",
            );
        });
    },
  });
  const initialTooltipGeneration = tooltipGeneration;
  void host.storage
    .get("settings:tooltips")
    .then((value) => {
      if (disposed || initialTooltipGeneration !== tooltipGeneration || typeof value !== "boolean")
        return;
      tooltips = value;
      setTooltips(value);
      tooltipsSwitch.update({ checked: value });
    })
    .catch(() => {});
  tooltipRoot.querySelector("button")!.setAttribute("aria-label", "Tooltips");
  let directory: string | null = null;
  let generation = 0;
  // A switch for a setting the service reads and writes. A write whose outcome is unknown is
  // reconciled by one fresh read; until that succeeds the switch stays disabled.
  function serviceSwitch(options: {
    label: string;
    name: string;
    description: (value: boolean) => string;
    access: (directory: string, enabled?: boolean) => Promise<boolean>;
  }) {
    const root = document.createElement("div");
    const sentence = options.name[0]!.toUpperCase() + options.name.slice(1);
    let value = true;
    const paint = (disabled: boolean) =>
      handle.update({ checked: value, disabled, description: options.description(value) });
    const handle = mountSwitch(root, {
      label: options.label,
      description: options.description(value),
      checked: value,
      disabled: true,
      onChange: (enabled) => {
        if (!directory) return;
        const captured = directory;
        const started = generation;
        const previous = value;
        let observed = true;
        value = enabled;
        handle.update({ checked: enabled, disabled: true });
        void options
          .access(captured, enabled)
          .then(
            (saved) => {
              if (started !== generation) return;
              value = saved;
              notify("success", `${sentence} setting saved.`);
            },
            async (caught: unknown) => {
              if (started !== generation) return;
              if (caught instanceof ServiceRequestError && caught.outcome === "unknown") {
                observed = false;
                try {
                  const current = await options.access(captured);
                  if (started !== generation) return;
                  value = current;
                  observed = true;
                  notify(
                    "info",
                    `The current ${options.name} setting was read after an uncertain save.`,
                  );
                } catch {
                  if (started === generation)
                    notify(
                      "error",
                      `Outcome is unresolved; ${options.name} could not be observed. Reopen settings to read it before another attempt.`,
                    );
                }
                return;
              }
              value = previous;
              notify(
                "error",
                caught instanceof Error ? caught.message : `${sentence} could not be saved.`,
              );
            },
          )
          .finally(() => {
            if (started === generation) paint(!observed);
          });
      },
    });
    root.querySelector("button")!.setAttribute("aria-label", options.label);
    return {
      root,
      disable: () => handle.update({ disabled: true }),
      read(started: number, captured: string) {
        void options.access(captured).then(
          (current) => {
            if (started !== generation) return;
            value = current;
            paint(false);
          },
          (caught: unknown) => {
            if (started === generation)
              notify(
                "error",
                caught instanceof Error
                  ? caught.message
                  : `${sentence} could not be read. Reopen settings to try again.`,
              );
          },
        );
      },
      dispose: () => handle.dispose(),
    };
  }
  const telemetrySwitch = serviceSwitch({
    label: "OpenSpec telemetry",
    name: "telemetry",
    description: () =>
      "Send anonymous usage data to the OpenSpec maintainers. This global setting also applies in your terminal, where environment variables such as OPENSPEC_TELEMETRY or DO_NOT_TRACK still turn it off. OpenChamber does not pass those variables to the board.",
    access: (captured, enabled) => client.telemetry(captured, enabled),
  });
  const boardTelemetrySwitch = serviceSwitch({
    label: "Skip telemetry for the board's own CLI calls",
    name: "board telemetry",
    description: (skipped) =>
      skipped
        ? "On: the board's own OpenSpec commands send no telemetry, even when OpenSpec telemetry is on. Your terminal is unaffected. Saved in this extension."
        : "Off: the board's own OpenSpec commands follow the OpenSpec telemetry setting. Saved in this extension.",
    access: (captured, enabled) => client.boardTelemetry(captured, enabled),
  });
  const versionTitle = document.createElement("h3");
  versionTitle.textContent = "About";
  const aboutRoot = document.createElement("section");
  aboutRoot.className = "settings-about section-stack";
  const aboutAlert = document.createElement("div");
  aboutAlert.className = "about-alert";
  const alert = mountAlert(aboutAlert);
  const versions = document.createElement("div");
  versions.className = "field-group";
  const cliRoot = document.createElement("div");
  const extensionRoot = document.createElement("div");
  versions.append(cliRoot, extensionRoot);
  const cli = mountTextField(cliRoot, {
    label: "OpenSpec CLI",
    value: "",
    disabled: true,
    onChange: () => {},
  });
  const extension = mountTextField(extensionRoot, {
    label: "OpenChamber OpenSpec extension",
    value: manifest.version,
    disabled: true,
    onChange: () => {},
  });
  const versionLinks: ReturnType<typeof mountIconButton>[] = [];
  for (const [fieldRoot, url, name] of [
    [cliRoot, "https://github.com/Fission-AI/OpenSpec", "OpenSpec CLI on GitHub"],
    [
      extensionRoot,
      "https://github.com/jaythomasonprojects/openchamber-openspec",
      "OpenChamber OpenSpec extension on GitHub",
    ],
  ] as const) {
    const linkRoot = document.createElement("span");
    versionLinks.push(
      mountIconButton(linkRoot, "github", name, () => {
        void host.openUrl(url).catch(() => {});
      }),
    );
    fieldLabelRow(fieldRoot, linkRoot);
  }
  const closeRoot = document.createElement("span");
  const close = mountButton(closeRoot, {
    label: "Close",
    size: "sm",
    variant: "ghost",
    onClick: () => dialog.close(),
  });
  closeRoot.querySelector("button")!.setAttribute("aria-label", "Close settings");
  preferences.append(tooltipRoot, telemetrySwitch.root, boardTelemetrySwitch.root);
  aboutRoot.append(versionTitle, aboutAlert, versions);
  body.append(project, preferences, aboutRoot);
  const actions = document.createElement("footer");
  actions.className = "dialog-actions";
  actions.append(closeRoot);
  dialog.append(title, body, actions);
  root.append(dialog);
  function paintVersion(value: Awaited<ReturnType<Client["settingsVersion"]>>) {
    cli.update({ value: value.version });
    const updateCommand = value.update.command;
    alert.update(
      value.update.status === "offline"
        ? { tone: "warning", title: "The update check failed." }
        : value.update.status === "available"
          ? {
              tone: "warning",
              title: "OpenSpec CLI update available",
              body: [
                value.update.latest ? `Latest: ${value.update.latest}.` : "",
                updateCommand ? `Run \`${updateCommand}\`` : "",
              ]
                .filter(Boolean)
                .join(" "),
            }
          : null,
    );
  }
  function read() {
    const started = ++generation;
    alert.update(null);
    cli.update({
      value: directory ? "Loading version…" : "Select a project to read OpenSpec settings.",
    });
    telemetrySwitch.disable();
    boardTelemetrySwitch.disable();
    if (!directory) return;
    const captured = directory;
    telemetrySwitch.read(started, captured);
    boardTelemetrySwitch.read(started, captured);
    void client.settingsVersion(captured).then(
      (value) => {
        if (started !== generation) return;
        paintVersion(value);
      },
      (caught: unknown) => {
        if (started === generation) {
          cli.update({ value: "" });
          alert.update({
            tone: "error",
            title: "The update check failed.",
            body: caught instanceof Error ? caught.message : undefined,
          });
        }
      },
    );
  }
  return {
    open() {
      read();
      tooltipsSwitch.update({ checked: tooltips });
      dialog.showModal();
      closeRoot.querySelector("button")!.focus();
    },
    update(next: string | null, setupAvailable: boolean) {
      canSetup = !!next && setupAvailable;
      project.hidden = !canSetup;
      if (directory !== next) {
        directory = next;
        generation++;
        if (dialog.open) read();
      }
    },
    dispose() {
      disposed = true;
      generation++;
      dialog.close();
      setup.dispose();
      tooltipsSwitch.dispose();
      telemetrySwitch.dispose();
      boardTelemetrySwitch.dispose();
      cli.dispose();
      extension.dispose();
      versionLinks.forEach((link) => link.dispose());
      alert.dispose();
      close.dispose();
      dialog.remove();
    },
  };
}
