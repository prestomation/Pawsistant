---
title: Upgrade
summary: How to update Pawsistant and what to do if the card looks old.
---

# Upgrade

## Update with Marketplace

1. Go to **Settings** > **Marketplace** and open **Pawsistant**.
2. Update it. To get a beta version, first turn on **Include pre-releases** in the ⋮ menu.
3. Restart Home Assistant.

With Home Assistant before 2026.11, update it in HACS:
[open it in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=prestomation&repository=pawsistant&category=integration).

Read the release notes before you update. They are on the **Release Notes** page of this site.

## Update by hand

1. Replace the `custom_components/pawsistant/` directory with the new version.
2. Restart Home Assistant.

## The card

At each start, Pawsistant updates the Lovelace resource of the card. The URL has the version
of the card, so the browser loads the new file. If a dashboard still shows an old card,
refresh the page with Ctrl+Shift+R, or Cmd+Shift+R on a Mac.

If your Lovelace is in YAML mode, Pawsistant cannot update the resource. See
[Troubleshooting](troubleshooting.md).

## Your data

Your data stays in `.storage/pawsistant` and `.storage/pawsistant_events_YYYY`. An update
keeps it. An old storage file with all events in 1 list is moved to the year files at
the first start.

To keep a copy before an update, call `pawsistant.export_data`, or make a backup of Home
Assistant.

## Remove Pawsistant

If you remove the integration, a counted appliance `Pet supplies` stays in Home Keeper with
your counts. An empty one is deleted.
