import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright'
);
const browser = await chromium.launch({ headless: true, channel: process.env.BROWSER_CHANNEL });
try {
  for (const choice of ['sic-relations', 'sic-observe', 'sic']) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 1024 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const state = () =>
      p.evaluate(() =>
        Object.fromEntries(
          ['agent-level-count', 'agent-message', 'agent-action-count', 'game-availability'].map((id) => [
            id,
            document.getElementById(id)?.textContent?.trim(),
          ]),
        ),
      );
    try {
      await p.goto(new URL('/?game=COMB#playground', process.argv[2] ?? 'http://127.0.0.1:4562').href, {
        waitUntil: 'domcontentloaded',
      });
      await p.locator('#game-availability').filter({ hasText: 'Ready' }).waitFor({ timeout: 90000 });
      await p.locator('#agent-tab').click();
      assert.equal(await p.locator('#game-select').inputValue(), 'COMB');
      assert.equal(await p.locator('#agent-planning').inputValue(), 'sic');
      if (choice !== 'sic') await p.locator('#agent-planning').selectOption(choice);
      assert.equal((await state())['agent-level-count'], '0');
      console.log(choice, await state());
      await p.locator('#agent-run').click({ timeout: 15000 });
      await p.waitForFunction(
        () => document.getElementById('agent-level-count').textContent.trim() === '1',
        null,
        { timeout: 90000 },
      );
      console.log(choice, await state(), errors);
      assert.equal((await state())['agent-action-count'], '3');
      assert.equal(await p.locator('#agent-planning').inputValue(), choice);
      assert.deepEqual(errors, []);
    } catch (e) {
      console.log(await state(), errors);
      throw e;
    } finally {
      await p.close();
    }
  }
} finally {
  await browser.close();
}
