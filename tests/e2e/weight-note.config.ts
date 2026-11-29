/** Config for the weight note screenshot capture (see weight-note.capture.ts). */
import baseConfig from './playwright.config';

export default {
  ...baseConfig,
  testDir: '.',
  testMatch: 'weight-note.capture.ts',
};
