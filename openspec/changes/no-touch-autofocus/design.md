# Design

## Touch signal

rc.2's SDK already delivers `ready.device` (`pointer`, `formFactor`). `applyDevice` runs in the
controller's ready handler and records touch as `pointer === "coarse" || formFactor === "phone"`.
There is no `matchMedia("(pointer: coarse)")` fallback: hosts that can show the panel on a phone
send the report, and treating a host without it as non-touch keeps rc.2's behaviour there.

## One focus rule

`autoFocus(target)` in `src/panel/device.ts` returns whether the target holds focus afterwards. On
touch it refuses text inputs, textareas and content-editable elements. If the target already has
focus, it does nothing and returns true, so the keyboard is never closed and reopened. Callers
choose the non-text fallback:

| Path                         | Keyboard or mouse (rc.2)        | Touch                                         |
| ---------------------------- | ------------------------------- | --------------------------------------------- |
| Delete succeeds              | Search                          | Project and specs button                      |
| Back, card gone              | Search                          | Project and specs button                      |
| Back, card shown             | Card                            | Card (unchanged)                              |
| New change opens             | Name field (native `showModal`) | Cancel (`autofocus`)                          |
| Label chip or suggestion tap | Label input                     | Label box (`tabIndex = -1`, set on first use) |
| Goal or label save           | Field                           | No move                                       |

The Project and specs button is already the board's focus landmark when the project page closes.
Fork 4cf7b0c used New change instead; matching the existing landmark keeps one board target.

## Label editor

The label editor saves when focus leaves the box. On touch, if a chip tap left focus outside the
box, nothing would trigger that save. Focusing the box itself keeps the save-on-leave contract
without the keyboard. Only the touch path sets `tabIndex`, so desktop clicks on the box padding
still blur the input as in rc.2.

Removing a chip disposes its button, which detaches the badge that was the click target. The box's
click handler then tested `target.closest("button")`, missed the button and focused the input. The
handler now checks the path recorded when the event was dispatched (`composedPath()`).
