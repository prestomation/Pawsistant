# AGENTS.md — Pawsistant

## Workflow

- **Never push directly to main.** Always use a feature branch and open a PR.
- Wait for CI (tests, HACS validation, Amazon Q code review) and Preston's approval before merging.
- **Always squash merge PRs.**
- **CHANGELOG.md** — update for every user-facing change before tagging a release. Developer-only changes (CI config, AGENTS.md, IDEAS.md) don't need changelog entries.
- **A stable release's `## [X.Y.Z]` notes describe what changed since the last _stable_ release — not since its betas.** When cutting `X.Y.Z` from an `X.Y.ZbN` line, write the section for someone upgrading from the previous stable version and roll the beta work into Added/Changed/Fixed as they'd perceive it. A feature introduced over the betas is **Added** (even if a later beta changed how it worked mid-stream); don't carry beta-to-beta framing — e.g. a `### Changed` for something that didn't exist in the last stable — into the stable section.
- **Always run tests locally before pushing.** Never use CI as the test runner.
- Install test deps: `pip install pytest pytest-homeassistant-custom-component`
- Run: `pytest tests/ -v`
- Only push when all tests pass.
- **Update RELEASE.md and AGENTS.md** whenever there are architectural or workflow changes (new CI steps, build process changes, branch protection updates, etc.). These docs must stay accurate.
- **Always post screenshots to the PR when a change adds, changes, or fixes UI.** Capture the relevant card/dashboard state with the Playwright e2e harness (see `tests/e2e/screenshots.capture.ts`), commit the PNG(s) under `docs/images/`, add each one to `docs/image-manifest.json` as `evidence`, and embed them in the PR description (or a PR comment) via a `raw.githubusercontent.com/<owner>/<repo>/<commit-sha>/docs/images/<file>.png` URL pinned to the commit that added them — this is how reviewers see before/after without the GitHub web composer. (Example: PR #56.)
  - **Embed PR-body screenshots with an HTML `<img src="…" alt="…" width="820">` tag, not markdown `![](…)`.** The `update_pull_request` path can silently wrap a markdown image URL in double backticks (turning it into a code span), so the image renders broken — and it may hit only some of several otherwise-identical lines. HTML `<img>` avoids markdown link parsing. Pin the `src` to a commit SHA (branch names contain slashes and are ambiguous for `raw.githubusercontent.com`). After updating the body, re-read it with `pull_request_read` to confirm the URLs weren't mangled, and check each returns HTTP 200.

## Destructive actions

- **An action that deletes data or is hard to reverse asks first, through `confirmDestructive`** (`frontend/src/confirm-dialog.ts`, texts in `confirm-texts.ts`). There is no undo. Put the item's name in the title and the action word on the button. Do not ask for a reversible or high-frequency action (a log tap, a stock step).
- `frontend/test/destructive-scan-parity.test.js` fails on a call of a `delete…`, `remove…` or `clear…` function outside `confirmDestructive`. An exception needs an `ALLOW` entry with a reason.

## Code duplication

- **We prefer less code duplication.** Before you add code, search for code that already does the same thing. Reuse it.
- **A difference between two similar pieces of code is a signal.** When you find a gap (for example, one form has a field and its twin has not), search for the duplication behind it. Fix the gap and do the refactoring in the same change: move the shared part to one place that both callers use. Do not patch only the one copy.
- Example: the main card forms (`forms.ts`) and the button card forms (`standalone-forms.ts`) show the same fields. Build each field in `frontend/src/form-fields.ts`, once, and pass the element id from the caller. A new form field goes in that file.
- Add a test for the shared piece (see `frontend/test/form-fields.test.js`).

## Docs

- **All English text follows ASD-STE100.** This covers docs, strings, comments, PR text and
  chat replies. The rules and the glossary are in `.amazonq/rules/writing-style.md`.
  Other locales are translations and do not follow STE.
- **A new user-facing feature is documented in `docs/guide/` in the same change.** Add the
  page to `USER_SECTIONS` in `website/scripts/doc-map.mjs`. `README.md` stays a short
  overview.
- **Before you change code, run `python3 ci/docs.py for <path>`.** It prints the design docs
  and the goals of that file. Make the doc true after the change, then run
  `python3 ci/docs.py stamp <id>`. A change that works against a goal needs the
  maintainer first. Details: `.amazonq/rules/dev-docs.md`.
- **Every source file is in the `implements` list of a design doc** in `docs/design/`.
- **`CLAUDE.md` and `AGENTS.md` together are at most 250 lines.** A design doc is at most 150
  lines, a reference doc 300, a rules file 200. A prose line is at most 100 characters.
- **Edit `docs/` and `CHANGELOG.md`, never the generated pages of `website/`.** Run
  `cd website && npm run build` before you push a docs change. If you have no guide images,
  set `DOCS_ALLOW_MISSING_GUIDE_IMAGES=1` for it.
- The `docs-audit` and `vale` jobs of `lint.yml` must pass. Vale checks the lines that a PR
  adds. The CI binary is stricter than a local one. Fix what CI reports.
- **Each guide image is in `docs/image-manifest.json` with the capture that makes it,** and
  each capture shoots with `docShot()`. The docs build makes the guide images, so never commit
  one. `ci/check_images.py` enforces it (`.amazonq/rules/dev-docs.md`).
- A docs-only or tooling-only PR needs no CHANGELOG entry and no version bump.

## Project Structure

- **Domain:** `pawsistant` (renamed from `doglog` in March 2026)
- **Display name:** Pawsistant
- **Storage:** Local only, year-partitioned in `.storage/pawsistant_events_YYYY`
- **Frontend:** TypeScript + Rollup build at `custom_components/pawsistant/frontend/`. Source in `src/*.ts`, builds to `pawsistant-card.js` (gitignored, built by CI). See `ci/build-card.sh`.
- **Tests:** Use `pytest-homeassistant-custom-component` for proper HA test fixtures. No hand-rolled HA mocks.

## Conventions

- Sensor utility functions operate on `list[dict]` (not model objects)
- Events are stored as plain dicts with keys: `id`, `event_type`, `timestamp`, `note`, `value`, `dog_id`
- Entity unique IDs are anchored to `dog_id` (survives renames)
- Admin-only services (`export_data`, `import_data`) call `_verify_admin` in `__init__.py` first. A call with no user (an automation, or Home Keeper) is trusted, as in HA core.
- Pure export/import logic lives in `import_export.py` (no HA imports); `PawsistantStore.apply_import` writes a plan. Real-HA tests for it are in `tests/test_import_export_ha.py`, which runs in the first (real-HA) pytest process.
- Use HA CSS variables in card styling (dark mode compat)
- Escape all user content before innerHTML injection (`_escapeHTML()` helper)

## Card JS — Entity Resolution Rule

**Never build entity IDs by slugifying the dog name.** Users can rename entities in HA and slugified lookups will silently break.

All Pawsistant sensors expose `attributes.dog` (the canonical dog name string). The card must resolve entities by:
1. Scanning `hass.states` for entities where `state.attributes.dog === dogName` (case-insensitive)
2. Identifying sensor role by `friendly_name` suffix (e.g. "Recent Timeline", "Daily Pee Count")
3. Allowing explicit `*_entity` config overrides to win (for YAML power users)

The helper for this is `findEntitiesByDog(hass, dogName)` in `pawsistant-card.js`.

When adding new sensors: always include `"dog": self._dog_name` in `extra_state_attributes`. This is the stable anchor the card relies on.

## Internationalization (i18n)

- **Backend** (config/options/services UI): `strings.json` is the source of truth; per-locale files live in `translations/<lang>.json`. They are kept in lockstep by `tests/unit/test_translations.py`, which enforces an identical key tree, non-empty values, and matching `{placeholder}` tokens for every locale. After editing `strings.json`, update every `translations/*.json` (the test will fail otherwise).
- **Card frontend**: a dependency-free module at `frontend/src/i18n/`. `en.ts` is the typed source of truth (`TranslationKey`/`Dict`); each locale is a `Dict`; `locales.ts` is the registry. The card reads `hass.language` and calls `setLang()` in its `hass` setter; render code uses the ambient `T()`/`TP()` wrappers. `frontend/test/i18n.test.js` asserts every locale mirrors the English key set.
- **Built-in event-type labels** are localized for **display only** (`_displayLabel`). The button card reads per-type metric values (daily_count / days_since / hours_since) from the timeline sensor's `daily_counts` / `days_since` / `last_event_ts` map attributes, keyed by the language-independent `event_type`. A legacy `friendly_name`-suffix match for `days_since` remains only as a backward-compat fallback — it uses the English label, so never localize that fallback path.

## Browser e2e tests (Playwright)

- Location: `tests/e2e/` (Playwright + Chromium) drives a real browser against the same HA Docker container as `tests/integration`, on the seeded `pawsistant-e2e` YAML dashboard.
- Run locally / in a session: `bash ci/e2e-up.sh` (builds the card, starts HA, runs Playwright, tears down). `KEEP_UP=1` leaves HA running.
- Environment prep: `ci/setup-browser-env.sh` starts the Docker daemon and installs Chromium. It is wired to a Claude Code **SessionStart** hook (`.claude/settings.json`) so web sessions are e2e-ready.
- Auth: `tests/e2e/global-setup.ts` completes HA onboarding and performs a real UI login, saving an authenticated storage state.

## CI

- `.github/workflows/test.yml` — frontend tests, `ruff check --select ASYNC .`, HACS validation, hassfest, and the Python unit tests on the oldest and the stable Home Assistant (`unit-ha`)
- `.github/workflows/integration.yml` — Docker-based integration tests (CI only, not local), on stable and on the oldest Home Assistant. It saves the Home Assistant log (artifact `ha-log-<lane>`) and runs `ci/check_ha_log.py` on it as the last check (see "Blocking-call gates")
- `.github/workflows/pytest_coverage.yml` — the Python tests with coverage, on the stable Home Assistant, and the only job that runs `tests/test_cross_integration.py`. It installs Home Keeper from its `main`, also runs each week, and sets `REQUIRE_HOME_KEEPER=1` so that a Home Keeper that does not import fails the job. Its `tests` job runs PR code and has no `contents: write`. Only its `coverage-data` job pushes the coverage data, and that job never runs on a PR or on the weekly run
- `ci/pin-ha-packages.sh` — installs the `habluetooth` that the installed Home Assistant names. The unit jobs run it after pip
- `.github/workflows/lint.yml` — `vale` (prose style of the lines a PR adds) and `docs-audit` (`python3 ci/docs.py check`)
- `.github/workflows/docs-preview.yml` — builds the docs site for a PR and deploys a preview to `gh-pages` under `pr-preview/`
- `.github/workflows/docs-deploy.yml` — builds the docs site and deploys it to the root of `gh-pages`. `release.yml` calls it after a stable release. It also runs by hand.
- `.github/workflows/e2e.yml` — Docker + Playwright browser smoke tests; uploads the Playwright report on failure
- `.github/workflows/release.yml` — tag-triggered release: tests, version bump via PR, build zip, create GitHub release
- Uses `pytest-homeassistant-custom-component` (not raw `homeassistant` package)

## Blocking-call gates

A blocking call (file read, `time.sleep`, `requests`) in the event loop freezes Home Assistant. Four gates find it:

- **`blockbuster` fixture** (`tests/conftest.py`): in every test with the `real_ha` marker, a blocking call in the event loop raises `BlockingError` with the file and line. Tests with HA stubs have no event loop to block, so the fixture does nothing for them.
- **Dev mode in the test container** (`tests/integration/docker-compose.yml`): `PYTHONDEVMODE=1` and `PYTHONASYNCIODEBUG=1` make Home Assistant log never-awaited coroutines, unclosed resources and slow callbacks. The e2e job uses the same container.
- **Log gate** (`ci/check_ha_log.py`, allowlist `ci/ha_log_allowlist.txt`, tests `tests/unit/test_check_ha_log.py`): the integration job runs it on the container log, last, even when tests fail. It fails on a WARNING or ERROR from `custom_components.pawsistant`, a "Detected blocking call" that names the integration, and known bad patterns. To allow a message that is expected, add a comment line with the reason and, on the next line, a narrow regular expression (logger name and full message). An entry with no reason is rejected. An entry that hides no finding is stale, and the gate fails until you remove it. Run it by hand: `cd tests/integration && docker compose logs --no-color homeassistant > ../../ha.log; cd ../..; python ci/check_ha_log.py --domain pawsistant ha.log`.
- **Surface test** (`tests/integration/test_surfaces.py`): downloads diagnostics, runs the options flow and calls each service once, so the log has a chance to show a problem.

`ruff check --select ASYNC .` is a weak extra guard: it does not find a `Path` built with `/`.

## Oldest supported Home Assistant

- `ci/oldest-ha.env` is the only place that names the oldest supported Home Assistant. The unit tests and the Docker integration tests run on it for every PR. `tests/unit/test_oldest_ha.py` fails if `hacs.json` or the README badge disagree.
- A change that breaks the oldest version fails CI. Then choose: fix the code, or drop the old version. To drop it, change `ci/oldest-ha.env`, `hacs.json` and the README badge, and add a CHANGELOG entry. Never skip the failing lane.
- `ci/check-ha-version.py` fails a job that did not get the Home Assistant version it asked for. Without it, pip goes back to an old release when the Python is too old, and the job tests nothing useful.
- Test packages older than Home Assistant 2025.1 do not install (they pin packages that PyPI removed). That is why 2025.1 is the floor.

## Release Process

See [RELEASE.md](RELEASE.md) for the full release process, including tag workflow, CI pipeline, and troubleshooting.
