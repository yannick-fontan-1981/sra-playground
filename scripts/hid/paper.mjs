// Shared reader. Keep cited lines and the content identity in the journal,
// never the entire document and never input to a decision policy.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { digest } from './episode.mjs';

export function consult(root,code,{first,last}) {
  assert.match(code,/^[A-Z0-9_-]+$/i);
  const file=code+'_description_raisonnement.md';
  const path=root && join(root,code,file);
  if (!path || !existsSync(path)) return {file,available:false};
  const data=readFileSync(path);
  const lines=data.toString('utf8').split(/\r?\n/);
  assert(Number.isInteger(first) && Number.isInteger(last) && first>=1 &&
    first<=last && last<=lines.length && last-first<20, 'Extrait de 1 à 20 lignes attendu');
  return {file,sha256:digest(data),first,last,available:true,excerpt:lines.slice(first-1,last).join('\n')};
}
