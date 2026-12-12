// Run from the repository root against one unmodified native lot archive.
// No game, new decision or explanation admission is requested here.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { resultClauses } from '../src/sic/resolution-language-en.ts';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const [archive, output, expectedSha] = process.argv.slice(2);
assert.ok(archive && output, 'Pass an audit file or extracted archive directory and the report directory');
const file = statSync(archive).isDirectory() ? join(archive, 'candidate.jsonl.audit.jsonl') : archive;
const out = resolve(output);
mkdirSync(out, { recursive: true });
const links = { GRIL: [[40, 29], [41, 32], [42, 35], [72, 61]], PIPE: [[49, 42], [50, 42], [51, 42], [84, 61]] };
if (process.env.SIC_LOT4_VERIFY_REMOVAL === "1") links.WA30 = [[381, 327]];
const focus = process.env.SIC_VIEW_SAMPLE ? JSON.parse(readFileSync(process.env.SIC_VIEW_SAMPLE,'utf8')) : null;
const pairs = !focus ? links : Object.fromEntries(Object.entries(focus).map(([g,ns]) => [g,ns.map(n=>[n,links[g]?.find(([j])=>j===n)?.[1]??null])]));
const only = process.argv[5];
if (only) assert.ok(Object.hasOwn(pairs,only));
const targets = only ? {[only]:pairs[only]} : pairs;
const expectedCases = Object.values(targets).flat();
const expectedLinks = expectedCases.filter(([,w])=>w).length;
const sha = content => createHash('sha256').update(content).digest('hex');
const audit = createHash('sha256');
const report = { schema: 'sic.lot4.primary-links.v1', nativeReplay: false,
  viewerSha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  registrySha256: sha(readFileSync('src/sic/exact-field-reviews.json')),
  cases: [], links: 0, fields: 0, images: 0, errors: [] };
