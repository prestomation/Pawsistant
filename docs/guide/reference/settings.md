---
title: Settings
summary: The options of the integration, and where each setting is.
---

# Settings

Pawsistant has no settings that you change in a file. You set it up in the options of the
integration, in the cards and with services.

## Options of the integration

Open **Settings**, **Devices & services**, **Pawsistant**, **Configure**. The dialog lists
your pets and has these actions:

| Action | Result |
| --- | --- |
| Add a pet | Adds a pet. See [Pets](../start/pets.md) |
| Remove a pet | Deletes a pet and all its events |
| Edit event types | Adds, edits or deletes event types. See [Event types](../logs/event-types.md) |
| Manage care schedules | Manages the Home Keeper tasks. It shows only if Home Keeper is installed |
| Done | Closes the dialog |

The integration allows 1 config entry. To add more pets, use **Add a pet** or the
`pawsistant.add_dog` service.

## Settings in the cards

| Setting | Where |
| --- | --- |
| Weight unit | `weight_unit` in the card or in the button card |
| Buttons of a pet | The gear panel of the card, or `pawsistant.set_shown_types` |
| Buttons per row | `buttons_per_row` in the card or in the button card |
| Event types and supplies | The gear panel of the card |

## Fixed values

- The coordinator refreshes every 5 minutes.
- Pawsistant removes events that are older than 3 years, except weight, medicine and
  vaccine events. It checks once a day.
- The card shows at most 12 buttons.
