// Browser-only check. No worker injection, game handle, replay or preloaded strategy.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const origin = new URL(process.env.BCA_URL || 'http://127.0.0.1:4173').origin;
const out = process.env.BCA_OUTPUT || 'artifacts/prismes';
const site = 'https://sra-playground.yannick-fontan.chatgpt.site';
const select = [2, 6, 7, 17, 18, 19, 22, 24, 26];
const counts = [4, 4, 4, 4, 5, 5];

// Keep the optional credential out of argv, browser traffic to other origins,
// redirect chains, the evidence files and the job log.
async function privateAccess(context) {
  const stdin = process.stdin;
  assert.equal(origin, site);
  stdin.setEncoding('utf8');
  if (stdin.isTTY) stdin.setRawMode(true);
  let input = '';
  console.log('Ready for Site verification credential on stdin (input is hidden).');
  try {
    while (!/[\r\n]/.test(input)) {
      const [chunk] = await once(stdin, 'data');
      if (chunk.includes('\u0003')) throw Error('Cancelled');
      input += chunk;
    }
  } finally {
    stdin.pause();
    if (stdin.isTTY) stdin.setRawMode(false);
  }
  assert.ok(input.trim());
  await context.route(url => url.origin === site, async route => {
    try {
      const headers = { ...route.request().headers(), 'OAI-Sites-Authorization': 'Bearer ' + input.trim() };
      const response = await route.fetch({ headers, maxRedirects: 0, timeout: 90000 });
      await route.fulfill({ response });
    } catch {
      await route.abort().catch(() => {});
    }
  });
}

export async function auditSummary(page,report) {
  const q = selector => page.locator(selector);
  const screenshot = (node, name) => node.screenshot({path:join(out, 'bca-' + name + '.png')});
  assert.equal(await q('#agent-engine').innerText(),'GSR — General Symbolic Reasoning');
  assert.equal(report.after.status, 'stopped');
  assert.match(report.after.message, /\bWIN\b/);
  assert.deepEqual([report.after.game,report.after.mode,report.after.completed,report.after.clicks], ['PRSM','sic',6,26]);
  const victory = q('#win-overlay #win-title');
  await victory.waitFor({state:'visible'});
  assert.equal(await victory.innerText(), 'VICTORY');

  await q('#sic-objectives-tab').click();
  await q('#sic-summary-tab').click();
  const pane = q('#sic-summary-pane');
  await pane.locator('[data-sic-summary-pending]').waitFor({state:'hidden'});
  const levels = pane.locator('select.sic-resolution-level');
  await levels.locator('option[value="6"]').waitFor({state:'attached'});
  report.levels = await levels.locator('option').allTextContents();
  assert.deepEqual(report.levels, counts.map((_,i) => 'Level ' + (i+1) + ' · completed'));
  const view = pane.locator('.sic-resolution-controls').first().locator('select').nth(1);
  await view.selectOption('full');
  for (const [i,count] of counts.entries()) {
    const level = i+1;
    await levels.selectOption(String(level));
    assert.equal(await view.inputValue(), 'full');
    const rows = await pane.locator('[data-sic-resolution-action]').evaluateAll(entries => entries.map(row => ({
      action:+row.dataset.sicResolutionAction,
      status:row.dataset.sicResolutionStatus,
      title:row.querySelector(':scope > strong').textContent,
      fields:[...row.querySelectorAll(':scope > p > [data-sic-explanation-field]')].map(span => ({
        name:span.dataset.sicExplanationField, caption:span.parentElement.querySelector('.sic-resolution-field').textContent,
        status:span.dataset.sicExplanation, variant:span.dataset.sicReviewVariant, text:span.innerText.trim(),
        visible:span.getClientRects().length>0 && getComputedStyle(span).visibility==='visible',
      })),
      text:row.innerText,
    })));
    assert.equal(rows.length, count, 'timeline length for L' + level);
    for (const item of rows) {
      assert.equal(item.action, report.rows.length+1);
      report.rows.push({level, ...item});
      if (select.includes(item.action)) {
        await screenshot(pane.locator('[data-sic-resolution-action="' + item.action + '"]'), 'A' + item.action);
        console.log('BCA_A' + item.action, item.fields.map(f =>
          f.caption + ' ' + f.text.replace(/^Prewritten explanation · /,'')).join(' | '));
      }
      assert.deepEqual(item.fields.map(f=>f.name), ['reason','expectation','result'], 'A'+item.action);
      for (const f of item.fields) assert.ok(f.visible && f.text && f.status !== 'absent'
        && !f.text.includes('Structured choice rationale unavailable'), 'A' + item.action + ' ' + f.name);
    }
  }
  assert.equal(report.rows.length, report.after.clicks);
  assert.equal(report.rows.length, counts.reduce((sum,n)=>sum+n,0));
  const field = (action, index) => report.rows[action-1].fields[index].text;
  assert.match(field(2,0), /right reader.*unread right source/);
  assert.match(field(6,0), /right source.*cross.*left reader.*unread left source/);
  assert.match(field(6,1), /top edge should change/);
  assert.match(field(6,2), /left source changed.*ring/);
  assert.match(field(7,0), /left source.*ring.*left answer/);
  for (const a of [17,22]) assert.match(field(a,2), /top edge.*did not change.*cannot be attributed.*now point to different sources/);
  assert.match(field(22,1), /Check whether the readers then point to different sources/);
  assert.doesNotMatch(field(23,2), /now point to different sources/);
  // L5 now retains the separation witnessed on the failed measurement.
  assert.match(field(18,0), /did not measure.*[Tt]est the control/);
  assert.match(field(18,2), /right source changed.*diamond/);
  assert.match(field(19,2), /left source changed.*diamond.*separate readings/);
  assert.match(field(21,2), /credited the level/);
  assert.match(field(22,0), /previously separated their connections/);
  assert.match(field(24,2), /separate readings/);
  assert.match(field(26,2), /credited the level/);
  assert.equal(report.pageErrors, 0);
  report.verified = true;
  console.log('BCA_SUMMARY', report.rows.length, 'actions', report.rows.flatMap(r=>r.fields).length, 'visible fields');
}

