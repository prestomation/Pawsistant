---
title: Event types
summary: The 14 built-in event types, custom types, button metrics and the buttons that a card shows.
---

# Event types

An event type names a kind of event. Each type has a key, a name, an icon, a color and a
button metric. Events store only the key. A change of the name, the icon or the color
applies to all past events.

## Built-in types

| Key | Name | Default metric |
| --- | --- | --- |
| `food` | Food | Count of today |
| `treat` | Treat | Count of today |
| `water` | Water | Count of today |
| `walk` | Walk | Count of today |
| `pee` | Pee | Count of today |
| `poop` | Poop | Count of today |
| `medicine` | Medicine | Days since |
| `weight` | Weight | Last value |
| `vaccine` | Vaccine | Days since |
| `sleep` | Sleep | Count of today |
| `grooming` | Grooming | Count of today |
| `training` | Training | Count of today |
| `teeth` | Teeth | Count of today |
| `sick` | Sick | Count of today |

A built-in type has a name, an icon, a color and a metric that you can change. The
`pawsistant.delete_event_type` service can delete a built-in type. A deleted built-in type is
hidden. Only an administrator can call that service. The options of the integration
refuse to delete a built-in type.

## Custom types

A custom type has a key of 30 characters or fewer. The key can have `a-z`, `0-9` and `_`.
You cannot change the key later. The icon must start with `mdi:` or `hass:`. The color is
a hex color such as `#4CAF50`.

## Button metrics

| Metric | Badge on the button |
| --- | --- |
| `daily_count` | The count of events of today, such as `3 today` |
| `days_since` | The days since the last event, such as `2 days` |
| `hours_since` | The hours since the last event, such as `5 hours` |
| `last_value` | The value of the last event, such as `28.5 lbs` |

A type with the metric `days_since` also gets a sensor for the days since the last event.
Pawsistant creates this sensor when the integration loads.

## Manage the types

You have 3 places to manage event types.

- **The card.** Select the gear button of the card. The panel lists the types. Drag the
  handle to change the order. The eye button shows or hides the button of a type. You can
  add, edit and delete a type here.
- **The options of the integration.** Select **Edit event types**.
- **Services.** Use `pawsistant.add_event_type`, `pawsistant.update_event_type`,
  `pawsistant.delete_event_type` and `pawsistant.set_shown_types`.

![The panel of the event types](../../images/event-types-panel.png)

The shown types and their order are stored for each pet. They are the same on all devices
and dashboards. The `shown_types` option of the card is used only if the pet has none stored.
The button card has its own list of buttons.

![The form of an event type](../../images/event-type-form.png)

## Delete a type

The card asks first. The dialog says that the events already logged stay in the log. It
also says if a link to a supply is removed. The `delete_events` field of the service can
delete the logged events of the type too. A delete of a type removes its care schedules
and their Home Keeper tasks.
