---
title: Overview
summary: What Pawsistant records and which parts it has.
---

# Overview

Pawsistant records the events of a pet in Home Assistant. An event is an item such as a
walk, a meal, a medicine or a weight. Pawsistant stores all events in the `.storage`
directory of Home Assistant. It uses no cloud account and no token.

## Parts

| Part | What it does |
| --- | --- |
| Events | Each event has a pet, a type, a time, a note and an optional value |
| Event types | 14 built-in types. The user can edit them and add custom types |
| Sensors | The last event, the daily counts, the weight and the days since a medicine |
| Card | The log buttons, the stats and the event log of 1 pet |
| Button card | Quick-log buttons for 1 pet, with an optional event log popup |
| Services | Each data action is a service of Home Assistant |
| Home Keeper | Care schedules and supplies, if Home Keeper is installed |

## Pets

Pawsistant supports more than 1 pet, and each pet has a name and an animal type. The
animal type is `Dog` by default. Each pet is 1 device in Home Assistant.

## Time

Daily counts use the time zone of Home Assistant. A count starts again at midnight of
that time zone.

## Retention

Pawsistant keeps weight, medicine and vaccine events for good. It removes other events
that are older than 3 years.

## Next steps

- [Install Pawsistant](installation.md) and add the first pet.
