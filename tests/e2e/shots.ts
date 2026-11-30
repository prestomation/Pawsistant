/**
 * Shared screenshot helper for the capture harnesses.
 *
 * `docShot` is the only function that writes a screenshot. Every `*.capture.ts` calls
 * it with a static name, so `ci/check_images.py` can map each guide image in
 * `docs/image-manifest.json` to the capture that makes it.
 */
import { Locator, Page } from '@playwright/test';
import * as path from 'path';

/** Where `docShot` writes. The docs build sets it. A local run defaults to /tmp. */
export const SHOT_DIR = process.env.SHOT_DIR || '/tmp/pawsistant-shots';

/**
 * A tag that `docShot` adds to each name, such as `before` or `after` in a PR
 * evidence pair. The docs build does not set it, so guide names stay as written.
 */
const SHOT_TAG = process.env.SHOT_TAG || '';

/** What part of the page a shot shows. Leave all unset for the viewport. */
export interface DocShotOptions {
  fullPage?: boolean;
  clip?: { x: number; y: number; width: number; height: number };
  /** Shoot this element only, with the element screenshot of Playwright. */
  element?: Locator;
  animations?: 'disabled' | 'allow';
}

const NAME = /^[a-z0-9][a-z0-9-]*$/;

/**
 * Write the screenshot *name*.png into SHOT_DIR and return its path.
 *
 * Give *name* as a string literal (or a ternary of 2 literals) at the call site.
 * `ci/check_images.py` reads the call sites to find the producer of each guide image,
 * and it fails on a name that it cannot read.
 */
export async function docShot(
  page: Page,
  name: string,
  opts: DocShotOptions = {},
): Promise<string> {
  if (!NAME.test(name)) throw new Error(`docShot: bad name ${JSON.stringify(name)}`);
  const file = path.join(SHOT_DIR, `${name}${SHOT_TAG ? `-${SHOT_TAG}` : ''}.png`);
  const { element, ...shot } = opts;
  if (element) {
    await element.screenshot({ path: file, animations: shot.animations });
  } else {
    await page.screenshot({ path: file, ...shot });
  }
  return file;
}
