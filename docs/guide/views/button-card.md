---
title: The button card
summary: The Pawsistant button card, its options and its visual editor.
---

# The button card

The button card puts quick-log buttons for 1 pet anywhere on a dashboard. 1 card can have
many buttons.

```yaml
type: custom:pawsistant-button-card
dog: Sharky
buttons:
  - event_type: poop
  - event_type: pee
  - event_type: medicine
show_event_log: true
buttons_per_row: 3
```

Tap a button to open the log form. Hold a button for half a second to log at once. A hold
gives haptic feedback in the Home Assistant Companion app. See
[Log an event](../logs/logging.md).

![The button card with 3 buttons](../../images/button-card.png)

## Options

| Key | Default | Meaning |
| --- | --- | --- |
| `dog` | none | The name of the pet. This key is required |
| `buttons` | none | A list of buttons, each with an `event_type`. At least 1 is required |
| `show_title` | `true` | Shows the name of the pet |
| `show_event_log` | `false` | Shows the event log button |
| `weight_unit` | `lbs` | The unit of the weight. `lbs` or `kg` |
| `buttons_per_row` | `3` | Buttons in each row. From 2 to 6 |

The older key `event_type` still works. The card turns it into a list with 1 button.

## Event log popup

If `show_event_log` is `true`, the header has a log button. It opens a popup with the
event log of the pet. The popup has the same edit and delete buttons as the card, and the
same pending entries.

![The event log popup of the button card](../../images/event-log-popup.png)

If an event type uses a supply, the header also has the package button. See
[Supplies](../logs/supplies.md).

## Visual editor

The editor has these fields:

- The pet.
- The weight unit.
- The list of buttons. You can add, remove and reorder the buttons.
- **Show pet name**.
- **Show event log button**.
- **Buttons per row**, from 2 to 6.

![The visual editor of the button card](../../images/button-card-editor.png)
