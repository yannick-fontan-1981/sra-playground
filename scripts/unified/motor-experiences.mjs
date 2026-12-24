// Fit a set of competing effects using public before/after observations
// of an unassisted pilot. Different episodes of the same layout count once
// for support. The device's law, state variables and scores do not enter it.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { measureJointTransport } from '../../src/logos-engine/v6-joint-transport.ts';
import { movement } from '../../src/gsa/reaction-study.mjs';
import { read,save,digest,evidence } from './harness.mjs';
import { experiment } from './new-surfaces.mjs';
import { verify } from './outside.mjs';

export const bank=evidence+'U59k-movement.json';
export function extract(before,after,action){
  const deltas=movement(before,after,action-1);
  if(!deltas)return;
  return {reach:Math.max(...deltas.map(x=>x.steps)),spread:deltas.some(x=>!x.direct)};
}
export function projection(witnesses) {
  const motifs=new Map();
  for(const {motif,opening}of witnesses){
    const key=digest(motif);
    if(!motifs.has(key))motifs.set(key,{motif,shapes:new Set()});
    motifs.get(key).shapes.add(opening);
  }
  return [...motifs.values()].filter(e=>e.shapes.size>1)
    .map(({motif:{reach,spread}})=>({kind:'displacement',reach,spread}))
    .sort((a,b)=>+a.spread-+b.spread||a.reach-b.reach);
}
export function derive(){
  const {reg,packets}=read(evidence+'U59k-devbase.json.gz');
  assert.equal(reg.anchor,'development');
  assert.equal(reg.set.length,4);
  const witnesses=[];
  let contacts=0,records=0;
  const unpack=field=>({at:field.player.join(),boxes:[...field.boxes].sort()});
  for(const [i,t]of reg.assays.entries()){
    if(t.arm!=='nobanks')continue;
    const p=packets[i];
    verify(reg,p,t);
    records++;
    const {world,opening}=reg.set[t.layout];
    const device=experiment(world,t.law);
    let board=device.send({type:'load'});
    const targets=[...measureJointTransport(board.frame,[]).targets].map(k=>k.split(',').map(Number));
    for(const [j,s]of p.run.steps.entries()){
      const next=device.send({type:'action',actionId:s.action});
      const prior=measureJointTransport(board.frame,targets);
      const observed=measureJointTransport(next.frame,targets);
      const before=unpack(prior),after=unpack(observed);
      if(digest(before.boxes)!==digest(after.boxes))contacts++;
      const motif=extract(before,after,s.action);
      if(motif)witnesses.push({opening,episode:p.hash,index:j+1,ref:s.after,motif});
      board=next;
    }
  }
  return {source:reg.version.source,registration:digest(reg),records,contacts,witnesses,examples:projection(witnesses)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const result=derive();
  if(process.argv.includes('--write'))save(bank,result);
  assert.deepEqual(read(bank),result);
  console.log(result.records,result.contacts,result.witnesses.length,result.examples);
}
