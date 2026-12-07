/**
 * One-off screenshot capture for PR documentation — not part of the e2e suite.
 *   npx playwright test --config=discard-confirm.config.ts
 */
import { test, expect } from '@playwright/test';
import { openDashboard } from './tests/helpers';
import { docShot } from './shots';

const VIEWS = [
  { name: 'desktop', size: { width: 1280, height: 900 } },
  { name: 'phone', size: { width: 390, height: 844 } },
];

for (const v of VIEWS) {
  test(`capture the Discard dialog (${v.name})`, async ({ page }) => {
    const desktop = v.name === 'desktop';
    await page.setViewportSize(v.size);
    // Every log_event call fails, so the row becomes "Not saved yet".
    await page.routeWebSocket(/\/api\/websocket$/, (ws) => {
      const server = ws.connectToServer();
      server.onMessage((m) => ws.send(m));
      ws.onMessage((message) => {
        let msg: { id?: number; type?: string; domain?: string; service?: string } | null = null;
        try {
          msg = JSON.parse(String(message));
        } catch {
          /* pass on */
        }
        if (msg?.type === 'call_service' && msg.domain === 'pawsistant' && msg.service === 'log_event') {
          ws.send(JSON.stringify({ id: msg.id, type: 'result', success: false, error: { code: 'unknown_error', message: 'Test failure' } }));
        } else server.send(message);
      });
    });
    await openDashboard(page);
    const card = page.locator('pawsistant-card').first();
    const btn = card.locator('.log-btn[data-type="pee"]');
    await btn.scrollIntoViewIfNeeded();
    const box = (await btn.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    const row = card.locator('#timeline-body .event-row.failed').first();
    await expect(row).toContainText('Not saved yet');
    await row.locator('.discard-btn').click();
    await expect(page.locator('.pw-confirm-modal')).toBeVisible();
    await page.waitForTimeout(300);
    await docShot(page, desktop ? 'discard-confirm-desktop' : 'discard-confirm-phone');
  });
}
