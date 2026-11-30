---
title: Localization
summary: Which languages the card and the integration support.
---

# Localization

Pawsistant has 2 sets of translations.

## Card

The card takes the language of Home Assistant. These languages are supported:

| Code | Language |
| --- | --- |
| `en` | English |
| `ar` | Arabic |
| `de` | German |
| `es` | Spanish |
| `fr` | French |
| `hi` | Hindi |
| `it` | Italian |
| `ja` | Japanese |
| `ko` | Korean |
| `nl` | Dutch |
| `pl` | Polish |
| `pt-BR` | Brazilian Portuguese |
| `ru` | Russian |
| `sv` | Swedish |
| `tr` | Turkish |
| `zh-Hans` | Simplified Chinese |

A language that has a region falls back to its base language. A language such as `de-DE` uses
`de`. Any other language uses English.

The card translates the names of the 14 built-in event types for display. A custom event
type keeps the name that you gave it.

## Integration

The setup flow, the options and the descriptions of the services are in
`custom_components/pawsistant/translations/`. It has the same languages as the card, and a
short `en-GB` file for the British spelling of a few words. `strings.json` is the English
source.

## Help with a translation

To add or fix a translation, change the file of the language. The tests check that each
file has the same keys as the English file, and the same `{placeholder}` tokens.
