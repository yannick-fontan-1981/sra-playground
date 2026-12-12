import {applyReading} from '../src/sic-lot-1-projection.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync, closeSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { isDeepStrictEqual } from 'node:util';
import { applyExactReview } from './install-sic-clarity-lot-1-viewer.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const output = resolve(process.argv[2]); mkdirSync(output, { recursive: true });
const request = JSON.parse(readFileSync(process.argv[3] ?? 'docs/diagnostics/sic-clarity-lot-1/viewer-request.json', 'utf8'));
assert.equal(request.schema, 'sic.clarity-lot-1-viewer-request.v1');
const subpath = [2,3,4,5,6,7,8,9,10].includes(request.campaign) ? '/campaign-2' : '';
const campaign = subpath ? '&campaign='+request.campaign : '';
const viewerSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const log = openSync(join(output, 'vite.log'), 'w');
// Repeated development loads retain hundreds of transformed modules per
// navigation. Bundle only the retained viewer for the two full passes and
// serve exactly the installed artifacts through the same public paths.
const bundle = request.checkComparisonOrder ? mkdtempSync(join(tmpdir(), 'lot1-preview-')) : null;
if (bundle) {
  const { build } = await import('vite');
  await build({ configFile: false, publicDir: false, logLevel: 'error', build: {
    outDir: bundle, copyPublicDir: false, rolldownOptions: { input: 'sic-lot-1-review.html' },
  } });
  symlinkSync(resolve('public/sic-lot-1-review'), join(bundle, 'sic-lot-1-review'), 'dir');
}
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js',
  ...(bundle ? ['preview', '--outDir', bundle] : []), '--host', '127.0.0.1', '--port', '5198', '--strictPort'],
  { stdio: ['ignore', log, log] });
const origin = 'http://127.0.0.1:5198';
let browser;
const report = { schema: 'sic.clarity-lot-1-browser-review.v1', viewerSha, nativeReplay: false, fields: 0, images: 0, actions: [], links: [], errors: [],
  reading: { approved: 0, inherited: 0 } };
const digest = value => createHash('sha256').update(value).digest('hex');
// Rebuild the expected view from the archived frames and exact review. A
// changed public payload must not become the oracle for its own browser test.
function verifyInstallation(game, data) {
  const directory = 'docs/diagnostics/sic-clarity-lot-1/native-' + data.sourceSha.slice(0, 8);
  const index = JSON.parse(readFileSync(join(directory, 'artifact-index.json')));
  assert.equal(index.sourceSha, data.sourceSha);
  const readArchive = path => {
    const bytes = readFileSync(join(directory, path));
    assert.equal(digest(bytes), index.files.find(file => file.path === path)?.sha256, path);
    return JSON.parse(gunzipSync(bytes));
  };
  const captured = readArchive('viewer/' + game.toLowerCase() + '.json.gz');
  const proof = readArchive(game + '-source-proof.json.gz');
  const review = JSON.parse(readFileSync(join('public/sic-lot-1-review'+subpath, data.artifacts.comparisons)));
  for (const name of ['proof', 'receipt', 'route']) {
    const file = data.artifacts[name];
    assert.equal(digest(readFileSync(join('public/sic-lot-1-review'+subpath, file))),
      index.files.find(row => row.path === file)?.sha256, game + ' frozen ' + name);
  }
  const expected = applyExactReview(captured, proof, review);
  assert.ok(isDeepStrictEqual(data, expected), game + ' must match the independently reviewed archive');
}

function frameHash(rows, palette) {
  const pixels = Buffer.alloc(rows.length * rows[0].length * 4);
  let i = 0;
  for (const row of rows) {
    assert.equal(row.length, rows[0].length);
    for (const ink of row) {
      const value = palette[ink]; assert.ok(value);
      pixels.set(value, i); i += 4;
    }
  }
  return digest(pixels);
}

