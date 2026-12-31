---
title: Installation
summary: How to install Pawsistant, add the first pet and add the card to a dashboard.
---

# Installation

Pawsistant needs Home Assistant 2025.1 or newer.

## Install with Marketplace

Pawsistant is in the default list of Home Assistant Marketplace.

1. Go to **Settings** > **Marketplace** and search for **Pawsistant**, or
   [open it in Marketplace](https://my.home-assistant.io/redirect/hacs_repository/?owner=prestomation&repository=pawsistant&category=integration).
2. Install it.
3. Restart Home Assistant.

With Home Assistant before 2026.11, use HACS: the same link opens it there.

## Install by hand

1. Copy the `custom_components/pawsistant/` directory into the `custom_components/`
   directory of your Home Assistant configuration.
2. Restart Home Assistant.

## Add the first pet

1. Go to **Settings**, **Devices & services**, **Add integration**.
2. Search for **Pawsistant**.
3. Enter the name of the pet. The name is required.
4. Enter the breed and the birth date, if you want. The birth date format is `YYYY-MM-DD`.
5. Change the animal type if the pet is not a dog.

Home Assistant creates the sensors of the pet. Pawsistant also adds the card as a
Lovelace resource. To add more pets, use the options of the integration or the
`pawsistant.add_dog` service.

## Add the card

The card works in a Lovelace dashboard. It does not work in the Overview dashboard that
Home Assistant 2026 shows by default, because that dashboard loads no custom cards.

1. Go to **Settings**, **Dashboards**, and create a dashboard, or open an existing one.
2. Select the pencil icon, then **Add card**.
3. Search for **Pawsistant** and select the card.
