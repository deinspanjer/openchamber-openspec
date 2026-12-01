import type { HostDevice } from "@openchamber/sdk";

let touch = false;

/** Records the host's latest device report. Hosts that omit it are treated as non-touch. */
export function applyDevice(device: HostDevice | undefined) {
  touch = device?.pointer === "coarse" || device?.formFactor === "phone";
}

export function isTouch() {
  return touch;
}

const nonText = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

function isTextField(element: HTMLElement) {
  return (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement && !nonText.has(element.type)) ||
    element.isContentEditable
  );
}

/**
 * Moves focus for keyboard continuity, except into a text field on a touch device, where it would
 * raise the on-screen keyboard. Returns whether `target` holds focus afterwards.
 */
export function autoFocus(target: HTMLElement | null | undefined, options?: FocusOptions) {
  if (!target) return false;
  if (document.activeElement === target) return true;
  if (touch && isTextField(target)) return false;
  target.focus(options);
  return document.activeElement === target;
}
