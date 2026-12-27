import {fixture,panel,commands} from './native-judge.mjs';
import {examine} from '../../src/gsa/grid-inquiry.mjs';
import {diagnoseIdentity,contrastBook,book} from '../../src/gsa/identity-inquiry.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const archive=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U205c-first.json.gz')));
const same=(p,q)=>JSON.stringify(p)===JSON.stringify(q);
const rows=[];
for(const code of panel){
  const create=await fixture(code);
  const initial=create(),before=initial.frame;
  const plan=examine(before,commands);
  const endings=[];
  const trials=commands.map((command,i)=>{
    const g=create();
    assert.deepEqual(g.frame,before);
    const o=g.send(i+1);
    endings.push(g.position());
    return {command,after:o.frame,credit:!!o.levelsCompleted};
  });
  const original=archive.find(r=>r.code===code);
  const replay=same(before,original.before.frame)&&trials.every((t,i)=>same(t.after,original.branches[i].observation.frame));
  if(code!=='HDDM')assert(replay,code);
  const truth=initial.position();
  const still=commands.filter((c,i)=>same(endings[i],truth));
  const grade=policy=>{
    const d=diagnoseIdentity(before,plan,trials,policy);
    return {actor:d.actor?.centre??null,right:d.actor?same(truth,d.actor.centre):null,
      wrongRole:d.supported.includes('misbound'),landmark:d.supported.includes('landmark'),
      blocked:d.blocked,falseStops:d.blocked.filter(c=>!still.includes(c)),fired:d.fired,conflict:d.conflict};
  };
  rows.push({code,replay,truth,still,prior:plan.anchor?.centre,baseline:grade(book),contrast:grade(contrastBook)});
}
for(const arm of ['baseline','contrast']){
  const a=rows.map(t=>t[arm]);
  console.log(arm,a.filter(x=>x.right).length,a.filter(x=>x.right===false).length,
    a.flatMap(x=>x.blocked).length,a.flatMap(x=>x.falseStops).length,rows.flatMap(x=>x.still).length);
}
console.log(rows.filter(r=>!r.replay||!r.contrast.right||r.contrast.wrongRole).map(r=>[r.code,r.truth,r.prior,r.contrast.actor,r.contrast.wrongRole]));
writeFileSync('docs/meta/M04.json',JSON.stringify(rows,null,2)+'\n');
