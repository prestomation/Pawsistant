---
title: The card
summary: The Pawsistant card, its options and its visual editor.
---

# The card

The Pawsistant card shows the log buttons and the event log of 1 pet. Pawsistant adds the
card to Home Assistant when the integration loads. You add the card to a dashboard.

```yaml
type: custom:pawsistant-card
dog: Sharky
```

![The card with the buttons and the event log](../../images/card-overview.png)

## What the card shows

- The name of the pet.
- A button for each shown event type, with its metric badge.
- The gear button. It opens the panel of the event types. See
  [Event types](../logs/event-types.md).
- The package button, if an event type uses a supply. See [Supplies](../logs/supplies.md).
- The event log, newest first. It loads more rows when you scroll to its end.

To log, edit or delete an event, see [Log an event](../logs/logging.md).

## Options

| Key | Default | Meaning |
| --- | --- | --- |
| `dog` | none | The name of the pet. This key is required |
| `shown_types` | `poop`, `pee`, `medicine`, `sick`, `weight` | The event types to show as buttons, in order. The card uses it only if the pet has no stored shown types. The card shows at most 12 buttons |
| `weight_unit` | `lbs` | The unit of the weight. `lbs` or `kg` |
| `buttons_per_row` | automatic | Buttons in each row. From 2 to 6 |
| `timeline_entity` | found by the card | The entity id of the recent timeline sensor |
| `pee_count_entity` | found by the card | The entity id of the daily pee count sensor |
| `poop_count_entity` | found by the card | The entity id of the daily poop count sensor |
| `medicine_days_entity` | found by the card | The entity id of the days since medicine sensor |
| `weight_entity` | found by the card | The entity id of the weight sensor |

The card finds the sensors of a pet by the `dog` attribute of the sensors. It does not
build an entity id from the name. If you rename an entity, the card still works. An
`*_entity` option takes priority.

## Visual editor

The editor has 2 fields: the pet and the weight unit. If Home Assistant has no pets yet,
you can type a name.

![The visual editor of the card](../../images/card-editor.png)

## The card does not show

See [Troubleshooting](../reference/troubleshooting.md).
