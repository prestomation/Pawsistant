/**
 * The guide images of the card pages (docs/guide/logs, docs/guide/views).
 *
 * The docs build runs this file (`bash ci/capture-docs.sh OUT_DIR`). It is not part of
 * the e2e suite, because the filename does not match *.spec.ts. Run it by hand with:
 *   SHOT_DIR=/tmp/shots npx playwright test --config=guide.config.ts
 *
 * Relative text must read the same on each run. The spec logs its events at offsets
 * from now, in minutes and in days, so a badge such as "3 days" does not change with
 * the date. The clock time of a row of today follows the time of the run.
 */
import { test, expect, Page } from '@playwright/test';
import { openDashboard } from './tests/helpers';
import { docShot } from './shots';

const DESKTOP = { width: 1280, height: 1200 };
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/**
 * The events of a day with a dog: the same offsets on each run. `import_events` skips an
 * event whose id exists, so a retry of a test adds no second copy.
 */
async function seed(page: Page): Promise<void> {
  await openDashboard(page);
  const events = [
    { id: 'guide-medicine', event_type: 'medicine', ago: 3 * DAY, note: 'Heartworm pill' },
    { id: 'guide-weight', event_type: 'weight', ago: 5 * DAY, value: 31.5, note: 'After dinner' },
    { id: 'guide-walk', event_type: 'walk', ago: 2 * 60 * MINUTE, note: 'Around the block' },
    { id: 'guide-poop-1', event_type: 'poop', ago: 25 * MINUTE },
    { id: 'guide-pee-1', event_type: 'pee', ago: 40 * MINUTE },
    { id: 'guide-pee-2', event_type: 'pee', ago: 15 * MINUTE },
    { id: 'guide-poop-2', event_type: 'poop', ago: 8 * MINUTE, note: 'Good dog' },
  ];
  await page.evaluate(async (list) => {
    const hass = (document.querySelector('home-assistant') as unknown as { hass: any }).hass;
    await hass.callService('pawsistant', 'import_events', {
      events: list.map(({ ago, ...e }) => ({
        ...e,
        dog_id: 'dog_001',
        timestamp: new Date(Date.now() - ago).toISOString(),
      })),
    });
  }, events);
  // Load the page again, so that the metrics read the new events.
  await openDashboard(page);
}

test.describe('guide images', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP);
  });

  test('the card, the log form and the event types panel', async ({ page }) => {
    await seed(page);
    const card = page.locator('pawsistant-card').first();
    await expect(card.locator('#timeline-body .event-row').first()).toBeVisible();
    await card.scrollIntoViewIfNeeded();
    await docShot(page, 'card-overview', { element: card });

    // Tap a button: the log form with the time slider and a note.
    await card.locator('.log-btn[data-type="pee"]').click();
    const wrap = card.locator('#inline-form-wrap');
    await expect(wrap).toHaveClass(/open/);
    await expect(card.locator('#bd-minutes-slider')).toBeVisible();
    await card.locator('#bd-minutes-slider').fill('45');
    await card.locator('#backdate-note').fill('At the park');
    await page.waitForTimeout(500);
    await docShot(page, 'log-form', { element: wrap });

    // The date and time input, for an older time.
    await card.locator('#bd-toggle').click();
    await expect(card.locator('#bd-datetime')).toBeVisible();
    await page.waitForTimeout(300);
    await docShot(page, 'log-form-date', { element: wrap });
    await card.locator('#form-cancel').click();
    await expect(wrap).not.toHaveClass(/open/);

    // The weight form with a note.
    await card.locator('.log-btn[data-weight="true"]').click();
    await card.locator('#weight-input').fill('31.5');
    await card.locator('#backdate-note').fill('After dinner');
    await expect(wrap).toHaveClass(/open/);
    await page.waitForTimeout(500);
    await docShot(page, 'weight-form', { element: wrap });
    await card.locator('#form-cancel').click();
    await expect(wrap).not.toHaveClass(/open/);

    // The edit form of an event.
    const row = card.locator('.event-row', { hasText: 'Good dog' }).first();
    await row.hover();
    await row.locator('.edit-btn').click();
    await expect(card.locator('#form-submit')).toBeVisible();
    await page.waitForTimeout(500);
    await docShot(page, 'edit-form', { element: wrap });
    await card.locator('#form-cancel').click();

    // The delete dialog names the event and asks first.
    await row.hover();
    await row.locator('.delete-btn').click();
    const alert = page.locator('.pw-confirm-scrim [role="alertdialog"]');
    await expect(alert).toBeVisible();
    await docShot(page, 'delete-confirm', { element: alert });
    await page.keyboard.press('Escape');

    // The event types panel.
    await card.locator('#et-gear-btn').click();
    await expect(card.locator('.event-type-row').first()).toBeVisible();
    await docShot(page, 'event-types-panel', { element: card });
    await card.locator('button.et-btn.edit').first().click();
    await expect(card.locator('#et-form-submit')).toBeVisible();
    await docShot(page, 'event-type-form', { element: card });
  });

  test('the button card and its event log popup', async ({ page }) => {
    await seed(page);
    const bcard = page.locator('pawsistant-button-card').first();
    await bcard.scrollIntoViewIfNeeded();
    await expect(bcard.locator('#pbc-log-btn')).toBeVisible();
    await page.waitForTimeout(500);
    await docShot(page, 'button-card', { element: bcard });

    await bcard.locator('#pbc-log-btn').click();
    const dialog = bcard.locator('.pbc-dialog');
    await expect(dialog.locator('.event-row').first()).toBeVisible();
    await docShot(page, 'event-log-popup', { element: dialog });
  });

  test('the visual editors', async ({ page }) => {
    await openDashboard(page);
    // The picker mounts the editor in a dialog. The spec mounts the same element in a
    // plain frame, so that the shot shows the editor alone.
    for (const [tag, config, name] of [
      ['pawsistant-card-editor', { type: 'custom:pawsistant-card', dog: 'Testdog' }, 'card-editor'],
      [
        'pawsistant-button-card-editor',
        {
          type: 'custom:pawsistant-button-card',
          dog: 'Testdog',
          show_event_log: true,
          buttons: [{ event_type: 'poop' }, { event_type: 'pee' }, { event_type: 'weight' }],
        },
        'button-card-editor',
      ],
    ] as const) {
      await page.evaluate(
        ([elTag, cfg, id]) => {
          document.getElementById('guide-editor-frame')?.remove();
          const frame = document.createElement('div');
          frame.id = 'guide-editor-frame';
          frame.dataset.shot = id as string;
          frame.style.cssText =
            'position:fixed;left:24px;top:24px;width:460px;padding:16px;z-index:99999;' +
            'border-radius:12px;background:var(--card-background-color,#fff);' +
            'color:var(--primary-text-color,#212121);box-shadow:0 2px 8px rgba(0,0,0,.2)';
          const editor = document.createElement(elTag as string) as any;
          editor.setConfig(cfg);
          editor.hass = (document.querySelector('home-assistant') as any).hass;
          frame.appendChild(editor);
          document.body.appendChild(frame);
        },
        [tag, config, name] as const,
      );
      const frame = page.locator('#guide-editor-frame');
      await expect(frame).toBeVisible();
      await page.waitForTimeout(500);
      if (name === 'card-editor') await docShot(page, 'card-editor', { element: frame });
      else await docShot(page, 'button-card-editor', { element: frame });
    }
  });
});
