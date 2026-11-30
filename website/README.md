---
title: Documentation site
summary: How the Docusaurus docs site is generated, built, previewed, and deployed, for maintainers.
---

# Documentation site

This is the user documentation site of the integration. It uses
[Docusaurus](https://docusaurus.io/). GitHub Pages serves it at
**https://prestomation.github.io/Pawsistant/**.

It has 2 audiences, each with its own sidebar:

- **User Guide** (at `/docs`): how to install and use Pawsistant.
- **Developer Guide** (at `/developer`): the design docs of the integration.

## Edit the canonical sources

The content pages are not written in `website/`. `scripts/sync-docs.mjs` generates
them from the canonical Markdown in the repository and rewrites links:

| Source (canonical) | Generated (gitignored) |
|---|---|
| `docs/guide/**/*.md` (one file per page) | website/docs/guide/ (User Guide) |
| `CHANGELOG.md` | website/docs/release-notes.md |
| `docs/design/architecture.md` | website/developer/architecture.md |
| `docs/design/data-model.md` | website/developer/data-model.md |
| `docs/design/frontend.md` | website/developer/frontend.md |

The full list is `DEV_DOCS` in `website/scripts/doc-map.mjs`. Each file under
`docs/guide/` needs an entry in `USER_SECTIONS` in the same file. The sync fails
if a file has no entry or an entry has no file.

To change the docs, edit `docs/guide/**/*.md` or `docs/design/*.md`. Never edit the
generated trees (`website/docs/guide/`, `website/developer/`): each `npm run sync`
deletes and rebuilds them. The only hand-written pages in `website/` are the landing
page (`src/pages/index.tsx`) and the User Guide intro (`website/docs/intro.md`).

`docs/guide/` is the full user documentation. `README.md` is only the front page of the
repository. Put documentation for a new feature in `docs/guide/`.

## Local development

```bash
cd website
npm install
npm start        # dev server with live reload at http://localhost:3000/Pawsistant/
npm run build    # production build into website/build
npm run typecheck
```

`npm run sync` runs before `start`, `build`, and `typecheck`.

## Deployment

- **`docs-deploy.yml`** is a reusable workflow (`workflow_call`). The `deploy-docs` job
  in `release.yml` calls it after a stable release. The workflow builds the release tag
  from the `ref` input. `DOCS_VERSION` comes from `manifest.json` and shows as the version
  badge in the navbar. The site goes to the root of the `gh-pages` branch.
  - It does not use the `release: [released]` event. `release.yml` creates the release
    with the default `GITHUB_TOKEN`, and an event from `GITHUB_TOKEN` never starts a new
    workflow run. A direct call runs in the same run.
  - `workflow_dispatch` is available for a manual deploy. Pass a `ref` such as
    `v2.25.1` to build a release tag, or leave it empty to build the branch HEAD.
  - The site URL takes the repository name, so a fork needs no change to the workflow.
- **`docs-preview.yml`** runs on PRs that change `website/**`, `CHANGELOG.md`, or
  `docs/**`. It publishes a preview under `pr-preview/pr-<n>/` on the `gh-pages` branch
  and posts a sticky comment with the URL. A second sticky comment links to each doc
  page that the PR changed. `scripts/changed-pages.mjs` finds those pages with the same
  source-to-page map, `scripts/doc-map.mjs`, that `sync-docs.mjs` uses. The preview is
  deleted when the PR closes.

Both workflows publish to the `gh-pages` branch. So GitHub Pages must be set to
"Deploy from a branch", branch `gh-pages`, folder `/ (root)`, in the repository
settings. The production deploy uses `clean-exclude: pr-preview/ next/`, so it never
deletes open previews.
