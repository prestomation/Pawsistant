# Pawsistant 🐾

[![Integration Usage][integration-usage-shield]][integration-usage]
[![GitHub Downloads][downloads-shield]][releases]
[![GitHub Latest Downloads][downloads-latest-shield]][releases]
[![GitHub Release][releases-shield]][releases]
[![GitHub Release Date][release-date-shield]][releases]
[![GitHub Activity][commits-shield]][commits]
[![Coverage][coverage-shield]][coverage]
[![License][license-shield]](LICENSE)
[![hacs][hacsbadge]][hacs]
![Project Maintenance][maintenance-shield]
[![ko-fi][kofi-shield]][kofi]
[![Tests][tests-shield]][tests]
[![Lint][lint-shield]][lint]
[![HACS Validation][hacs-validation-shield]][hacs-validation]
[![HA Version][ha-version-shield]][ha-version]
[![Docs][docs-shield]][docs]

Pawsistant records the events of a pet in Home Assistant. It logs walks, bathroom
breaks, meals, medicines, weights and more. It stores all data on your Home Assistant
instance and uses no cloud service.

> 📖 **Full documentation** is at **<https://prestomation.github.io/Pawsistant/>**.
> The site is generated from `docs/`.

<p align="center">
  <img src="https://community-assets.home-assistant.io/original/4X/c/2/d/c2da3490e52f485712c07f1ecc7aa4d49cb9647e.jpeg" width="300" alt="Pawsistant Card — Quick-log buttons and timeline" />
  &nbsp;&nbsp;
  <img src="https://community-assets.home-assistant.io/original/4X/a/c/5/ac5da266ad6e6b56d3ba93aa4a55648bc5772deb.jpeg" width="300" alt="Pawsistant Card — Backdate and weight logging" />
</p>

## Features at a glance

- All data is in the `.storage` directory of Home Assistant. No account and no token.
- 14 built-in event types. You can edit them and add custom types.
- A tap on a button opens a log form with a note and a time. A hold logs at once.
- A log can be backdated. A weight has its own form, in `lbs` or `kg`.
- The card shows the buttons and the event log. You can edit and delete an event.
- The button card puts quick-log buttons anywhere on a dashboard.
- Each pet has sensors for the last event, the daily counts, the weight and the days
  since the last event of a type.
- More than 1 pet is supported.
- Each `pawsistant.*` service supports automations and scripts.
- An export and an import of all data, as 1 document.
- If Home Keeper is installed, a care schedule becomes a Home Keeper task, and an event
  type can use a supply that Home Keeper counts.
- The card and the integration are translated into 16 languages.

## Installation

Pawsistant needs Home Assistant 2025.1 or newer.

### With Home Assistant Marketplace (recommended)

Pawsistant is in the default list of Home Assistant Marketplace.

1. Go to **Settings** > **Marketplace** and search for **Pawsistant**, or
   [open it in Marketplace](https://my.home-assistant.io/redirect/hacs_repository/?owner=prestomation&repository=pawsistant&category=integration).
2. Install it.
3. Restart Home Assistant.

With Home Assistant before 2026.11, use HACS: the same link opens it there.

### By hand

1. Copy `custom_components/pawsistant/` into the `custom_components/` directory of your
   Home Assistant configuration.
2. Restart Home Assistant.

## Set up

1. Go to **Settings**, **Devices & services**, **Add integration**.
2. Search for **Pawsistant**.
3. Enter the name of your first pet. The breed and the birth date are optional.
4. Add the card to a Lovelace dashboard.

```yaml
type: custom:pawsistant-card
dog: Sharky
```

The Overview dashboard of Home Assistant 2026 loads no custom card. Use a Lovelace
dashboard. See [Troubleshooting](https://prestomation.github.io/Pawsistant/docs/guide/troubleshooting).

## Documentation

The [User Guide](https://prestomation.github.io/Pawsistant/docs/intro) has these parts:

- **Start**: overview, installation and pets.
- **Logs**: log an event, event types and supplies.
- **Views**: the card, the button card and the sensors.
- **Automate and extend**: services, events and examples.
- **Reference**: import and export, Home Keeper, settings, upgrade, localization and
  troubleshooting.

The [Developer Guide](https://prestomation.github.io/Pawsistant/developer/architecture)
has the design docs of the integration.

## License

MIT

[integration-usage-shield]: https://img.shields.io/badge/dynamic/json?color=41BDF5&logo=home-assistant&label=integration%20usage&suffix=%20installs&cacheSeconds=15600&url=https%3A%2F%2Fanalytics.home-assistant.io%2Fcustom_integrations.json&query=%24.pawsistant.total&style=for-the-badge
[integration-usage]: https://analytics.home-assistant.io/custom_integrations.json
[commits-shield]: https://img.shields.io/github/last-commit/prestomation/Pawsistant?style=for-the-badge
[commits]: https://github.com/prestomation/Pawsistant/commits/main
[hacs]: https://github.com/custom-components/hacs
[hacsbadge]: https://img.shields.io/badge/HACS-Default-orange.svg?style=for-the-badge
[license-shield]: https://img.shields.io/github/license/prestomation/Pawsistant.svg?style=for-the-badge
[maintenance-shield]: https://img.shields.io/badge/Maintainers-%40prestomation-blue.svg?style=for-the-badge
[downloads-shield]: https://img.shields.io/github/downloads/prestomation/Pawsistant/total.svg?style=for-the-badge
[downloads-latest-shield]: https://img.shields.io/github/downloads-pre/prestomation/Pawsistant/latest/total?style=for-the-badge
[releases-shield]: https://img.shields.io/github/release/prestomation/Pawsistant.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/prestomation/Pawsistant?style=for-the-badge
[releases]: https://github.com/prestomation/Pawsistant/releases
[coverage]: https://htmlpreview.github.io/?https://github.com/prestomation/Pawsistant/blob/python-coverage-comment-action-data/htmlcov/index.html
[coverage-shield]: https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/prestomation/Pawsistant/python-coverage-comment-action-data/endpoint.json&style=for-the-badge
[hacs-validation-shield]: https://github.com/prestomation/Pawsistant/actions/workflows/hacs.yml/badge.svg
[hacs-validation]: https://github.com/prestomation/Pawsistant/actions/workflows/hacs.yml
[ha-version-shield]: https://img.shields.io/badge/Home%20Assistant-2025.1%2B-blue.svg?style=for-the-badge
[ha-version]: https://www.home-assistant.io/
[kofi-shield]: https://img.shields.io/badge/Ko--fi-donate-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white
[kofi]: https://ko-fi.com/prestomation
[tests-shield]: https://img.shields.io/github/actions/workflow/status/prestomation/Pawsistant/test.yml?branch=main&label=tests&style=for-the-badge
[tests]: https://github.com/prestomation/Pawsistant/actions/workflows/test.yml
[lint-shield]: https://img.shields.io/github/actions/workflow/status/prestomation/Pawsistant/lint.yml?branch=main&label=lint&style=for-the-badge
[lint]: https://github.com/prestomation/Pawsistant/actions/workflows/lint.yml
[docs-shield]: https://img.shields.io/badge/docs-website-03a9f4.svg?style=for-the-badge
[docs]: https://prestomation.github.io/Pawsistant/
