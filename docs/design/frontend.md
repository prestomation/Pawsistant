---
title: Frontend
summary: The 2 dashboard cards, their editors and the shared modules that make the card bundle.
implements:
  - custom_components/pawsistant/frontend/src/**/*.ts
related: [architecture, data-model, home-keeper-link]
source_hash: 227f55b3ebf6
---

# Frontend

The frontend is TypeScript in `custom_components/pawsistant/frontend/src`. Rollup builds
it into 1 bundle, `pawsistant-card.js`. CI builds the bundle, and git ignores it. The
integration serves the bundle at `/pawsistant/pawsistant-card.js`.

## Goals

- **G1.** The card never builds an entity id from a pet name. It finds the entities of a pet by
  the `dog` attribute, and an `*_entity` option of the config wins.
- **G2.** The cards write only through the services of the integration.
- **G3.** Every user text goes through the `T` function, so each locale can translate it.
- **G4.** Every delete asks first. The 1 dialog names the item.
- **G5.** A log that Home Assistant has not saved is visible and can be retried.
- **G6.** User content is escaped before it enters `innerHTML`.
- **G7.** The card uses the CSS variables of Home Assistant, so a theme and a dark mode work.

## Non-goals

- A card that works outside Home Assistant.
- A framework. The modules have no runtime dependency.
- A translation of the names of custom event types.

## Design

### Cards

| Element | Role |
| --- | --- |
| `pawsistant-card` | The log buttons, the stats, the event log and the event type panel |
| `pawsistant-button-card` | Quick-log buttons for 1 pet, with an optional event log popup |
| `pawsistant-card-editor`, `pawsistant-button-card-editor` | The visual editors |

Both cards register in the card picker. The stub config binds to the first pet. The main
card config has `dog`, `weight_unit`, `buttons_per_row`, `shown_types` and the entity
overrides. The button card config has `dog`, `buttons`, `show_title`, `show_event_log`,
`weight_unit` and `buttons_per_row`.

### Data and writes

- The sensors give the registry, the metrics and the shown types as attributes.
- The event log reads a page of events with the websocket command `pawsistant/get_events`.
  It loads more when the user scrolls.
- A tap or a hold calls `log_event`. The forms call `log_event` and `update_event`. A
  delete calls `delete_event`. The event type panel calls the event type services.
- A tap that fails does not vanish. `pending.ts` keeps an in-memory entry that is
  saving, failed or saved. A failed entry has Retry and Discard. Retry first reads the log,
  so a lost reply makes no second event. Discard asks first, in the delete dialog. If a send
  is still open and its answer comes later, the card removes the event that it made.

### Shared modules

| Module | Role |
| --- | --- |
| `registry.ts` | Built-in fallback types, and the registry built from the sensors |
| `metrics.ts` | The badge on each button for a metric |
| `forms.ts`, `standalone-forms.ts`, `form-fields.ts` | The log, weight and edit forms |
| `time-chooser.ts` | The minutes-ago slider and the date and time input. A future time is refused |
| `timeline-render.ts`, `standalone-timeline.ts` | The event rows and the popup log |
| `confirm-dialog.ts`, `confirm-texts.ts` | The dialog for a delete or a Discard, and its texts |
| `supply.ts` | The stock badge, the stock line, the toast and the Supplies dialog |
| `interactions.ts` | Tap, hold, cooldown and the haptic event |
| `i18n/` | `en.ts` is the typed source. Each locale is a dictionary of the same keys |

A hold of the button logs at once, and a tap opens the form. The card sends a haptic
event, which the Companion app turns into device haptics.

### Language

`setLang` takes the language of Home Assistant. A built-in event type shows its
translated label. A custom type keeps its own name. A test fails if a locale has a
different key set from `en.ts`.

## Trade-offs

- The main card is large. It owns the event type panel, so the 2 cards do not share it.
- The standalone modules copy the form logic of the main card, with no card instance.
- The weight is in pounds in the store. The card converts it for a kilogram display.

## One-way doors

- The element names `pawsistant-card` and `pawsistant-button-card`.
- The card config keys listed above.
- The attribute `dog` that the card uses to find entities.
