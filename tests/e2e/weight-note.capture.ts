/**
 * One-off screenshot capture for PR documentation — not part of the e2e suite.
 *   npx playwright test --config=weight-note.config.ts
 */
import { test, expect } from '@playwright/test';
import { openDashboard } from './tests/helpers';
import type { Page, Locator } from '@playwright/test';

/* The card can re-render while the timeline refreshes, so clip the page to the form box. */
async function shoot(page: Page, loc: Locator, path: string): Promise<void> {
  await page.waitForTimeout(250);
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (!box) throw new Error('form has no box');
  await page.screenshot({ path, fullPage: true, clip: { x: box.x, y: box.y + (await page.evaluate(() => window.scrollY)), width: box.width, height: box.height } });
}

const OUT = process.env.SHOT_DIR || '/tmp/pawsistant-shots';
const VIEWS = [
  { name: 'desktop', size: { width: 1280, height: 900 } },
  { name: 'phone', size: { width: 390, height: 844 } },
];

for (const v of VIEWS) {
  test(`capture weight note forms (${v.name})`, async ({ page }) => {
    const note = "After dinner";
    await page.setViewportSize(v.size);
    await openDashboard(page);
    const card = page.locator('pawsistant-card').first();

    await card.locator('.log-btn[data-weight="true"]').click();
    await card.locator('#weight-input').fill('31.5');
    await card.locator('#backdate-note').fill(note);
    await expect(card.locator('#inline-form-wrap')).toHaveClass(/open/);
    await page.waitForTimeout(500);
    await shoot(page, card.locator('#inline-form-wrap'), `${OUT}/weight-note-add-${v.name}.png`);
    await card.locator('#form-submit').click();
    // The form closes after the save; wait for that so it cannot close on the edit form.
    await expect(card.locator('#inline-form-wrap')).not.toHaveClass(/open/, { timeout: 20_000 });

    const row = card.locator(`.event-row[data-type="weight"][data-note="${note}"]`).first();
    await expect(row).toBeVisible({ timeout: 20_000 });
    await row.hover();
    await row.locator('.edit-btn').click();
    await expect(card.locator('#backdate-note')).toHaveValue(note);
    await page.waitForTimeout(500);
    await shoot(page, card.locator('#inline-form-wrap'), `${OUT}/weight-note-edit-${v.name}.png`);
  });
}
