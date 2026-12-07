/** Config for the Discard dialog screenshot capture (see discard-confirm.capture.ts). */
import baseConfig from './playwright.config';

export default {
  ...baseConfig,
  testDir: '.',
  testMatch: 'discard-confirm.capture.ts',
};
