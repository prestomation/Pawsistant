// The docs build fails on a missing image, except a guide image in a build that opts in
// and has no captures (website/scripts/missing-images.mjs).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { missingImageHook } from '../../website/scripts/missing-images.mjs';

const OPT_IN = { DOCS_ALLOW_MISSING_GUIDE_IMAGES: '1' };
let dir;
let manifest;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'missing-images-'));
  manifest = join(dir, 'image-manifest.json');
  writeFileSync(manifest, JSON.stringify({
    images: {
      'log-form.png': { kind: 'guide', capture: 'guide' },
      'logo.png': { kind: 'asset' },
      'pr.png': { kind: 'evidence' },
    },
  }));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('missingImageHook', () => {
  it.each([
    ['a normal build', {}],
    ['another value of the opt-in', { DOCS_ALLOW_MISSING_GUIDE_IMAGES: '' }],
    ['a build with captures', { DOCS_SHOT_DIR: '/shots' }],
    ['a build with captures and the opt-in', { ...OPT_IN, DOCS_SHOT_DIR: '/shots' }],
  ])('is strict for %s', (_name, env) => {
    expect(missingImageHook(manifest, env)).toBe('throw');
  });

  it('warns about a missing guide image after the opt-in', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const hook = missingImageHook(manifest, OPT_IN);
    expect(hook({ sourceFilePath: 'a.md', url: '/img/screenshots/log-form.png' })).toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it.each([
    '/img/screenshots/log-frm.png',
    '/img/screenshots/logo.png',
    '/img/screenshots/pr.png',
    '/img/log-form.png',
    '',
  ])('fails on "%s" after the opt-in', (url) => {
    const hook = missingImageHook(manifest, OPT_IN);
    expect(() => hook({ sourceFilePath: 'a.md', url })).toThrow('does not exist');
  });
});
