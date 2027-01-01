// Examiner only. Compare on the same already committed public command.
// Both variants have their own ordinary meter, reset on credit only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {registry,openCode} from './discovery-roster.mjs';
import {read,save,game,digest} from './harness.mjs';
import {replay} from './replay.mjs';
import {publicStudy} from './symbol-survey.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {observeMarks} from '../../src/gsa/knowledge/common/symbol-observations.mjs';
import {indexed} from '../../src/gsa/knowledge/common/symbol-index.mjs';
import {plausible} from '../../src/gsa/knowledge/common/expression-inquiry.mjs';

const address='docs/unified/evidence/U813b-retention.json.gz';
function meter(){
  return {inputs:0,reads:0,needs:0,exhausted:0,edges:0};
}
function compare(ordinary,guarded,record){
  const a=ordinary?.geometry,b=guarded?.geometry;
  if(a){
    if(!b)record.lost++;
    else if(b!==a||digest(ordinary.open)!==digest(guarded.open))record.changed++;
  }
  if(b&&!a)record.added++;
  for(const [k,t]of [['ordinary',ordinary],['indexed',guarded]]){
    const m=record[k];
    m.inputs++;
    if(t.geometry)m.reads++;
    if(t.open?.length)m.needs+=t.open.length;
    if(t.billing.cuts)m.exhausted++;
    m.edges+=t.billing.spent.edges;
  }
}
export function guard(scene,menu,effort,record){
  if(!plausible(scene,menu)){record.early++;return {lack:'unmatched'};}
  const {admit,reason,work}=indexed(scene,menu,effort);
  record.work+=work;
  record.reasons[reason]=(record.reasons[reason]??0)+1;
  return admit?observeMarks(scene,menu,effort):{lack:reason};
}
function fresh(){return {ordinary:meter(),indexed:meter(),early:0,work:0,reasons:{},lost:0,changed:0,added:0}}
export async function inspect(){
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const baseline=read('docs/unified/evidence/U811b-survey.json.gz');
  const total=fresh(),cases={};
  for(const {code}of registry){
    assert.equal(openCode(code).rights,'development-native');
    const episode=h.find(t=>t.code===code),first=baseline.items.find(t=>t.origin.code===code).result;
    const limits=game.get(code).budgets;
    assert.equal(episode.view,'native');
    const t=fresh(),proofs=[];
    let used=0,budget=initialEffort(),ordinal=0;
    const replayed=await replay(episode,(b,a,i,s)=>{
      const prior=first.events[ordinal++];
      if(!prior.outside){
        assert.equal(typeof s.action,'number');
        const input={frame:b.frame,menu:b.availableActionIds,remaining:limits[b.level-1]-used};
        assert.equal(prior.before,digest(input));
        const y=publicStudy(input,(...args)=>guard(...args,t),budget);
        assert.equal(prior.before,digest(input));
        compare(prior.first,y,t);
        compare(prior.first,y,total);
        proofs.push([prior.before,y.geometry??null,y.lack??null,y.billing.spent.edges]);
      }
      if(a.levelsCompleted>b.levelsCompleted){used=0;budget=initialEffort()}
      else used++;
    });
    assert.equal(replayed.hash,episode.hash);
    assert.equal(ordinal,first.events.length);
    cases[code]={...t,proof:digest(proofs),hash:replayed.hash};
    for(const k of ['work','early'])total[k]+=t[k];
    for(const [k,n]of Object.entries(t.reasons))total.reasons[k]=(total.reasons[k]??0)+n;
  }
  return {total,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=await inspect(),out=process.argv[2]??address;
  if(process.argv[2]){assert(!existsSync(out));save(out,r)}
  assert.deepEqual(read(out),r);
  console.log(JSON.stringify(r.total));
  for(const [k,v]of Object.entries(r.cases))if(v.lost||v.changed||v.added)console.log(k,v.lost,v.changed,v.added);
}