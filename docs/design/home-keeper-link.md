---
title: Home Keeper link
summary: How Pawsistant works with Home Keeper for care schedules, supplies, export and discovery.
implements:
  - custom_components/pawsistant/care_link.py
  - custom_components/pawsistant/supply_link.py
  - custom_components/pawsistant/supplies.py
related: [architecture, data-model]
source_hash: 92c650f4e35c
---

# Home Keeper link

Pawsistant is a standalone integration. It does not need Home Keeper. If Home Keeper is
installed, Pawsistant uses its public services and events for 4 things: care schedules,
supplies, the combined export and the companion list.

## Goals

- **G1.** Without Home Keeper, every function of the link does nothing and raises no error.
- **G2.** Care schedules act as 1 button: a log marks the task done, and a completion in
  Home Keeper adds a log.
- **G3.** An undo goes both ways. A delete of a log removes the completion, and an undo of a
  completion removes the log.
- **G4.** Pawsistant changes only what it made. It never deletes a log that the user made.
- **G5.** The user owns every count of a supply. Pawsistant owns the appliance name and parts.
- **G6.** All Home Keeper calls are in `care_link.py` and `supply_link.py`.

## Non-goals

- Home Keeper tasks that have no event type in Pawsistant.
- A copy of the Home Keeper task data in the Pawsistant store, except the task id.

## Design

### Care schedules

The user adds a care schedule in the options flow, for a pet and an event type.
The recurrence is floating or fixed. Floating repeats after each completion, in days,
weeks or months. Fixed repeats on a calendar frequency from an anchor.
`create_task` makes the Home Keeper task on the device of the pet.
The schedule stores the `task_id`.

- A log of the type calls `complete_task` with the origin marker `pawsistant`.
- Home Keeper fires `home_keeper_task_completed`. Pawsistant adds a log with the note
  `via Home Keeper`. It ignores an event that has its own origin marker.
- A delete of a log calls `delete_completion`. The event `home_keeper_task_uncompleted`
  removes the matching log. Both sides find a completion by its timestamp.
- An edit of the time of a log completes the task at the new time, then removes the old
  completion.

### Reconcile

At startup, after Home Keeper has started, `reconcile` makes a missing task again. It
replaces a task whose cadence changed, and the new task keeps the last done date. It
removes a mirror log that has no completion. A mirror log is a log with the mirror note.

### Supplies

An event type can use a supply. Pawsistant keeps 1 appliance, `Pet supplies`, in Home
Keeper. Each supply is a part of it. Home Keeper holds the count, the reorder point and
the Buy task.

- With a care schedule, Home Keeper draws the stock when the task is completed. For this,
  `sync_links` links the task to the part with `set_task_consumable`.
- The store records each link that Pawsistant makes, in `supply_links`. Pawsistant changes
  only a link that is on record. The user can add other parts to the task, and they stay.
- Home Keeper 0.35.0 and newer keep the links of a task in the list `source.parts`. An older
  one keeps 1 link in `source.part`. There, a link of the user stays, the supply gets no
  link, and the log shows a warning.
- Without one, the `log_event` handler calls `adjust_part_stock` and saves the applied
  amount in `supply_draw` of the event.
- A delete of the event, or an undo, gives the stock back.
- A removal of Pawsistant hands the appliance to the user with its counts.
- The card reads the count from the spares `number` entity of Home Keeper.

### Export and discovery

Home Keeper calls `export_data` and `import_data` for its combined export. Pawsistant
announces itself with `register_companion`, at setup and when Home Keeper asks.

## Trade-offs

- A new cadence replaces the task. Home Keeper locks the cadence, so the old completion
  history stays in Home Keeper only.
- The link relies on service names and events of Home Keeper. A change in Home Keeper can
  break it, and the guarded calls then do nothing.

## One-way doors

- The origin marker `pawsistant` and the source namespace `pawsistant`.
- The appliance name `Pet supplies` and its role `supplies`.
- The mirror note `via Home Keeper`.
- The `supply_links` key of the store: the part that Pawsistant linked to each task.
