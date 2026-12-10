import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, openSync, readFileSync, writeFileSync, closeSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const output = resolve(process.argv[2]); mkdirSync(output, { recursive: true });
const request = JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-1/viewer-request.json', 'utf8'));
assert.equal(request.schema, 'sic.clarity-lot-1-viewer-request.v1');
const viewerSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const log = openSync(join(output, 'vite.log'), 'w');
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5198', '--strictPort'],
  { stdio: ['ignore', log, log] });
const origin = 'http://127.0.0.1:5198';
let browser;
const report = { schema: 'sic.clarity-lot-1-browser-review.v1', viewerSha, nativeReplay: false, fields: 0, images: 0, actions: [], links: [], errors: [],
  reading: { approved: 0, inherited: 0 } };
const digest = value => createHash('sha256').update(value).digest('hex');
// Exercise the reading view in order, independently of the screenshot sample.
// Limit consecutive history changes per document. Check the current URL and
// the durable link, including at the boundaries between levels.
async function verifyReadingOrder(page, game, data) {
  const result = { game, nativeSourceSha: data.sourceSha, actions: 0, levels: 0, approved: 0, inherited: 0 };
  const chunkSize = 60;
  let level;
  for (let start = 0; start < data.actions.length; start += chunkSize) {
    const chunk = data.actions.slice(start, start + chunkSize);
    await page.goto(origin + '/sic-lot-1-review.html?game=' + game + '&action=' + (start + 1) + '&view=reading');
    await page.waitForSelector('#lot-reading[aria-pressed="true"]');
    const rows = await page.evaluate(length => {
      const el = selector => document.querySelector(selector);
      return Array.from({ length }, (_, i) => {
        if (i) el('#lot-next').click();
        return {
          href: location.href, link: el('#lot-link').href, action: Number(el('#lot-action').value),
          heading: el('#lot-content h2').textContent, pressed: el('#lot-reading').getAttribute('aria-pressed'),
          fields: Array.from(document.querySelectorAll('#lot-content > section'), section => {
            const lines = section.querySelectorAll('p');
            return [section.querySelector('h3').innerText, lines.length, lines[0].innerText,
              getComputedStyle(lines[0]).color, Boolean(lines[0].getClientRects().length)];
          }),
        };
      });
    }, chunk.length);
    for (const [i, action] of chunk.entries()) {
      const row = rows[i], id = game + ' A' + action.sequence;
      assert.equal(action.sequence, start + i + 1);
      assert.equal(row.action, action.sequence, id);
      assert.equal(row.link, row.href, id);
      const params = new URL(row.href).searchParams;
      assert.deepEqual([params.get('game'), params.get('action'), params.get('view'), row.pressed],
        [game, String(action.sequence), 'reading', 'true'], id);
      assert.equal(row.heading.split(' · ').slice(0, 3).join(' · '),
        game + ' · Level ' + action.level + ' · Action ' + action.sequence, id);
      if (action.level !== level) {
        ++result.levels;
        assert.equal(action.level, result.levels, id);
        level = action.level;
      }
      const fields = [action, ...action.recoveries ?? []].flatMap(op =>
        ['reason', 'expectation', 'result'].map(key => op.fields[key]));
      assert.equal(row.fields.length, fields.length, id);
      for (const [j, field] of fields.entries()) {
        const white = field.verdict === 'approved';
        assert.ok(white || field.verdict === 'rejected', id);
        if (white) assert.ok(field.candidate?.trim(), id);
        const text = white ? field.candidate : 'Prewritten explanation: ' + (field.legacy ?? 'No inherited explanation is available.');
        assert.deepEqual(row.fields[j], [['Why', 'Check', 'Observed'][j % 3], 1, text,
          white ? 'rgb(245, 245, 245)' : 'rgb(255, 181, 107)', true], id + ' ' + field.id);
        ++result[white ? 'approved' : 'inherited'];
      }
      ++result.actions;
    }
  }
  assert.equal(result.levels, data.totals.levels);
  assert.equal(result.actions, data.totals.actions);
  assert.equal(result.approved + result.inherited, data.totals.fields);
  return result;
}
try {
  for (let i = 0; ; i++) {
    try { const r = await fetch(origin); if (r.ok) break; } catch {}
    assert.ok(i < 120, 'The retained viewer server must start');
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  page.on('pageerror', error => report.errors.push(error.message));
  for (const [game, sequences] of Object.entries(request.actions)) {
    const data = JSON.parse(gunzipSync(readFileSync('public/sic-lot-1-review/viewer/' + game.toLowerCase() + '.json.gz')));
    assert.equal(data.sourceSha, request.nativeSources[game]);
    if (request.checkReadingOrder === true) {
      report.readingOrder ??= [];
      report.readingOrder.push(await verifyReadingOrder(page, game, data));
    }
    for (const [name, file] of Object.entries(data.artifacts)) {
      const response = await page.request.get(origin + '/sic-lot-1-review/' + file);
      assert.equal(response.status(), 200, game + ' ' + name + ' link');
      const body = await response.body();
      const stored = readFileSync('public/sic-lot-1-review/' + file);
      const encoding = response.headers()['content-encoding'] ?? 'identity';
      assert.ok(encoding === 'identity' || encoding === 'gzip', 'The artifact encoding must be explicit and supported');
      // Playwright decodes HTTP Content-Encoding before exposing response.body().
      // Compare that exact representation, retaining both transport and source
      // hashes so a changed file cannot be accepted merely because it parses.
      const expectedBody = encoding === 'gzip' ? gunzipSync(stored) : stored;
      assert.equal(digest(body), digest(expectedBody), game + ' ' + name + ': decoded artifact bytes must match the stored file');
      report.links.push({ game, name, file, encoding, storedSha256: digest(stored), receivedSha256: digest(body) });
    }
    for (const sequence of sequences) {
      const action = data.actions.find(row => row.sequence === sequence); assert.ok(action);
      await page.goto(origin + '/sic-lot-1-review.html?game=' + game + '&action=' + sequence);
      await page.waitForFunction(() => document.querySelector('#lot-status')?.textContent.includes('retained actions'));
      assert.match(await page.locator('#lot-status').textContent(), new RegExp(data.sourceSha.slice(0, 8)));
      const observed = await page.locator('#lot-content > section').evaluateAll(sections => sections.map(section => ({
        name: section.querySelector('h3')?.textContent,
        inherited: section.querySelectorAll('p')[0]?.textContent, candidate: section.querySelectorAll('p')[1]?.textContent,
        candidateColor: getComputedStyle(section.querySelectorAll('p')[1]).color,
        legacyColor: getComputedStyle(section.querySelectorAll('p')[0]).color,
      })));
      const operations = [action, ...action.recoveries ?? []];
      const expectedFields = operations.flatMap(row => ['reason', 'expectation', 'result'].map(key => row.fields[key]));
      assert.equal(observed.length, expectedFields.length);
      for (const [i, field] of expectedFields.entries()) {
        const actual = observed[i];
        assert.equal(actual.name, ['Why', 'Check', 'Observed'][i % 3]);
        assert.equal(actual.inherited, 'Prewritten explanation: ' + (field.legacy ?? 'No inherited explanation is available.'));
        assert.equal(actual.candidate, 'Candidate (' + field.verdict + '): ' + (field.candidate ?? 'No composed explanation is available.'));
        assert.equal(actual.candidateColor, field.verdict === 'approved' ? 'rgb(245, 245, 245)' : 'rgb(195, 198, 207)');
        assert.equal(actual.legacyColor, 'rgb(255, 181, 107)'); report.fields++;
      }
      const images = await page.locator('#lot-content canvas').evaluateAll(canvases => canvases.map(canvas => ({
        width: canvas.width, height: canvas.height, rgba: [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data],
      })));
      assert.equal(images.length, operations.length * 2);
      for (const [index, rows] of operations.flatMap(op => [op.before, op.after]).entries()) {
        assert.equal(images[index].height, rows.length); assert.equal(images[index].width, rows[0].length);
        const expected = rows.flatMap(row => row.flatMap(ink => {
          const color = data.palette[ink]; assert.match(color, /^#[0-9a-f]{6}$/i);
          return [parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16), 255];
        }));
        assert.deepEqual(images[index].rgba, expected, 'Every displayed pixel must match the native frame and palette'); report.images++;
      }
      const screenshot = game + '-A' + sequence + '.png';
      await page.screenshot({ path: join(output, screenshot), fullPage: true });
      await page.locator('#lot-reading').click();
      assert.equal(new URL(await page.locator('#lot-link').getAttribute('href'), origin).searchParams.get('view'), 'reading');
      if (sequence === sequences[0]) {
        await page.reload();
        await page.waitForSelector('#lot-reading[aria-pressed="true"]');
      }
      const selected = await page.locator('#lot-content > section').evaluateAll(sections => sections.map(section => {
        const lines = section.querySelectorAll('p');
        return { name: section.querySelector('h3').textContent, count: lines.length,
          text: lines[0].innerText, color: getComputedStyle(lines[0]).color };
      }));
      assert.equal(selected.length, expectedFields.length);
      for (const [i, field] of expectedFields.entries()) {
        const white = field.verdict === 'approved';
        assert.deepEqual(selected[i], { name: ['Why', 'Check', 'Observed'][i % 3], count: 1,
          text: white ? field.candidate : 'Prewritten explanation: ' + (field.legacy ?? 'No inherited explanation is available.'),
          color: white ? 'rgb(245, 245, 245)' : 'rgb(255, 181, 107)' });
        report.reading[white ? 'approved' : 'inherited']++;
      }
      if (sequence < data.totals.actions) {
        await page.locator('#lot-next').click();
        assert.equal(await page.locator('#lot-reading').getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('#lot-action').inputValue(), String(sequence + 1));
        await page.locator('#lot-previous').click();
      }
      await page.locator('#lot-comparison').click();
      await page.locator('#lot-summary').click();
      const nativePanel = await page.locator('#lot-panel').isVisible();
      if (action.recoveries?.length) assert.equal(nativePanel, false, 'Unkeyed recovery fields stay in the exact comparison');
      if (nativePanel) assert.ok(await page.locator('[data-sic-resolution-action="' + sequence + '"]').count(), 'The selected action must exist in the normal summary');
      else assert.match(await page.locator('#lot-status').textContent(), /cannot be matched to reviewed text/);
      await page.locator('#lot-comparison').click();
      await page.locator('#lot-next').click();
      if (sequence < data.totals.actions) assert.equal(await page.locator('#lot-action').inputValue(), String(sequence + 1));
      report.actions.push({ game, sequence, level: action.level, nativeSourceSha: data.sourceSha, screenshot,
        ...(action.recoveries?.length ? {recoveries:action.recoveries.map(row => ({
          operation: row.operation, occurrence: row.occurrence, operationIndex: row.operationIndex,
          fields: Object.fromEntries(Object.entries(row.fields).map(([key, field]) => [key, field.verdict]))
        }))} : {}),
        normalSummaryAvailable: nativePanel, fields: Object.fromEntries(Object.entries(action.fields).map(([key, field]) => [key, field.verdict])) });
    }
  }
  assert.deepEqual(report.errors, []);
  assert.equal(report.reading.approved + report.reading.inherited, report.fields);
  report.verified = true;
} catch (error) {
  report.verified = false; report.failure = error.stack || String(error); throw error;
} finally {
  writeFileSync(join(output, 'viewer-check.json'), JSON.stringify(report, null, 2) + '\n');
  await browser?.close(); server.kill('SIGTERM'); closeSync(log);
  console.log('LOT1_VIEWER_RESULT ' + JSON.stringify({ viewerSha, verified: report.verified, actions: report.actions.length, fields: report.fields, images: report.images, errors: report.errors }));
}
