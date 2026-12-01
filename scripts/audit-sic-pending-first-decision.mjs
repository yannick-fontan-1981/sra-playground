/** Compare the current component with received public commands, stopping at the first divergence. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { reconstructPublicPrefix } from './replay-sic-public-contact-prefix.mjs';

const [manifestPath,receiptPath,outputPath]=process.argv.slice(2);
assert.ok(manifestPath&&receiptPath&&outputPath,'Usage: node scripts/audit-sic-pending-first-decision.mjs MANIFEST RECEIPT OUTPUT');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const manifestBytes=await readFile(manifestPath),receiptBytes=await readFile(receiptPath);
const manifest=JSON.parse(manifestBytes),receipt=JSON.parse(receiptBytes);
assert.equal(receipt.kernel,10,'This diagnostic accepts only the public SS10-core synthetic fixture');
const result=await reconstructPublicPrefix({manifest,receipt,through:receipt.operationCount});
const evidence={schema:'sic-pending-experiment-first-decision-v1',
  meaning:'Received-command component comparison; no autonomous win or whole-course transfer credit',
  sourceEngine:receipt.engine,manifestSha256:hash(manifestBytes),receiptSha256:hash(receiptBytes),
  componentSha256:hash(await readFile(new URL('../src/sic/observed-actor-composition.ts',import.meta.url))),
  matchedOperations:result.rows.filter(row=>row.same).length,
  complete:result.complete,firstMismatch:result.firstMismatch??null,
  pendingExperiment:result.family.state().pendingExperiment??null};
await writeFile(outputPath,JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({complete:result.complete,matchedOperations:evidence.matchedOperations,
  firstMismatch:result.firstMismatch&&{operation:result.firstMismatch.operation,expected:result.firstMismatch.expected,
    offered:result.firstMismatch.offered,receivedStrategy:result.firstMismatch.receivedStrategy,strategy:result.firstMismatch.strategy},
  outputPath},null,2));
