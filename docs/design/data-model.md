---
title: Data model
summary: The storage files of Pawsistant, the records in them, and the export and import.
implements:
  - custom_components/pawsistant/store.py
  - custom_components/pawsistant/import_export.py
related: [architecture, home-keeper-link]
source_hash: f10a5539e089
---

# Data model

Pawsistant keeps its data in the `.storage` directory of Home Assistant. Only
`PawsistantStore` writes to it. Events are in 1 file for each calendar year.

## Goals

- **G1.** A routine read touches only the file of the current year and the year before.
- **G2.** Each record is a plain dictionary, and a sensor function reads a list of them.
- **G3.** Display data of an event type is not in the events. A rename of a type changes every
  past event with no data change.
- **G4.** Weight, medicine and vaccine events stay for good. Other events are pruned.
- **G5.** An export and an import of the same file twice make no duplicate.
- **G6.** The import and export code has no Home Assistant import, so a test runs it alone.

## Non-goals

- A database, a cloud copy or a sync of 2 installs. The import never deletes.
- A history of the edits of an event.

## Design

### Files

| File | Content |
| --- | --- |
| `.storage/pawsistant` | Pets, the known years, the event type overrides, the button metrics, the care schedules, the shown types and the links from tasks to supplies |
| `.storage/pawsistant_events_YYYY` | The events of 1 year, newest first |

The store loads the current year and the year before at setup. It loads an older year
when a query needs it. A store with a flat list of events is moved to year files at the
first load.

### Records

| Record | Keys |
| --- | --- |
| Pet | `name`, `breed`, `birth_date`, `species`. The key is a generated id |
| Event | `id`, `dog_id`, `event_type`, `timestamp`, `note`. Also `value` for a number |
| Care schedule | `dog_id`, `event_type`, the recurrence, an anchor and the Home Keeper `task_id` |
| Event type override | `name`, `icon`, `color` and an optional supply. `null` marks a deleted built-in type |

- The store keeps the timestamp as an ISO 8601 string with an offset.
- The value of a weight is always in pounds. The card converts it for display.
- An event can have a `supply_draw` key. It holds what Home Keeper took, so a delete of
  the event gives the same amount back.
- `supply_links` maps a Home Keeper task id to the part that Pawsistant linked to it. The
  export leaves it out, because the ids are valid on 1 install only.
- The shown types of a pet are in the meta file, under `shown_types_` and the pet name.

### Event type registry

The 14 built-in types are in `const.py`. The store holds only the overrides. The
registry is the built-in types, with the overrides on top. A custom type has a key of 30
characters or fewer, with `a-z`, `0-9` and `_`. The button metric of a type is 1 of
`daily_count`, `days_since`, `last_value` and `hours_since`.

### Retention

The coordinator prunes once a day. It removes an event that is older than 1095 days and
that is not a weight, a medicine or a vaccine. A year file is pruned alone.

### Export and import

`build_export` makes 1 document from a snapshot of the store. `plan_import` compares a
document with a snapshot and returns a plan with the report and every write. The store
writes a plan only if it has no error.

- The import finds the stored record of a pet by id, then by name. It finds a care
  schedule by id, then by pet and type. An event has to match by id.
- A record that is not in the document stays.
- A document with a format number higher than the code is refused.
- A care schedule is exported with no `task_id`. The Home Keeper link makes the task again.
- The shown types are keyed by pet id in the document.

## Trade-offs

- Year files keep reads small. A query over many years loads many files.
- The key of the shown types of a pet comes from the pet name, not from the pet id.
- Retention is fixed at 1095 days. A setting for it is not built.

## One-way doors

- The storage keys `pawsistant` and `pawsistant_events_YYYY`, and the event keys.
- The export format number 1, and the keys of the document.
- The metric names and the key rules of an event type.
