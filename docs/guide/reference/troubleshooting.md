---
title: Troubleshooting
summary: What to check if the card does not show, and how to read the diagnostics.
---

# Troubleshooting

## The card does not show

The most common cause is the Overview dashboard of Home Assistant 2026. That dashboard is
the `home` panel at `/home/overview`. It is not a Lovelace dashboard, and it loads no custom
card. The card is not in its editor. A new install can also have no Lovelace dashboard.

1. Open **Settings**, **Dashboards**, and select **Add dashboard**. Choose **New dashboard
   from scratch**.
2. Open the dashboard and select the pencil icon, then **Add card**.
3. Search for **Pawsistant**.

## The card is not in the list

Download the diagnostics from **Settings**, **Devices & services**, **Pawsistant**, the 3-dot
menu, **Download diagnostics**. Find the block `card_registration`.

| Value | Meaning |
| --- | --- |
| `resource_registered: true` and `card_file_exists: true` | The card is installed and served. You are probably on a dashboard that is not Lovelace |
| `lovelace_dashboards: []` | You have no Lovelace dashboard. Make one |
| `resource_mode: "yaml"` | Your Lovelace is in YAML mode. Pawsistant cannot add the resource. Add it by hand |

For YAML mode, add this to your configuration:

```yaml
lovelace:
  resources:
    - url: /pawsistant/pawsistant-card.js
      type: module
```

Then refresh the browser with Ctrl+Shift+R, or Cmd+Shift+R on a Mac.

## The card says that the pet is unknown

The `dog` field must match the name of a pet. The case does not matter. Use the visual editor
to select the pet from a list.

## A log shows "Not saved yet"

The card shows **Not saved yet** if Home Assistant did not answer in 15 seconds. Select
**Retry**. See [Log an event](../logs/logging.md).

## A new pet has no sensors

If the sensors of a new pet do not appear after the reload that follows, reload the
integration by hand in **Settings**, **Devices & services**, **Pawsistant**.
