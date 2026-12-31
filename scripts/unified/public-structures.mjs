// Offline examiner. Recreate the level openings only on the fixed
// development paths. Never hand a receiver the next frame or a label.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {registry,openFixed} from './discovery-roster.mjs';
import {digest,read,save,sum} from './harness.mjs';
import {replay} from './replay.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {recognize,publish} from '../../src/gsa/knowledge/common/recognize.mjs';

export function openings(frame,menu){
  const inspect=options=>{
    const bill=measure(initialEffort(),options);
    const values=recognize(frame,menu,bill,options);
    const all=publish(values);
    assert.deepEqual(publish(values,{invert:true,repeat:true}),all);
    const {calls,...payment}=bill.report();
    assert(payment.branches<=32);
    return {all,missing:values.missing,payment};
  };
  const reading=inspect({});
  for(const arm of [{reverseSensors:true},{direct:true}])assert.deepEqual(inspect(arm),reading);
  const {all,missing,payment}=reading;
  return {observation:digest([frame,menu]),relations:digest(all),
    facts:all.map(r=>({relation:r.relation,
      sites:r.places?.length??r.loose.length,
      ...r.open&&{from:r.at,accessible:r.open.length,receivers:r.outlets.length,
        associates:r.association?.members.length??0},
      ...r.targets&&{possible:r.targets.length,orders:new Set(r.targets.map(t=>t.sense)).size},
      ...r.alternatives&&{possible:r.alternatives.length}})),missing,payment};
}
export async function census(){
  const rows=[];
  for(const {code,population,levels,fold} of registry){
    const fixed=openFixed(code),entries=[];
    const played=await replay(fixed,({level,frame,availableActionIds})=>{
      if(level===entries.length+1)entries.push(openings(frame,availableActionIds));
    });
    assert.equal(entries.length,levels);
    rows.push({code,population,levels,fold,replayed:played.count,hash:played.hash,entries});
  }
  assert.equal(sum(rows,t=>t.replayed),7144);
  const all=rows.flatMap(t=>t.entries);
  assert.equal(all.length,270);
  return {rows,summary:{levels:all.length,read:all.filter(t=>t.facts.length).length,
    concurrent:all.filter(t=>t.facts.length>1).length,branches:Math.max(...all.map(t=>t.payment.branches)),
    cuts:sum(all,t=>t.payment.cuts),
    counts:Object.fromEntries(['contact','exchange','match'].map(r=>
      [r,sum(all,t=>t.facts.filter(x=>x.relation===r).length)]))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=process.argv[2]??'docs/unified/evidence/U728b-relations.json.gz';
  const create=process.argv[3]==='freeze';
  if(create){
    assert(!existsSync(file));
    assert.equal(execFileSync('git',['status','--porcelain'],{encoding:'utf8'}),'');
  }
  const results=await census();
  if(create)save(file,{source:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),results});
  const stored=read(file);
  assert.match(stored.source,/^[a-f0-9]{40}$/);
  assert.deepEqual(stored.results,results);
  console.log(stored.source,results.summary);
}
