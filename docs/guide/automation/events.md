---
title: Events and entities
summary: The event that Pawsistant fires, the events that it listens to, and the websocket command.
---

# Events and entities

## Event that Pawsistant fires

| Event | When | Data |
| --- | --- | --- |
| `pawsistant_data_imported` | After an `import_data` call that wrote data | `counts` |

A dry run does not fire the event. A log or a delete fires no event of its own. To react to
a log, trigger on the state of a Pawsistant sensor.

## Events that Pawsistant listens to

If Home Keeper is installed, Pawsistant listens to these events of Home Keeper:

- `home_keeper_task_completed`
- `home_keeper_task_uncompleted`
- `home_keeper_register_companions`

See [Home Keeper](../reference/home-keeper.md).

## Websocket command

The card uses the websocket command `pawsistant/get_events` to read a page of events.

| Field | Meaning |
| --- | --- |
| `dog_id` | The id of the pet. It is required |
| `offset` | The first row. The default is 0 |
| `limit` | The number of rows. From 1 to 500. The default is 50 |
| `event_type` | Returns only this type |

The result has `events` and `total`. A row has `type`, `time`, `day`, `date`, `iso`,
`note`, `event_id` and, for a number, `value`.

## Use the sensors in automations

- Trigger on the state of a Most Recent sensor to react to a log.
- Use a Days Since sensor for a reminder. See [Examples](examples.md).
- Use `pawsistant.list_events` with `response_variable` to read events.
