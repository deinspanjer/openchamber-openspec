import type { HostDevice } from "@openchamber/sdk";

export interface FrameSize {
  readonly width: number;
  readonly height: number;
}

export interface DeviceLayout {
  /** Home-indicator room the frame's bottom controls keep clear of. */
  readonly insetBottom: number;
  /** Keyboard pixels that still cover the frame's bottom edge. */
  readonly keyboard: number;
  /** The frame's size with the keyboard closed, used to see whether the host shrank the frame. */
  readonly openFrame: FrameSize | null;
}

/**
 * The host reports the keyboard's overlap with the screen, not with this frame. Where the host
 * already shrinks the frame above the keyboard (the iOS app, Android), lifting by the full report
 * would count the keyboard twice, so only the part not taken by the shrink is lifted.
 */
export function deviceLayout(
  device: Pick<HostDevice, "insets" | "keyboard"> | undefined,
  frame: FrameSize,
  openFrame: FrameSize | null,
): DeviceLayout {
  const keyboard = Math.max(0, device?.keyboard ?? 0);
  if (keyboard === 0) {
    return { insetBottom: Math.max(0, device?.insets.bottom ?? 0), keyboard: 0, openFrame: frame };
  }
  // A rotation with the keyboard up leaves no comparable height, so the whole report is lifted.
  const reference = openFrame?.width === frame.width ? openFrame : null;
  const shrunk = reference ? Math.max(0, reference.height - frame.height) : 0;
  // The keyboard covers the home indicator, so it needs no room of its own.
  return { insetBottom: 0, keyboard: Math.max(0, keyboard - shrunk), openFrame: reference };
}

const TEXT_ENTRY = "input, textarea, [contenteditable]:not([contenteditable='false'])";

/** Writes the host's device metrics as root CSS variables and keeps them current on resize. */
export function mountDevice() {
  const root = document.documentElement;
  let device: HostDevice | undefined;
  let layout: DeviceLayout = { insetBottom: 0, keyboard: 0, openFrame: null };
  function apply() {
    const previous = layout.keyboard;
    layout = deviceLayout(
      device,
      { width: window.innerWidth, height: window.innerHeight },
      layout.openFrame,
    );
    root.dataset.pointer =
      device?.pointer ?? (matchMedia("(pointer: coarse)").matches ? "coarse" : "fine");
    root.style.setProperty("--oc-inset-bottom", `${layout.insetBottom}px`);
    root.style.setProperty("--oc-keyboard", `${layout.keyboard}px`);
    const focused = document.activeElement;
    if (layout.keyboard > previous && focused instanceof HTMLElement && focused.matches(TEXT_ENTRY))
      focused.scrollIntoView({ block: "nearest" });
  }
  window.addEventListener("resize", apply);
  return {
    update(next: HostDevice | undefined) {
      device = next;
      apply();
    },
    dispose() {
      window.removeEventListener("resize", apply);
    },
  };
}
