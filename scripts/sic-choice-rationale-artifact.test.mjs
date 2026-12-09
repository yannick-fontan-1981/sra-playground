import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { artifactEntries, artifactJson, artifactLines, artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { acquireCampaignArchives, selectCampaignArtifacts } from './sic-choice-rationale-campaign-download.mjs';

test('archive members are verified and streamed with the same bytes as uncompressed files', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-audit-archive-'));
  try {
    const plain = join(root, 'plain'); mkdirSync(plain);
    const metadata = JSON.stringify({ note: 'évidence conservée', count: 2 });
    const rows = '{"action":1,"why":"before"}\n{"action":2,"why":"after"}\n';
    writeFileSync(join(plain, 'receipt.json'), metadata); writeFileSync(join(plain, 'audit.jsonl'), rows);
    const archive = join(root, 'compressed.zip');
    const created = spawnSync('python3', ['-c', "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],'w',zipfile.ZIP_DEFLATED); z.write(sys.argv[2], 'receipt.json'); z.write(sys.argv[3], 'audit.jsonl'); z.close()", archive, join(plain, 'receipt.json'), join(plain, 'audit.jsonl')]);
    assert.equal(created.status, 0, created.stderr?.toString());
    assert.deepEqual(await artifactJson(join(archive, 'receipt.json')), JSON.parse(metadata));
    assert.deepEqual(await Array.fromAsync(artifactLines(join(archive, 'audit.jsonl'))), [{ action: 1, why: 'before' }, { action: 2, why: 'after' }]);
    assert.deepEqual(await artifactDigest(join(archive, 'audit.jsonl')), { bytes: Buffer.byteLength(rows), sha256: createHash('sha256').update(rows).digest('hex') });
    assert.deepEqual(await artifactDigest(join(plain, 'audit.jsonl')), await artifactDigest(join(archive, 'audit.jsonl')));
    await assert.rejects(artifactJson(join(archive, 'absent.json')), /expected one archive member/);
    assert.deepEqual([...artifactEntries(root).keys()].sort(), ['compressed', 'plain']);
    mkdirSync(join(root, 'compressed'));
    assert.throws(() => artifactEntries(root), /Ambiguous/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('artifact selection includes every declared lot and excludes reports or different source revisions', () => {
  const sha = 'a'.repeat(40), other = 'b'.repeat(40);
  const artifact = (type, attempt = 1, source = sha) => ({ name: `choice-rationale-${type}-${source}-attempt-${attempt}`, expired: false });
  const selected = selectCampaignArtifacts([artifact('inventory'), artifact('lot-04'), artifact('lot-04', 2),
    artifact('lot-04', 3), artifact('lot-05'), artifact('report'), artifact('lot-06', 1, other)], sha, 2);
  assert.equal(selected.length, 3);
  assert.ok(selected.some(item => item.name === artifact('lot-04', 2).name));
  assert.ok(selected.some(item => item.name === artifact('lot-05').name));
  assert.throws(() => selectCampaignArtifacts([artifact('lot-04')], sha, 1), /No inventory/);
  assert.throws(() => selectCampaignArtifacts([{ ...artifact('inventory'), expired: true }], sha, 1), /expired/);
});

test('an incomplete archive is retried and a missing lot cannot produce a complete acquisition receipt', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-audit-download-')), sha = 'a'.repeat(40);
  try {
    const inventoryName = `choice-rationale-inventory-${sha}-attempt-1`, lotName = `choice-rationale-lot-04-${sha}-attempt-1`;
    const zip = (name, member, value) => {
      const path = join(root, name + '.zip'), metadata = join(root, name + '.json');
      writeFileSync(metadata, JSON.stringify(value));
      const made = spawnSync('python3', ['-c', "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],'w'); z.write(sys.argv[2],sys.argv[3]); z.close()", path, metadata, member]);
      assert.equal(made.status, 0); return readFileSync(path);
    };
    const inventory = zip(inventoryName, 'manifest.json', { sourceSha: sha, groups: [{ label: '04' }] });
    const lot = zip(lotName, 'receipt.json', { candidateSha: sha });
    const metadata = (name, id, bytes) => ({ name, id, expired: false, digest: 'sha256:' + createHash('sha256').update(bytes).digest('hex') });
    let inventoryRequests = 0, lotRequests = 0;
    const fetcher = async url => {
      if (url.includes('/runs/')) return new Response(JSON.stringify({ artifacts: [metadata(inventoryName, 1, inventory), metadata(lotName, 2, lot)] }));
      if (url.endsWith('/1/zip')) { inventoryRequests++; return new Response(inventoryRequests === 1 ? inventory.subarray(0, 7) : inventory); }
      if (url.endsWith('/2/zip')) { lotRequests++; return new Response(lot); }
      throw new Error('Unexpected endpoint');
    };
    const acquired = await acquireCampaignArchives({ root: join(root, 'good'), repo: 'owner/repo',
      sources: [{ runId: 9, sourceSha: sha, attempt: 1 }], token: 'mock', fetcher });
    assert.equal(acquired.length, 2); assert.equal(inventoryRequests, 2); assert.equal(lotRequests, 1);
    const resumed = await acquireCampaignArchives({ root: join(root, 'partial-retry'), repo: 'owner/repo',
      sources: [{ runId: 9, sourceSha: sha, attempt: 2 }], token: 'mock', fetcher, inventoryOnly: true });
    assert.equal(resumed.length, 1); assert.equal(resumed[0].name, inventoryName);
    assert.equal(lotRequests, 1, 'A replay job acquires only its original frozen inventory, not the completed lots.');
    assert.deepEqual(JSON.parse(readFileSync(join(root, 'partial-retry/manifest.json'), 'utf8')),
      { sourceSha: sha, groups: [{ label: '04' }] });
    await assert.rejects(acquireCampaignArchives({ root: join(root, 'missing'), repo: 'owner/repo',
      sources: [{ runId: 9, sourceSha: sha, attempt: 1 }], token: 'mock', fetcher: async url => url.includes('/runs/')
        ? new Response(JSON.stringify({ artifacts: [metadata(inventoryName, 1, inventory)] })) : new Response(inventory) }), /missing expected replay lot 04/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