const data = new Map();
for await (const line of createInterface({ input: createReadStream(file), crlfDelay: Infinity })) {
  audit.update(line + '\n');
  const row = JSON.parse(line);
  const { game, level, sequence: n, summary: step, receipt, sourceSha } = row;
  if (row.kind !== 'action' || !Object.hasOwn(targets, game)) continue;
  report.sourceSha ??= sourceSha;
  assert.equal(sourceSha, report.sourceSha);
  if (expectedSha) assert.equal(sourceSha, expectedSha);
  assert.equal(n, step.action);
  assert.equal(receipt.sequence, n);
  if (!data.has(game)) data.set(game, { game, palette: row.publicBefore.palette, levels: [], index: new Map() });
  const entry = data.get(game);
  assert.equal(n, entry.index.size + 1);
  if (level !== entry.levels.at(-1)?.level) entry.levels.push({ level, phases: [], timeline: [], actions: 0 });
  const current = entry.levels.at(-1);
  current.timeline.push(step);
  current.actions++;
  if (step.completed) current.completedAt = n;
  entry.index.set(n, { level, local: current.actions, step, returned: receipt.nativeCheck?.observationRef,
    before: row.decisionRef, refs: row.decision?.resolutionEvidence?.choice?.evidence });
}
report.auditSha256 = audit.digest('hex');
if (targets.GRIL) assert.equal(data.get('GRIL')?.index.size, 74);
if (targets.PIPE) assert.equal(data.get('PIPE')?.index.size, 84);
const save = () => writeFileSync(join(out, 'lot4-links.json'), JSON.stringify(report, null, 2) + '\n');
const server = await createServer({ server: { host: '127.0.0.1', port: 5187, strictPort: true }, logLevel: 'warn' });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  page.on('pageerror', e => report.errors.push(e.message));
  await page.route('**/retained.html', route => route.fulfill({ contentType: 'text/html', body:
    '<!doctype html><html lang="en"><body><section class="sic-panel"><div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div></section></body></html>' }));
  for (const [game, cases] of Object.entries(targets)) {
    const { levels, palette, index } = data.get(game);
    await page.goto('http://127.0.0.1:5187/retained.html');
    await page.evaluate(async ({ levels, palette, game }) => {
      await Promise.all([import('/src/styles.css'), import('/src/sra-agent.css')]);
      const { renderResolutionSummary } = await import('/src/sic/panel.ts');
      renderResolutionSummary(document.querySelector('.sic-panel'), levels, palette, game);
    }, { levels, palette, game });
    const knownEvidence = new Set();
    for (const { step } of index.values()) {
      if (step.decisionBoard && step.choice) knownEvidence.add(step.choice.capturedAt.observationRef);
      if (step.reasoning?.evidenceRef) knownEvidence.add(step.reasoning.evidenceRef);
      for (const ref of step.evidence ?? []) if (ref.observationRef && index.has(ref.beforeAction ?? ref.action)) knownEvidence.add(ref.observationRef);
    }
    const checkRow = async (n, sample) => {
      const { level, step } = index.get(n);
      const row = page.locator('[data-sic-resolution-action="' + n + '"]');
      assert.equal(await row.count(), 1);
      assert.equal(await row.evaluate(el => document.activeElement === el), true);
      assert.equal(await page.locator('select.sic-resolution-level').inputValue(), String(level));
      const rendered = await row.evaluate(el => ({
        fields: [...el.querySelectorAll('[data-sic-explanation-field]')].slice(0, 3).map(span => ({
          field: span.dataset.sicExplanationField, text: span.textContent, status: span.dataset.sicExplanation,
          color: getComputedStyle(span).color,
        })),
        canvases: [...el.querySelectorAll('canvas')].map(c => [c.width, c.height,
          Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data)]),
      }));
      const present = (field, clause, legacy) => explanationPresentation({ field, clause, legacy, gameCode: game,
        palette, choice: step.choice, knownEvidence, returnedRef: step.reasoning?.evidenceRef });
      const findings = resultClauses(step).map(clause => present('result', clause, step.result));
      const expected = [present('reason', step.reasoning?.why, step.rationale), present('expectation', step.reasoning?.expected, step.expected),
        findings.find(f => f.status === 'composed_qualified') ?? findings[0]];
      const fields = {};
      for (const [i, field] of ['reason', 'expectation', 'result'].entries()) {
        const actual = rendered.fields[i], wanted = expected[i];
        assert.equal(actual.field, field);
        assert.equal(actual.status, wanted.status);
        assert.equal(actual.text, (wanted.status === 'prewritten' ? 'Prewritten explanation · ' : '') + wanted.text);
        assert.equal(actual.color, { prewritten: 'rgb(232, 149, 56)', composed_qualified: 'rgb(227, 225, 223)' }[wanted.status]);
        fields[field] = { status: actual.status, textHash: sha(actual.text), color: actual.color };
        report.fields++;
      }
      const images = [step.decisionBoard?.rows, step.proof?.before, step.proof?.after].filter(Boolean);
      assert.ok(images.length, 'No native image retained at ' + game + ' A' + n);
      for (const rows of images) {
        const bytes = Buffer.from(rows.flatMap(line => line.flatMap(value => {
          const c = palette[value] ?? '#000000';
          return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(255);
        })));
        assert.ok(rendered.canvases.some(([w, h, pixels]) => w === rows[0].length && h === rows.length &&
          bytes.equals(Buffer.from(pixels))), 'Mismatched native image at ' + game + ' A' + n);
        report.images++;
      }
      sample.views.push({ n, level, local: index.get(n).local, fields, images: images.length });
      return row;
    };
    for (const [n, target] of cases) {
      const { step, level, local, refs } = index.get(n);
      const witness = index.get(target);
      const sample = { game, n, level, local, target, targetLevel: witness?.level, targetLocal: witness?.local, views: [] };
      report.cases.push(sample);
      try {
        if (target === null) {
          await page.locator('select.sic-resolution-level').selectOption(String(level));
          await page.locator('.sic-resolution-jump input').fill(String(n));
          await page.locator('.sic-resolution-jump button').click();
          await checkRow(n, sample);
          continue;
        }
        const primary = step.evidence?.filter(ref => ref.primary && ref.action === target && ref.level === witness.level);
        assert.equal(primary?.length, 1, 'Missing or ambiguous primary evidence');
        const ref = primary[0].observationRef;
        assert.ok(ref && target < n && refs?.includes(ref) && witness.returned === ref);
        if (game === 'PIPE') assert.equal(step.choice.facts.rotationProofRef, ref);
        sample.observationRef = ref;
        await page.locator('select.sic-resolution-level').selectOption(String(level));
        await page.locator('.sic-resolution-jump input').fill(String(n));
        await page.locator('.sic-resolution-jump button').click();
        const row = await checkRow(n, sample);
        const line = row.locator('p').filter({ has: page.locator('.sic-resolution-field', { hasText: /^Key earlier observations?$/ }) });
        const link = line.getByRole('button', { name: level === witness.level ? 'Action ' + target :
          'Level ' + witness.level + ', action ' + target, exact: true });
        assert.equal(await link.count(), 1);
        assert.equal(await link.getAttribute('title'), ref);
        await row.screenshot({ path: join(out, game + '-' + n + '.png') });
        await link.click();
        await checkRow(target, sample);
        report.links++;
      } catch (error) { report.errors.push({ game, n, error: String(error).slice(0, 900) }); }
      save();
    }
  }
  assert.deepEqual(report.errors, []);
  assert.equal(report.links, expectedLinks);
  assert.equal(report.fields, 3*(expectedCases.length+expectedLinks));
  report.verified = true;
} finally {
  save();
  console.log('SIC_VISITS '+JSON.stringify(report.cases.flatMap(c=>c.views.map(v=>[c.game,v.n,v.local,Object.values(v.fields).map(f=>f.status==='prewritten'?0:1).join('')]))));
  console.log('SIC_LINKS ' + JSON.stringify({ source: report.sourceSha, viewer: report.viewerSha, fields: report.fields,
    images: report.images, links: report.links, errors: report.errors }));
  await browser?.close();
  await server.close();
}
