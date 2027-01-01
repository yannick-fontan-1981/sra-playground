// The examiner samples two authorised instructor competences with
// costly, differentiated queries. No element of this archive reaches K.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';

export const path='docs/unified/evidence/U865a-inquiries.json.gz';
export const roster=['MIND','DICO'];
export function inspect(sources){
  const dossier=auditSources(sources,roster);
  for(const [i,t]of dossier.entries()){
    const q=sources[i].questions,events=[];
    assert.equal(q.length,t.h.steps);
    for(const [j,row]of q.entries()){
      const m=row?.inference;
      const trial=m?.addresses?.probe?.trial;
      if(trial)events.push({at:j+1,level:t.forecasts[j].level,channel:'arguments',
        scope:m.possible,options:m.addresses.probe.tested,query:trial.query,
        effects:trial.sizes,price:trial.price,reportedWorst:trial.worst});
      if(m?.partition&&m?.query)events.push({at:j+1,level:t.forecasts[j].level,
        channel:'subsets',scope:m.candidates?.length,query:m.query,
        classes:m.partition.map(p=>p.length),phase:m.phase});
    }
    t.decisions=events;
  }
  return dossier;
}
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
  for(const t of dossier)console.log(t.code,t.h.won,t.h.steps,t.k.won,t.k.steps,t.decisions.length);
}
