/** Acquire one complete archive at a time; never expand the cumulative journals. */
import assert from 'node:assert/strict';
import { createWriteStream, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { artifactDigest, artifactJson } from './sic-choice-rationale-artifact.mjs';

export function selectCampaignArtifacts(artifacts, sourceSha, attempt) {
  assert.match(sourceSha, /^[a-f0-9]{40}$/);
  assert.ok(Number.isSafeInteger(attempt) && attempt > 0);
  const selected = new Map();
  const pattern = new RegExp(`^choice-rationale-(inventory|lot-[0-9]{2})-${sourceSha}-attempt-([1-9][0-9]*)$`);
  for (const artifact of artifacts) {
    const match = pattern.exec(artifact.name);
    if (!match || Number(match[2]) > attempt) continue;
    const previous = selected.get(match[1]);
    if (!previous || Number(match[2]) > previous.attempt) selected.set(match[1], { ...artifact, attempt: Number(match[2]) });
  }
  assert.ok(selected.has('inventory'), `No inventory artifact for ${sourceSha}`);
  for (const artifact of selected.values()) assert.equal(artifact.expired, false, `${artifact.name}: expired artifact`);
  return [...selected.values()].sort((a, b) => a.name.localeCompare(b.name));
}
async function apiJson(url, token, fetcher) {
  const response = await fetcher(url, { headers: { Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  assert.ok(response.ok, `GitHub metadata request failed (${response.status})`);
  return response.json();
}
export async function acquireCampaignArchives({ root, repo, sources, token, fetcher = fetch, api = 'https://api.github.com', inventoryOnly = false }) {
  assert.match(repo, /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/);
  assert.ok(token, 'GITHUB_TOKEN is required for authorized artifact downloads');
  mkdirSync(root, { recursive: true });
  const acquired = [];
  for (const source of sources) {
    assert.match(String(source.runId), /^[1-9][0-9]*$/);
    const artifacts = [];
    for (let page = 1; ; page++) {
      const result = await apiJson(`${api}/repos/${repo}/actions/runs/${source.runId}/artifacts?per_page=100&page=${page}`, token, fetcher);
      assert.ok(Array.isArray(result.artifacts)); artifacts.push(...result.artifacts);
      if (result.artifacts.length < 100) break;
    }
    const selected = selectCampaignArtifacts(artifacts, source.sourceSha, source.attempt)
      .filter(artifact => !inventoryOnly || artifact.name.includes('-inventory-'));
    for (const artifact of selected) {
      assert.match(artifact.digest ?? '', /^sha256:[a-f0-9]{64}$/, `${artifact.name}: GitHub archive digest is required`);
      const destination = join(root, artifact.name + '.zip'), partial = destination + '.part';
      let result, failure;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          if (!existsSync(destination)) {
            const response = await fetcher(`${api}/repos/${repo}/actions/artifacts/${artifact.id}/zip`, {
              headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } });
            assert.ok(response.ok && response.body, `${artifact.name}: archive request failed (${response.status})`);
            await pipeline(Readable.fromWeb(response.body), createWriteStream(partial));
            renameSync(partial, destination);
          }
          const digest = await artifactDigest(destination);
          assert.equal('sha256:' + digest.sha256, artifact.digest, `${artifact.name}: archive SHA256 mismatch`);
          const metadata = await artifactJson(join(destination, artifact.name.includes('-inventory-') ? 'manifest.json' : 'receipt.json'));
          assert.equal(metadata.sourceSha ?? metadata.candidateSha, source.sourceSha, `${artifact.name}: pinned source`);
          result = { runId: source.runId, artifactId: artifact.id, name: artifact.name, ...digest };
          break;
        } catch (error) {
          failure = error; rmSync(partial, { force: true }); rmSync(destination, { force: true });
          console.warn(`${artifact.name}: attempt ${attempt}/3 failed: ${error.message}`);
        }
      }
      if (!result) throw failure;
      acquired.push(result); console.log(`${artifact.name}: verified ${result.bytes} archive bytes`);
    }
    const inventory = selected.find(item => item.name.includes('-inventory-'));
    const manifest = await artifactJson(join(root, inventory.name + '.zip', 'manifest.json'));
    const labels = inventoryOnly ? [] : manifest.replayLots ?? manifest.groups.map(group => group.label);
    for (const label of labels) assert.ok(selected.some(item => item.name.startsWith(`choice-rationale-lot-${label}-`)),
      `${source.sourceSha}: missing expected replay lot ${label}`);
    if (inventoryOnly) writeFileSync(join(root, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  }
  writeFileSync(join(root, 'archive-acquisition.json'), JSON.stringify({ schema: 'sic.choice-archive-acquisition.v1',
    acquiredAt: new Date().toISOString(), repo, sources, archives: acquired }, null, 2) + '\n');
  return acquired;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const inventoryOnly = process.argv[3] === '--inventory-only';
  const sources = [{ runId: process.env.GITHUB_RUN_ID, sourceSha: process.env.GITHUB_SHA, attempt: Number(process.env.GITHUB_RUN_ATTEMPT) }];
  if (!inventoryOnly && process.env.BASELINE_RUN_ID) sources.push({ runId: process.env.BASELINE_RUN_ID,
    sourceSha: process.env.BASELINE_CAMPAIGN_SHA, attempt: Number.MAX_SAFE_INTEGER });
  if (!inventoryOnly && process.env.RETAINED_BASELINE_RUN_ID) sources.push({ runId: process.env.RETAINED_BASELINE_RUN_ID,
    sourceSha: process.env.RETAINED_BASELINE_CAMPAIGN_SHA, attempt: 1 });
  await acquireCampaignArchives({ root: resolve(process.argv[2] ?? 'parts'), repo: process.env.GITHUB_REPOSITORY,
    sources, token: process.env.GITHUB_TOKEN, inventoryOnly });
}
