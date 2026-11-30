---
title: Sensors
summary: The sensors of each pet and their attributes.
---

# Sensors

Each pet is 1 device. The sensors of a pet are below. The entity id of each sensor
starts with the name of the pet, for example `sensor.sharky_most_recent_pee`. The
`unique_id` of a sensor comes from the id of the pet, so a rename keeps its history.

| Sensor | State |
| --- | --- |
| Most Recent `<Type>` | The time of the last event of that type |
| Daily `<Type>` Count | The count of events of that type today |
| Weight | The last weight, in pounds |
| Days Since `<Type>` | The days since the last event, for each type with the metric `days_since` |
| Recent Timeline | The count of events in the last 24 hours |

## Types that have sensors

- **Most Recent**: food, treat, walk, pee, poop, water, sleep, teeth, grooming, training,
  medicine, vaccine and sick.
- **Daily Count**: food, treat, walk, pee, poop and water. The count starts again at
  midnight of the time zone of Home Assistant.
- **Days Since**: medicine and vaccine, and each type for which you set the metric.

A custom type has no Most Recent sensor and no Daily Count sensor. It has a Days Since
sensor if its metric is `days_since`. The recent timeline sensor shows all types.

## Attributes

Every sensor has these attributes:

| Attribute | Meaning |
| --- | --- |
| `dog` | The name of the pet |
| `dog_id` | The id of the pet |
| `species` | The animal type |
| `event_types` | The registry of the event types |
| `button_metrics` | The metric of each event type |
| `shown_types` | The shown types, if you set them |

A Most Recent sensor has `event_id`, and `note` and `value` if the last event has them.
A Days Since sensor has `event_id` and `note`. The Recent Timeline sensor has `events`, a list of the events of
the last 24 hours. It also has `daily_counts`, `days_since` and `last_event_ts`, each keyed
by event type.

## Diagnostics

**Settings**, **Devices & services**, **Pawsistant**, **Download diagnostics** gives a
file with the number of pets, the counts of events, the states of the sensors, the sizes
of the storage files and the state of the card registration. It has no credentials.
