---
title: Services
summary: Each service of Pawsistant, its fields and which services need an administrator.
---

# Services

Pawsistant has 14 services. Each service is in the `pawsistant` domain. A call from an
automation, a script or another integration has no user. Home Assistant trusts such a call,
so it can use an administrator service.

These services are for administrators: `remove_dog`, `import_events`, `export_data`,
`import_data` and `delete_event_type`. A call from a user who is not an administrator fails.

## Events

### `pawsistant.log_event`

Logs an event. It returns `{event_id}` if you ask for a response.

| Field | Required | Meaning |
| --- | --- | --- |
| `dog` | yes | The name of the pet. The case does not matter |
| `event_type` | yes | The key of the event type |
| `note` | no | A note |
| `value` | no | A number. Use it for a weight, in pounds |
| `timestamp` | no | An ISO 8601 time, for a backdated event. The default is now |

If the pet is not found, the service writes an error to the log and returns nothing.

### `pawsistant.update_event`

Changes a logged event. Only the fields that you give are changed. You cannot change the
event type.

| Field | Required | Meaning |
| --- | --- | --- |
| `event_id` | yes | The id of the event |
| `timestamp` | no | A new ISO 8601 time |
| `note` | no | A new note |
| `value` | no | A new number |

### `pawsistant.delete_event`

Deletes an event. The field `event_id` is required. The id is in the attributes of the
Most Recent sensors, and in the response of `list_events`.

### `pawsistant.list_events`

Returns the events of a pet as a response. You must use `response_variable`.

| Field | Required | Meaning |
| --- | --- | --- |
| `dog` | yes | The name of the pet |
| `event_type` | no | Returns only this type |
| `days` | no | How many days back. The default is 7. The maximum is 3650 |

The response has `dog`, `event_type`, `days` and `events`.

### `pawsistant.import_events`

Adds many events from a list. Administrator only. Each event needs `dog_id`, `event_type`
and `timestamp`. An event whose `id` exists is skipped. For a full backup, use
[`import_data`](../reference/import-export.md).

## Pets

### `pawsistant.add_dog`

Adds a pet. Pawsistant then reloads, and the sensors of the pet appear.

| Field | Required | Meaning |
| --- | --- | --- |
| `name` | yes | The name. It must be unique |
| `breed` | no | The breed |
| `birth_date` | no | The birth date, `YYYY-MM-DD` |
| `species` | no | The animal type. The default is `Dog` |

### `pawsistant.remove_dog`

Removes a pet and all its events. Administrator only. The field `dog` is the name.

## Event types

| Service | Fields | Meaning |
| --- | --- | --- |
| `pawsistant.add_event_type` | `event_type`, `name`, `icon`, `color` are required. `metric` and `supply` are optional | Adds a custom type |
| `pawsistant.update_event_type` | `event_type` is required. `name`, `icon`, `color`, `metric` and `supply` are optional | Changes a type. Only the fields that you give are changed |
| `pawsistant.delete_event_type` | `event_type` is required. `delete_events` is optional | Deletes a type. Administrator only |
| `pawsistant.set_shown_types` | `dog`, `shown_types` | Sets the buttons of a pet and their order |

The metric is `daily_count`, `days_since`, `last_value` or `hours_since`. The icon must start
with `mdi:` or `hass:`. The color is a hex color such as `#4CAF50`.

The `supply` field is an object, for example `{"name": "Poop bag rolls", "amount": 1}`.
Set it to `null` to stop using a supply. See [Supplies](../logs/supplies.md).

## Supplies

### `pawsistant.update_supply`

Changes the supply that an event type uses.

| Field | Required | Meaning |
| --- | --- | --- |
| `event_type` | yes | The type that uses the supply |
| `stock` | no | The count now |
| `reorder_at` | no | The count at which Home Keeper adds a Buy task |
| `unit` | no | What the count is in |
| `pack_size` | no | The amount that a tick of the Buy task adds |

## Export and import

`pawsistant.export_data` and `pawsistant.import_data` are described in
[Import and export](../reference/import-export.md). Both are for administrators.
