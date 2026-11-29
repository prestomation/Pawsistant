import { test, expect, Page } from '@playwright/test';
import { openDashboard, trackCardErrors } from './helpers';

/**
 * Every event type has a note, weight included. Check the add form and the edit form
 * of the main card, and the add form of the button card, at desktop and phone width.
 */
const VIEWPORTS = [
  { name: 'desktop', size: { width: 1280, height: 900 } },
  { name: 'phone', size: { width: 390, height: 844 } },
];

async function weightEvents(page: Page, note: string): Promise<Array<{ note?: string; value?: number }>> {
  return page.evaluate(async (n) => {
    const hass = (document.querySelector('home-assistant') as unknown as { hass: any }).hass;
    const res = await hass.callService('pawsistant', 'list_events', { dog: 'Testdog', days: 2 }, undefined, false, true);
    return ((res.response?.events ?? []) as Array<{ type?: string; event_type?: string; note?: string }>)
      .filter((e) => (e.type ?? e.event_type) === 'weight' && e.note === n) as Array<{ note?: string; value?: number }>;
  }, note);
}

for (const vp of VIEWPORTS) {
  test.describe(`weight note — ${vp.name}`, () => {
    test.use({ viewport: vp.size });

    test('the main card weight form has a note, and the edit form keeps it', async ({ page }) => {
      const errors = trackCardErrors(page);
      const note = `wn-main-${vp.name}-${Date.now()}`;
      await openDashboard(page);
      const card = page.locator('pawsistant-card').first();

      await card.locator('.log-btn[data-weight="true"]').click();
      await card.locator('#weight-input').fill('31.5');
      await card.locator('#backdate-note').fill(note);
      await card.locator('#form-submit').click();
      await expect.poll(async () => (await weightEvents(page, note)).length).toBe(1);

      // Edit: the note is filled in, and a change to the value keeps it.
      const row = card.locator(`.event-row[data-type="weight"][data-note="${note}"]`);
      await expect(row).toHaveCount(1, { timeout: 20_000 });
      await row.hover();
      await row.locator('.edit-btn').click();
      await expect(card.locator('#backdate-note')).toHaveValue(note);
      await card.locator('#weight-input').fill('32');
      await card.locator('#form-submit').click();
      await expect.poll(async () => (await weightEvents(page, note))[0]?.value).toBe(32);
      expect(errors).toEqual([]);
    });

    test('the button card weight form has a note', async ({ page }) => {
      const errors = trackCardErrors(page);
      const note = `wn-button-${vp.name}-${Date.now()}`;
      await openDashboard(page);
      const bcard = page.locator('pawsistant-button-card').first();
      await bcard.scrollIntoViewIfNeeded();

      await bcard.locator('.log-btn[data-weight="true"], .log-btn:has-text("Weight")').first().click();
      await bcard.locator('#pbc-weight-input').fill('33');
      await bcard.locator('#pbc-weight-note').fill(note);
      await bcard.locator('#pbc-form-submit').click();
      await expect.poll(async () => (await weightEvents(page, note)).length).toBe(1);
      expect(errors).toEqual([]);
    });
  });
}
