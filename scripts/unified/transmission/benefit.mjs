// Append a versioned account to the ten historical links. Keep costs
// per arm and per gesture. A game is never multiplied by its clients.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {describe,verify} from './audit.mjs';
import {contrastOf} from './impact.mjs';

const material='docs/unified/evidence/';
export const output=material+'U879b-effects.json.gz';
const details=[
  ['L01','baseline','category','classification après induction, droit de réemploi retiré',1],
  ['L01','classify','near','prédiction appliquée après comparaison aux voisins',1],
  ['L01','baseline','classify','concurrence pour les branches disponibles',53],
  ['L02','order','weak','deuxième question faiblement discriminante',81],
  ['L02','order','initial','première suite admissible',84],
  ['L02','order','pooled','deux propositions réunies sans engagement sur la seconde',41],
  ['L03','seen','unit','coefficients entiers ou une seule occurrence',4],
  ['L03','seen','late','usage du résultat après calcul',1],
  ['L04','seen','unguided','classement avec décompte entier',1],
  ['L04','unit','unitplain','classement avec décompte unitaire',4]
];
export function cooperation(order){
  const [neither,exact,ranked,together]=order;
  assert(order.length===4&&order.every(Number.isSafeInteger)&&Math.min(...order)>=0);
  const rows=Array.from({length:Math.max(...order)},(_,i)=>{
    const flags=order.map(x=>+(x>i));
    const [n,e,r,b]=flags;
    return {level:i+1,flags,interaction:b-e-r+n,exclusive:!n&&!e&&!r&&!!b};
  });
  const score=together-exact-ranked+neither;
  assert.equal(rows.reduce((n,r)=>n+r.interaction,0),score);
  return {order,score,rows};
}
export function cases(){
  const base=read(material+'U878b-cross.json.gz');
  const t=read(material+'U879b-cases.json.gz');
  verify(t);
  const run=(code,arm)=>t.items.find(x=>x.result.code===code&&x.arm===arm).result;
  const links=base.points.map(p=>{
    const checks=details.filter(([id])=>p.id===id).map(([,current,alternative,question,slot])=>{
      const ref=run(p.target,current),trial=run(p.target,alternative);
      const d=contrastOf(ref,trial);
      const {at}=d.first;
      assert.equal(at,slot);
      const evidence=r=>{
        const split=r.events[at-1];
        const {won,gestures,branches,spent,consider}=describe([r]);
        return {won,gestures,hash:r.hash,branches,spent,p95:consider.p95,
          prefix:digest(r.steps.slice(0,at-1)),before:split.before,
          command:split.proof.command??null,point:split.proof.cost,forecast:split.proof.forecasts,
          response:split.review?.reads?.find(v=>v.relation==='registration')??null};
      };
      const a=evidence(ref),b=evidence(trial);
      assert.equal(a.prefix,b.prefix);
      const equalFunds=digest(a.before)===digest(b.before);
      return {current,alternative,question,at,equalFunds,level:ref.steps[at-1].level,
        delta:a.won-b.won,a,b,commands:trial.steps.length};
    });
    if(!checks.length)return {id:p.id,stable:p.stable,at:p.tag,newEvidence:false};
    const module=t.room.manifest.listing.find(([f])=>f.endsWith('/'+p.program+'.mjs'));
    assert(module);
    return {id:p.id,stable:p.stable,at:'U879b',newEvidence:true,program:p.program,
      version:module[1],previous:p.hash,sources:p.sources,target:p.target,
      condition:p.access,free:p.freeAccess,author:p.author,checks};
  });
  const windows=['unitplain','unguided','unit','seen'];
  const interaction=cooperation(windows.map(k=>run('THER',k).won));
  assert.equal(interaction.score,1);
  assert.equal(interaction.rows.filter(t=>t.exclusive).length,0);
  const counts=t.items.reduce((n,r)=>n+r.result.steps.length,0);
  return {source:t.index.source,seal:t.room.manifest.seal,predecessor:digest(base),
    inputs:t.items.length,replays:counts,links,joint:{ids:['L03','L04'],windows,interaction}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=cases();
  if(process.argv[2]==='--write'){assert(!existsSync(output));save(output,result)}
  assert.equal(digest(result),digest(read(output)));
  for(const t of result.links)if(t.newEvidence)for(const r of t.checks)
    console.log(t.id,r.current,r.alternative,r.at,r.a.won,r.b.won,
      r.a.spent.edges,r.b.spent.edges,r.a.p95.toFixed(2),r.b.p95.toFixed(2));
  console.log(result.joint.interaction,digest(result));
}
