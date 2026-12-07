// Shared mapping data + helpers describing how the canonical Markdown sources map
// onto the generated Docusaurus pages. Imported by both `sync-docs.mjs` (which
// renders the pages) and `changed-pages.mjs` (which maps a PR's changed files back
// to the pages they affect). Keep it side-effect free at import time so it can be
// imported anywhere, including unit tests. `guideFilesOnDisk()` reads the
// filesystem, but only when called.
import {readdirSync} from 'node:fs';
import {posix} from 'node:path';

// Ordered set of User Guide pages. Each entry names one authored file at
// `docs/guide/<group>/<slug>.md`; the array order sets the sidebar position.
// Every file under `docs/guide/` must have an entry here and every entry must have
// a file: `sync-docs.mjs` fails the build otherwise, so a new page cannot silently
// stay off the site and a listed page cannot silently vanish.
export const USER_SECTIONS = [
  {slug: 'overview', title: 'Overview', group: 'start'},
  {slug: 'installation', title: 'Installation', group: 'start'},
  {slug: 'pets', title: 'Pets', group: 'start'},
  {slug: 'logging', title: 'Log an event', group: 'logs'},
  {slug: 'event-types', title: 'Event types', group: 'logs'},
  {slug: 'supplies', title: 'Supplies', group: 'logs'},
  {slug: 'card', title: 'The card', group: 'views'},
  {slug: 'button-card', title: 'The button card', group: 'views'},
  {slug: 'sensors', title: 'Sensors', group: 'views'},
  {slug: 'services', title: 'Services', group: 'automation'},
  {slug: 'events', title: 'Events and entities', group: 'automation'},
  {slug: 'examples', title: 'Automation examples', group: 'automation'},
  {slug: 'import-export', title: 'Import and export', group: 'reference'},
  {slug: 'home-keeper', title: 'Home Keeper', group: 'reference'},
  {slug: 'settings', title: 'Settings', group: 'reference'},
  {slug: 'upgrade', title: 'Upgrade', group: 'reference'},
  {slug: 'localization', title: 'Localization', group: 'reference'},
  {slug: 'troubleshooting', title: 'Troubleshooting', group: 'reference'},
];

// Sidebar categories for the User Guide, in order. Each USER_SECTIONS entry names
// one by `group`. Pages keep their `/docs/guide/<slug>` URL; the group only sets
// the directory and the sidebar category.
export const GUIDE_GROUPS = [
  {dir: 'start', label: 'Start'},
  {dir: 'logs', label: 'Logs'},
  {dir: 'views', label: 'Views'},
  {dir: 'automation', label: 'Automate and extend'},
  {dir: 'reference', label: 'Reference'},
];

// Where a User Guide page is authored, relative to the repository root.
export function guideFile(spec) {
  return `docs/guide/${spec.group}/${spec.slug}.md`;
}

// The route a User Guide page is served at.
export function guideRoute(spec) {
  return `/docs/guide/${spec.slug}`;
}

/**
 * Every authored guide file, relative to `repoRoot`, in POSIX form and sorted.
 *
 * Hand-rolled rather than `readdir(…, {recursive: true})`, which needs Node 20.1,
 * or `Dirent.parentPath`, which needs Node 21.4 — `website/package.json` declares
 * `engines.node >= 18`. The generator and `tests/frontend/doc-anchors.test.js` both
 * call this, so the drift guard cannot pass in the test and fail in the build.
 */
export function guideFilesOnDisk(repoRoot, dir = 'docs/guide') {
  const files = [];
  for (const entry of readdirSync(posix.join(repoRoot, dir), {withFileTypes: true})) {
    const rel = posix.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...guideFilesOnDisk(repoRoot, rel));
    else if (entry.name.endsWith('.md')) files.push(rel);
  }
  return files.sort();
}

// Authored guide file -> the route its page is served at, so a relative link
// between two guide pages becomes an on-site link rather than a GitHub blob URL.
export const GUIDE_ROUTES = Object.fromEntries(
  USER_SECTIONS.map((spec) => [guideFile(spec), guideRoute(spec)]),
);

/**
 * Disagreements between `USER_SECTIONS` and the files on disk.
 *
 * `files` is every `docs/guide/**\/*.md` path, relative to the repository root.
 * Returns `{unlisted, missing}`: files with no entry, and entries with no file.
 * `sync-docs.mjs` fails the build on either, which is what stops a new page from
 * being written and never reaching the sidebar.
 */
export function guideFileDrift(files, userSections = USER_SECTIONS) {
  const listed = new Set(userSections.map(guideFile));
  const present = new Set(files);
  return {
    unlisted: files.filter((f) => !listed.has(f)),
    missing: userSections.map(guideFile).filter((f) => !present.has(f)),
  };
}

// Standalone canonical docs copied 1:1 into the Developer Guide. `out` is the
// generated filename under `website/developer/`; the served route drops `.md`.
// Position 2 is left to the generated API reference below.
export const DEV_DOCS = [
  {file: 'docs/design/architecture.md', out: 'architecture.md', title: 'Architecture', label: 'Architecture', pos: 1},
  {file: 'docs/design/data-model.md', out: 'data-model.md', title: 'Data model', label: 'Data model', pos: 2},
  {file: 'docs/design/frontend.md', out: 'frontend.md', title: 'Frontend', label: 'Frontend', pos: 3},
  {file: 'docs/design/home-keeper-link.md', out: 'home-keeper-link.md', title: 'Home Keeper link', label: 'Home Keeper link', pos: 4},
];

// Developer Guide pages with no canonical Markdown file. None exist yet. A page
// generated from the integration lists the repo files it comes from in `sources`,
// so a PR that changes one of them shows in the changed-pages comment.
export const GENERATED_DEV_PAGES = [];

// In-repo docs that have a home on this site, so a relative link between two
// canonical docs becomes an on-site link rather than a GitHub blob URL. Every
// DEV_DOCS entry needs a row here; tests/frontend/changed-pages.test.js checks that.
export const DOC_ROUTES = {
  'docs/design/architecture.md': '/developer/architecture',
  'docs/design/data-model.md': '/developer/data-model',
  'docs/design/frontend.md': '/developer/frontend',
  'docs/design/home-keeper-link.md': '/developer/home-keeper-link',
};

/**
 * Remove what a source doc carries for the repository and not for the site: the
 * YAML front matter that `ci/docs.py` reads, then the leading H1, which the
 * generated frontmatter title replaces. Without this the source block would render
 * as a rule and a heading in the page body.
 */
export function stripSourceHead(raw) {
  return raw.replace(/^---\n[\s\S]*?\n---\n+/, '').replace(/^#\s+.+\n+/, '');
}
