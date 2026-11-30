/** Config for the guide image capture (see guide.capture.ts). */
import baseConfig from './playwright.config';

export default {
  ...baseConfig,
  testDir: '.',
  testMatch: 'guide.capture.ts',
};
