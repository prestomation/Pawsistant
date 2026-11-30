---
title: Pets
summary: How to add, list and remove pets.
---

# Pets

Each pet has a name and an animal type. The name must be unique. The breed and the
birth date are optional. The animal type is `Dog` by default. Pawsistant uses the animal
type in the names of the sensors and in the labels of the card.

Each pet is 1 device in Home Assistant. The sensors of the pet belong to that device.

## Add a pet

You can add a pet in 2 ways.

- Open **Settings**, **Devices & services**, **Pawsistant**, **Configure**, then select
  **Add a pet**.
- Call the `pawsistant.add_dog` service. See [Services](../automation/services.md).

Pawsistant reloads after it adds a pet. Then the sensors of the new pet appear.

## Remove a pet

Removing a pet deletes all its events. This cannot be undone.

- Open **Settings**, **Devices & services**, **Pawsistant**, **Configure**, then select
  **Remove a pet**.
- Or call the `pawsistant.remove_dog` service. Only an administrator can call it.

Pawsistant also removes the sensors of the pet. It removes the care schedules of the pet
and their Home Keeper tasks.

## Name of a pet in a card

A card finds the sensors of a pet by the name of the pet. The `dog` field of the card must
match that name. The visual editor of the card shows the names of your pets in a list.
