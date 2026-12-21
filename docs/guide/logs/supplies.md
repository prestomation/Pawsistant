---
title: Supplies
summary: How an event type takes stock from a supply that Home Keeper counts.
---

# Supplies

An event type can use a supply. A supply is a thing that a log uses up, such as a roll of
poop bags or a tablet of medicine. Each log of the type takes a set amount off the count.
This feature needs Home Keeper 0.27.0b5 or newer.

Home Keeper keeps the count, the reorder point and the Buy task. When the count reaches
the reorder point, Home Keeper adds a Buy task to your shopping list. When you tick the
task at the store, Home Keeper adds the pack size to the count.

## Set a supply

1. Select the gear button of the card.
2. Edit the event type, or add a new one.
3. In the **Uses a supply** section, fill in the fields.

| Field | Meaning |
| --- | --- |
| Supply | The name of the supply, such as `Poop bag rolls` |
| Amount per log | The amount that 1 log takes |
| In stock now | The count now |
| Reorder at | The count at which Home Keeper adds a Buy task |
| Unit | What the count is in, such as `roll` |
| Pack size | The amount that a tick of the Buy task adds |

To stop using a supply, clear the **Supply** field. The card asks first.

The same fields are in the `supply` field of `pawsistant.add_event_type` and
`pawsistant.update_event_type`. Use `pawsistant.update_supply` to change the count, the
reorder point, the unit or the pack size later.

## Examples

- **Poop bag rolls.** Add a custom type **Roll** with the supply `Poop bag rolls` and 1
  for each log. Log **Roll** when you put a new roll on the leash, and the count of poop
  logs stays the same.
- **Medicine.** Add a custom type for each medicine, such as `carprofen`, with the supply
  `Carprofen 75 mg` and 1 tablet for each log. The type can keep a care schedule.

## What the card shows

- A button that uses a supply has the count in its corner. The badge is amber at the
  reorder point and red at 0.
- The log form shows what the log takes and what is left.
- After a log, a message shows the count that is left. **Undo** reverses the log. A second
  line says when Home Keeper added a Buy task.
- The package button in the header opens **Supplies**. There you can correct a count with
  the minus and plus buttons, or add a pack.

## Where the supplies are in Home Keeper

Pawsistant makes 1 appliance in Home Keeper with the name `Pet supplies`. Each supply is a
part of it. Pawsistant owns the name of the appliance and the list of parts. You own the
counts.

If a pet has a care schedule for the type, Home Keeper takes the stock when the task is
completed, from Pawsistant or from Home Keeper. It gives the stock back on an undo. If
there is no care schedule, Pawsistant takes the stock at the log and gives it back when
you delete the event.

In Home Keeper 0.35.0 or newer you can link more parts to the task, such as pill pockets.
Pawsistant changes only the link that it made.

A task can still take an old supply if you cleared it before you updated Pawsistant. Then
remove that part from the task in Home Keeper.

If you remove Pawsistant, the appliance stays in Home Keeper with your counts.
