// Decides what the site build does with an image that a page names and that does not
// exist. Used by docusaurus.config.ts as `markdown.hooks.onBrokenMarkdownImages`.
//
// The build fails on a missing image. The 1 exception is a build that sets
// DOCS_ALLOW_MISSING_GUIDE_IMAGES=1 and has no captures (no DOCS_SHOT_DIR), such as a PR
// preview that changes no guide image. That build only warns about an image that
// docs/image-manifest.json lists as `guide`. A mistyped name is not in the manifest, so
// it still fails.
import {readFileSync} from 'node:fs';

const PREFIX = '/img/screenshots/';

export function missingImageHook(manifestPath, env = process.env) {
  if (env.DOCS_ALLOW_MISSING_GUIDE_IMAGES !== '1' || env.DOCS_SHOT_DIR) return 'throw';

  const {images} = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const allowed = new Set(
    Object.keys(images)
      .filter((name) => images[name].kind === 'guide')
      .map((name) => PREFIX + name),
  );
  return ({sourceFilePath, url}) => {
    if (!allowed.has(url)) {
      throw new Error(
        `Markdown image "${url}" in "${sourceFilePath}" does not exist, and ` +
          'docs/image-manifest.json has no guide image with that name.',
      );
    }
    console.warn(`[missing-images] no capture of ${url} (${sourceFilePath})`);
  };
}
