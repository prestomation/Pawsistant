---
title: Home Keeper
summary: What Pawsistant does with Home Keeper, if it is installed.
---

# Home Keeper

Pawsistant is a standalone integration. It works with no Home Keeper. If you install
[Home Keeper](https://github.com/prestomation/ha-home-keeper), Pawsistant links to it in 4
ways.

| Link | What it does |
| --- | --- |
| Care schedules | A recurring Home Keeper task for an event type of a pet |
| Supplies | A count in Home Keeper that logs take from. See [Supplies](../logs/supplies.md) |
| Export and import | Home Keeper puts the data of Pawsistant in its export file |
| Companion list | Pawsistant is in the **Companions** section of the Home Keeper settings |

## Care schedules

A care schedule makes a recurring task in Home Keeper for 1 event type of 1 pet, such as a
nail trim or a medicine. The task is on the device of the pet.

1. Open **Settings**, **Devices & services**, **Pawsistant**, **Configure**.
2. Select **Manage care schedules**. This option shows only if Home Keeper is installed.
3. Select **+ Add care schedule**.
4. Choose the pet, the activity and the repeat. A floating repeat counts from the last
   completion, in days, weeks or months. A fixed repeat follows a calendar frequency of
   daily, weekly or monthly.
5. Set the date of the last time. The form fills it with the last log of that type. Leave it
   empty if the activity was not done yet. The task is then due now. For a fixed repeat, the
   date is the first occurrence.

A pet can have 1 care schedule for each event type. To remove a schedule, select its
delete entry in the same dialog. The Home Keeper task is deleted too.

### How the 2 sides stay equal

- A log of the event type marks the Home Keeper task done.
- A completion of the task in Home Keeper adds a log. The log has the note
  `via Home Keeper`.
- A delete of the log removes the completion in Home Keeper. An undo of the completion in
  Home Keeper removes the log.
- An edit of the time of a log moves the completion to the new time.

Pawsistant removes only a log that it made for Home Keeper. It never removes a log that you
made.

### Repair

When Home Keeper has started, Pawsistant checks each care schedule. It makes a task that is
missing again. It removes a log that was made for a completion that no longer exists.

### A new repeat replaces the task

Home Keeper locks the repeat of a task. If you change the repeat of a care schedule,
Pawsistant replaces the task at the next start. The new task keeps the last done date. The
completion history of the old task stays out of the new task, but all logs stay in the
log of the pet. A change of the name of a pet or an activity does not replace the task.

## Supplies

See [Supplies](../logs/supplies.md). Supplies need Home Keeper 0.27.0b5 or newer.

## Export and companion list

See [Import and export](import-export.md). Pawsistant tells Home Keeper that it exists, at
its start and when Home Keeper asks. Then it shows in the **Companions** section of the
Home Keeper settings, with a **Configure** link to the settings of Pawsistant.
