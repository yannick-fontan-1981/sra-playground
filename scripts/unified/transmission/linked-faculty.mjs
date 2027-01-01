// Examiner only. Use the sealed questions at the time of choice.
// No instructor component is imported in an evaluation worker.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';

export const path='docs/unified/evidence/U858a-linked.json.gz';
export const roster=['LOGI','CATL','HOLE'];
export const inspect=sources=>auditSources(sources,roster);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=process.argv[2];
  const write=root&&root!=='--replay';
  if(write)assert(!existsSync(path));
  const sources=write?originals(root,roster):read(path).sources;
  const dossier=inspect(sources);
  if(write)save(path,{sources,dossier});
  assert.equal(digest(read(path).dossier),digest(dossier));
  if(root==='--replay')await physical(roster);
  console.log(digest(dossier));
}