// Check the current URL and the durable link at every step, including level
// transitions. Bound history changes per document to avoid Chromium throttling.
async function verifyOrder(page, game, data, mode) {
  const reading = mode === 'reading';
  const result = { game, nativeSourceSha: data.sourceSha, actions: 0, levels: 0, approved: 0, inherited: 0,
    operations: 0, images: 0, recoveries: [], sameLevelJoins: 0, levelChanges: 0 };
  const palette = data.palette.map(value => {
    assert.match(value, /^#[0-9a-f]{6}$/i);
    return Buffer.from(value.slice(1) + 'ff', 'hex');
  });
  const links = [['Open frozen source', 'https://github.com/yannick-fontan-1981/sra-playground/tree/' + data.sourceSha],
    ...Object.entries(data.artifacts).map(([name, file]) => [name, origin + '/sic-lot-1-review'+subpath+'/' + file])];
  const chunkSize = 60;
  let level, previous;
  for (let start = 0; start < data.actions.length; start += chunkSize) {
    const chunk = data.actions.slice(start, start + chunkSize);
    await page.goto(origin + '/sic-lot-1-review.html?game=' + game + '&action=' + (start + 1) + (reading ? '&view=reading' : '') + campaign);
    await page.waitForSelector('#lot-' + mode + '[aria-pressed="true"]');
    const rows = await page.evaluate(async ({ length, mode }) => {
      const el = selector => document.querySelector(selector);
      const all = selector => Array.from(document.querySelectorAll(selector));
      const frame = async canvas => {
        const { width, height } = canvas;
        const label = canvas.getAttribute('aria-label');
        const visible = Boolean(canvas.getClientRects().length);
        const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
        const hash = await crypto.subtle.digest('SHA-256', pixels);
        return [label, visible, width, height, Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')];
      };
      // Capture each DOM state before clicking Next. Return only the hashes,
      // not the complete RGBA buffers of a whole level, to the test runner.
      return Promise.all(Array.from({ length }, async (_, i) => {
        if (i) el('#lot-next').click();
        return {
          href: location.href, link: el('#lot-link').href, action: Number(el('#lot-action').value),
          guide: el('#lot-content > h2 + p')?.textContent,
          headings: all('#lot-content h2').map(node => [node.id, node.textContent]),
          pressed: el('#lot-' + mode).getAttribute('aria-pressed'),
          links: all('#lot-proof a').map(a => [a.textContent, a.href]),
          fields: all('#lot-content > section').map(section => {
            const lines = Array.from(section.querySelectorAll('p'));
            return [section.querySelector('h3').innerText, lines.map(node => node.textContent),
              lines.slice(0, mode === 'reading' ? 1 : 2).map(node => getComputedStyle(node).color),
              lines.every(node => Boolean(node.getClientRects().length))];
          }),
          frames: await Promise.all(all('#lot-content canvas').map(frame)),
        };
      }));
    }, { length: chunk.length, mode });
    for (const [i, action] of chunk.entries()) {
      const row = rows[i], id = game + ' A' + action.sequence + ' ' + mode;
      assert.equal(action.sequence, start + i + 1);
      assert.equal(row.action, action.sequence, id);
      if (action.coordinateGuide) assert.equal(row.guide, action.coordinateGuide, id);
      assert.equal(row.link, row.href, id);
      assert.deepEqual(row.links, links, id);
      const params = new URL(row.href).searchParams;
      assert.equal(params.get('campaign'), subpath ? String(request.campaign) : null, id);
      assert.deepEqual([params.get('game'), params.get('action'), params.get('view'), row.pressed],
        [game, String(action.sequence), reading ? 'reading' : null, 'true'], id);
      assert.equal(row.headings[0][1].split(' · ').slice(0, 3).join(' · '),
        game + ' · Level ' + action.level + ' · Action ' + action.sequence, id);
      if (action.level !== level) {
        ++result.levels;
        assert.equal(action.level, result.levels, id);
        level = action.level;
      }
      const operations = [action, ...action.recoveries ?? []];
      assert.equal(row.headings.length, operations.length, id);
      assert.equal(row.fields.length, operations.length * 3, id);
      assert.equal(row.frames.length, operations.length * 2, id);
      for (const [j, op] of operations.entries()) {
        ++result.operations;
        if (j) {
          assert.equal(op.sequence, action.sequence, id);
          assert.equal(op.operationIndex, result.operations, id);
          assert.deepEqual(row.headings[j], [op.operation + '-' + op.occurrence,
            (op.operation === 'reset' ? 'Reset' : 'Undo') + ' after action ' + action.sequence], id);
          result.recoveries.push({ sequence: op.sequence, operation: op.operation, operationIndex: op.operationIndex });
        }
        const labels = j ? ['Before recovery', 'After recovery'] : ['Before the command', 'After the command'];
        for (const [k, rows] of [op.before, op.after].entries()) {
          assert.deepEqual(row.frames[2 * j + k], [labels[k], true, rows[0].length, rows.length, frameHash(rows, palette)], id);
          ++result.images;
        }
        if (previous) {
          if (previous.level === level) {
            assert.equal(row.frames[2 * j][4], previous.after, id + ' must start from the preceding return');
            ++result.sameLevelJoins;
          } else ++result.levelChanges;
        }
        previous = { level, after: row.frames[2 * j + 1][4] };
        for (const [k, key] of ['reason', 'expectation', 'result'].entries()) {
          const field = op.fields[key], white = field.verdict === 'approved';
          assert.ok(white || field.verdict === 'rejected', id);
          if (white) assert.ok(field.candidate?.trim(), id);
          const legacy = 'Prewritten explanation: ' + (field.legacy ?? 'No inherited explanation is available.');
          const candidate = 'Candidate (' + field.verdict + '): ' + (field.candidate ?? 'No composed explanation is available.');
          const orange = 'rgb(255, 181, 107)', color = white ? 'rgb(245, 245, 245)' : 'rgb(195, 198, 207)';
          const texts = reading ? [white ? field.candidate : legacy] : [legacy, candidate, field.reviewNotes];
          const colors = reading ? [white ? color : orange] : [orange, color];
          assert.deepEqual(row.fields[3 * j + k], [['Why', 'Check', 'Observed'][k], texts, colors, true], id + ' ' + field.id);
          ++result[white ? 'approved' : 'inherited'];
        }
      }
      ++result.actions;
    }
  }
  assert.equal(result.levels, data.totals.levels);
  assert.equal(result.actions, data.totals.actions);
  assert.equal(result.recoveries.length, data.totals.recoveries ?? 0);
  assert.equal(result.operations, data.totals.operations ?? data.totals.actions);
  assert.equal(result.sameLevelJoins + result.levelChanges, result.operations - 1);
  assert.equal(result.approved + result.inherited, data.totals.fields);
  return result;
}

try {
  for (let i = 0; ; i++) {
    try { const r = await fetch(origin + '/sic-lot-1-review.html'); if (r.ok) break; } catch {}
    assert.ok(i < 120, 'The retained viewer server must start');
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  report.chromium = browser.version();
  report.requestId = request.requestId;
  report.server = bundle ? 'vite-preview' : 'vite-dev';
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  page.on('pageerror', error => report.errors.push(error.message));
  for (const [game, sequences] of Object.entries(request.actions)) {
    const bytes = gunzipSync(readFileSync('public/sic-lot-1-review'+subpath+'/viewer/' + game.toLowerCase() + '.json.gz'));
    let data = JSON.parse(bytes);
    if (request.checkComparisonOrder === true) verifyInstallation(game,data);
    if([3,4,5,6,7,8,9,10].includes(request.campaign)) {
      const folder=request.campaign===10 ? 'tenth' : request.campaign===9 ? 'ninth' : request.campaign===8 ? 'eighth' : request.campaign===7 ? 'seventh' : request.campaign===6 ? 'sixth' : request.campaign===5 ? 'fifth' : request.campaign===4 ? 'fourth' : 'third';
      const seals=request.campaign===10 ? 'src/sic-lot-1-tenth-seals.json' : request.campaign===9 ? 'src/sic-lot-1-ninth-seals.json' : request.campaign===8 ? 'src/sic-lot-1-eighth-seals.json' : request.campaign===7 ? 'src/sic-lot-1-seventh-seals.json' : request.campaign===6 ? 'src/sic-lot-1-sixth-seals.json' : request.campaign===5 ? 'src/sic-lot-1-fifth-seals.json' : request.campaign===4 ? 'src/sic-lot-1-fourth-seals.json' : 'src/sic-lot-1-seals.json';
      const root='public/sic-lot-1-review'+subpath+'/';
      const relative=folder+'/'+game+'.json.gz';
      const raw=gunzipSync(readFileSync(root+relative));
      assert.equal(digest(raw),JSON.parse(readFileSync(seals))[game]);
      const patch=JSON.parse(raw);
      assert.equal(patch.proofSha256,digest(readFileSync(root+data.artifacts.proof)));
      data=applyReading(data,patch,digest(bytes),folder);
      assert.equal(data.artifacts['Reviewed changes'],relative);
      if(patch.recheckSha256)assert.equal(digest(readFileSync(root+data.artifacts['Additional native capture'])),patch.recheckSha256);

      // A valid document with the wrong seal must never display a reviewed field.
      if([4,5,6,7,8,9,10].includes(request.campaign) && !report.rejectedAlteredPatch) {
        const target=origin+'/sic-lot-1-review'+subpath+'/'+relative;
        const reject=route=>route.fulfill({status:200,contentType:'application/json',body:raw.toString()+' '});
        await page.route(target,reject);
        await page.goto(origin+'/sic-lot-1-review.html?game='+game+'&action=1'+campaign);
        await page.waitForFunction(()=>document.querySelector('#lot-status')?.textContent.includes('The field review changed.'));
        assert.equal(await page.locator('#lot-content > section').count(),0);
        await page.unroute(target,reject);
        report.rejectedAlteredPatch=true;
      }
    }
    assert.equal(data.sourceSha, request.nativeSources[game]);
    if (request.checkComparisonOrder === true) {
      report.comparisonOrder ??= [];
      report.comparisonOrder.push(await verifyOrder(page, game, data, 'comparison'));
    }
    if (request.checkReadingOrder === true) {
      report.readingOrder ??= [];
      report.readingOrder.push(await verifyOrder(page, game, data, 'reading'));
    }
    for (const [name, file] of Object.entries(data.artifacts)) {
      const response = await page.request.get(origin + '/sic-lot-1-review'+subpath+'/' + file, { headers: { 'Accept-Encoding': 'identity' } });
      assert.equal(response.status(), 200, game + ' ' + name + ' link');
      const body = await response.body();
      const stored = readFileSync('public/sic-lot-1-review'+subpath+'/' + file);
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
      await page.goto(origin + '/sic-lot-1-review.html?game=' + game + '&action=' + sequence + campaign);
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
      const png = await page.screenshot({ path: join(output, screenshot), fullPage: true });
      // Check the painted frames too. Canvas pixels alone do not reveal a
      // board hidden behind another element or cut off by its container.
      const crops = await page.evaluate(async base64 => {
        const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        const area = document.createElement('canvas');
        area.width = bitmap.width; area.height = bitmap.height;
        const ctx = area.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(bitmap, 0, 0); bitmap.close();
        return Array.from(document.querySelectorAll('#lot-content canvas'), board => {
          const rect = board.getBoundingClientRect();
          const x = Math.round(rect.left + scrollX), y = Math.round(rect.top + scrollY);
          const width = Math.round(rect.width), height = Math.round(rect.height);
          const pixels = ctx.getImageData(x, y, width, height).data;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(board, x, y, width, height);
          const expected = ctx.getImageData(x, y, width, height).data;
          if (!pixels.every((byte, i) => byte === expected[i])) throw new Error('Screenshot differs from the verified board');
          return [x, y, width, height];
        });
      }, png.toString('base64'));
      assert.equal(crops.length, images.length);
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
      const nearRecovery = data.actions.some(row => row.recoveries?.length
        && row.level === action.level && sequence >= row.sequence - 1 && sequence <= row.sequence + 2);
      if([5,6,7,8,9,10].includes(request.campaign))assert.equal(nativePanel,true,game+' '+sequence+' ordinary summary unavailable');
      if (nearRecovery) assert.equal(nativePanel, true, 'Normal summary must be accessible on both sides of a recovery');
      if (action.recoveries?.length) {
        const rendered = await page.locator('[data-sic-resolution-action]').evaluateAll(rows => rows.map(row => ({
          sequence: Number(row.dataset.sicResolutionAction),
          fields: Array.from(row.querySelectorAll('[data-sic-explanation-field]'), span => ({
            channel: span.dataset.sicExplanationField,
            recovery: span.closest('[data-sic-resolution-recovery]')?.dataset.sicResolutionRecovery ?? null,
          })),
        })));
        const index = rendered.findIndex(row => row.sequence === sequence);
        assert.ok(index >= 0);
        if (index > 0) assert.equal(rendered[index - 1].sequence, sequence - 1);
        if (index + 1 < rendered.length) assert.equal(rendered[index + 1].sequence, sequence + 1);
        assert.deepEqual(rendered[index].fields, operations.flatMap((op, i) =>
          ['reason', 'expectation', 'result'].map(channel => ({
            channel, recovery: i ? [op.operation, sequence, i].join(':') : null,
          }))));
      }
      if (nativePanel) {
        const row=page.locator('[data-sic-resolution-action="' + sequence + '"]');
        assert.equal(await row.count(),1,'The normal summary must contain the selected command exactly once');
        const spans=await row.locator('[data-sic-explanation-field]').evaluateAll(nodes=>nodes.map(node=>({
          channel:node.dataset.sicExplanationField,status:node.dataset.sicExplanation,
          text:node.textContent,prewritten:node.classList.contains('sic-prewritten-explanation'),
          color:getComputedStyle(node).color,
        })));
        assert.equal(spans.length,expectedFields.length);
        report.normalSummary ??= {composed_qualified:0,prewritten:0,absent:0};
        for(const [i,span] of spans.entries()){
          const field=expectedFields[i];
          assert.equal(span.channel,['reason','expectation','result'][i%3]);
          assert.ok(Object.hasOwn(report.normalSummary,span.status));
          assert.equal(span.prewritten,span.status==='prewritten');
          if(span.prewritten) assert.equal(span.color,'rgb(232, 149, 56)');
          if(span.status==='composed_qualified'){
            assert.equal(field.verdict,'approved');
            assert.equal(span.text.replace(/\s+/g,' ').trim(),field.candidate.replace(/\s+/g,' ').trim());
          }
          ++report.normalSummary[span.status];
        }
      } else assert.match(await page.locator('#lot-status').textContent(), /cannot be matched to reviewed text/);
      await page.locator('#lot-comparison').click();
      await page.locator('#lot-next').click();
      if (sequence < data.totals.actions) assert.equal(await page.locator('#lot-action').inputValue(), String(sequence + 1));
      report.actions.push({ game, sequence, level: action.level, nativeSourceSha: data.sourceSha, screenshot, screenshotSha256: digest(png), crops,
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
  if (bundle) rmSync(bundle, { recursive: true, force: true });
  console.log('LOT1_VIEWER_RESULT ' + JSON.stringify({ viewerSha, verified: report.verified, actions: report.actions.length, fields: report.fields, images: report.images, errors: report.errors }));
}
