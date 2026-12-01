import type { HostDevice } from "@openchamber/sdk";

export interface FrameSize {
  readonly width: number;
  readonly height: number;
}

/** Keyboard-closed frame sizes, used to see whether the host shrank the frame for the keyboard. */
export interface ClosedFrame {
  /** Tallest keyboard-closed size since the last width change or resolved report. */
  readonly tallest: FrameSize | null;
  /** Latest keyboard-closed size; below `tallest` when a shrink is still unexplained. */
  readonly latest: FrameSize | null;
}

export interface DeviceLayout {
  /** Home-indicator room the frame's bottom controls keep clear of. */
  readonly insetBottom: number;
  /** Keyboard pixels that still cover the frame's bottom edge. */
  readonly keyboard: number;
  readonly closed: ClosedFrame;
}

/** Rounding between the host's keyboard report and the frame's own height. */
const SHRINK_TOLERANCE = 2;

/**
 * The host reports the keyboard's overlap with the screen, not with this frame. Where the host
 * already shrinks the frame above the keyboard (the iOS app), lifting by the full report would
 * count the keyboard twice, so only the part not taken by the shrink is lifted.
 *
 * The iOS app shrinks the frame and sends the keyboard report separately, in either order. A
 * shrink seen while the report still says no keyboard is therefore held as unexplained. When the
 * keyboard is reported, the shrink is the host's keyboard shrink if it takes the whole keyboard
 * (the host shrinks by exactly the keyboard's height); otherwise it was a layout change, and the
 * smaller size is the closed height, so the whole keyboard is lifted.
 */
export function deviceLayout(
  device: Pick<HostDevice, "insets" | "keyboard"> | undefined,
  frame: FrameSize,
  closed: ClosedFrame,
): DeviceLayout {
  const keyboard = Math.max(0, device?.keyboard ?? 0);
  const sameWidth = (size: FrameSize | null) => (size?.width === frame.width ? size : null);
  const tallest = sameWidth(closed.tallest);
  if (keyboard === 0) {
    return {
      insetBottom: Math.max(0, device?.insets.bottom ?? 0),
      keyboard: 0,
      closed: {
        tallest: tallest && tallest.height > frame.height ? tallest : frame,
        latest: frame,
      },
    };
  }
  const latest = sameWidth(closed.latest) ?? tallest;
  const unexplained = tallest && latest ? tallest.height - latest.height : 0;
  // A rotation with the keyboard up leaves no comparable height, so the whole report is lifted.
  const reference = unexplained >= keyboard - SHRINK_TOLERANCE ? tallest : latest;
  const shrunk = reference ? Math.max(0, reference.height - frame.height) : 0;
  // The keyboard covers the home indicator, so it needs no room of its own.
  return {
    insetBottom: 0,
    keyboard: Math.max(0, keyboard - shrunk),
    closed: { tallest: reference, latest: reference },
  };
}

const TEXT_ENTRY = "input, textarea, [contenteditable]:not([contenteditable='false'])";

/** Writes the host's device metrics as root CSS variables and keeps them current on resize. */
export function mountDevice() {
  const root = document.documentElement;
  let device: HostDevice | undefined;
  let layout: DeviceLayout = {
    insetBottom: 0,
    keyboard: 0,
    closed: { tallest: null, latest: null },
  };
  function apply() {
    const previous = layout.keyboard;
    layout = deviceLayout(
      device,
      { width: window.innerWidth, height: window.innerHeight },
      layout.closed,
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