if(import.meta.main) {
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless:true, executablePath:process.env.CHROMIUM_EXECUTABLE });
const report = { origin, chromium:browser.version(), levels:[], rows:[], pageErrors:0, verified:false };
try {
  const context = await browser.newContext({ viewport:{width:1520,height:1200}, serviceWorkers:'block' });
  if (process.argv.includes('--site-stdin')) await privateAccess(context);
  const page = await context.newPage();
  page.setDefaultTimeout(90000);
  page.on('pageerror', () => report.pageErrors++);
  const q = selector => page.locator(selector);
  const state = () => page.evaluate(() => ({
    game:document.querySelector('#game-select').value,
    mode:document.querySelector('#agent-planning').value,
    level:+new URL(location.href).searchParams.get('level'),
    completed:+document.querySelector('#agent-level-count').textContent,
    clicks:+document.querySelector('#agent-action-count').textContent,
    plans:+document.querySelector('#agent-prefix-count').textContent,
    status:document.querySelector('#agent-message').dataset.status,
    message:document.querySelector('#agent-message').textContent.trim(),
  }));
  const start = await page.goto(origin + '/?game=PRSM#playground', {waitUntil:'domcontentloaded'});
  assert.equal(start.status(), 200);
  assert.equal(new URL(page.url()).origin, origin);
  await q('#game-availability').filter({hasText:'Ready'}).waitFor();
  await q('#game-canvas[aria-busy="false"]').waitFor();
  await q('#agent-tab').click();
  report.before = await state();
  const {game, mode, level, completed, clicks} = report.before;
  assert.deepEqual([game, mode, level, completed, clicks], ['PRSM', 'sic', 1, 0, 0]);
  const begun = Date.now();
  await q('#agent-solve-all').click();
  await page.waitForFunction(() => document.querySelector('#agent-solve-all').textContent.trim() === 'Solve All'
    && ['stopped','error'].includes(document.querySelector('#agent-message').dataset.status), null, {timeout:600000});
  report.elapsedMs = Date.now() - begun;
  report.after = await state();
  console.log('BCA_SIC', JSON.stringify(report.after));
  await screenshot(q('#agent-panel'), 'status');
  await screenshot(q('#game-canvas'), 'final-board');
  await auditSummary(page,report);
} finally {
  await browser.close();
  await writeFile(join(out,'bca-summary.json'),JSON.stringify(report,null,2)+'\n');
}
}
