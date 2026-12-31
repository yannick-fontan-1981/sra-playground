import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {restore} from './pulse-campaign.mjs';
import {archive,replay} from './pulse-attempt.mjs';
import {assessments} from './pulse-revisions.mjs';
import {families,digest} from './pulse-draw.mjs';

function semanticStep(s){
  const {pre,post}=s;
  if(pre.prior){
    delete pre.prior.total;delete pre.prior.branches;delete pre.prior.calls;
  }
  return digest([pre,post]);
}

export function verifyRevisions(file,dir='docs/unified/evidence'){
  const {rows,names,seed,source,dictionary,checked,summary}=JSON.parse(gunzipSync(readFileSync(file)));
  const subject=names.includes('common')?'common':names.includes('rival')?'rival':'contextual';
  const plan=restore(dir,'draw');
  assert.equal(seed,plan.seed);
  assert.equal(rows.length,576);
  const bank=archive();
  for(const [id,str]of Object.entries(dictionary))bank.rows.set(id,str);
  let count=0;
  assert.deepEqual(assessments(rows,names),summary);
  const lost=[],differences={};
  for(const f of families){
    const reference=restore(dir,f);
    for(const r of rows.filter(t=>t.family===f)){
      const same=t=>t.label===r.label&&t.side===r.side&&t.compact===r.compact&&t.image===r.image&&t.force==null;
      const old=reference.rows.find(same).outputs.transfer;
      const condition=plan.pairs.find(t=>t.family===f&&t.label===r.label);
      const data=r.outputs;
      assert.equal(data.transfer.transcript,old.transcript);
      assert.equal(data[subject].semantic,data[subject+'Direct'].semantic);
      for(const name of names){
        const result=data[name];
        assert.equal(result.semantic,digest(result.steps.map(t=>semanticStep({pre:bank.read(t.pre),post:t.post}))));
        assert(result.times.every(t=>t.branches<=32));
        count+=replay({...condition.worlds[r.side],compact:r.compact},condition.artwork[r.image],result,bank);
      }
      const key=f+'/'+r.label;
      differences[key]??=0;
      differences[key]+=Number(data[subject].won)-Number(old.won);
      if(!data[subject].won&&old.won)lost.push(key);
    }
  }
  assert.equal(count,checked);
  const d=Object.values(differences);
  assert.equal(d.length,72);
  return {source,checked,losses:[...new Set(lost)],bases:{positive:d.filter(v=>v>0).length,
    negative:d.filter(v=>v<0).length,equal:d.filter(v=>!v).length}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(verifyRevisions(process.argv[2])));
