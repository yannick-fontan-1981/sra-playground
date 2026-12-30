import assert from 'node:assert/strict';
import {digest,save,read,evidence,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {memories} from '../../src/gsa/factors/paired-menus.mjs';
import {regular,compileEffects,hits,materialize} from '../../src/gsa/factors/compose-consequences.mjs';

export const cutoffs=[1,4,16,24,720];
const sameKey=a=>JSON.stringify([...new Set(a)].sort());
const safe=t=>Number(t.toFixed(5));
const tally=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,v])=>[k,v.length]));
export function* opportunities(d,identities){
  for(const excluded of new Set(exclusions(identities).sets.values())){
    const test=d.data.filter(t=>excluded.has(t.code)),train=d.data.filter(t=>!excluded.has(t.code));
    const bank=memories(train.map(w=>w.items.map(({survey,effects})=>({survey,effects}))));
    for(const {code,items}of test)for(const t of items){
      if(t.skip)continue;
      const {preceding,other,survey}=t;
      const current={context:survey.context,choices:other.map(k=>survey.choices[k])};
      const models=bank(preceding,current);
      if(models.length<2)continue;
      const kind=preceding.survey.choices[preceding.index].channel;
      const opportunities=other.map((k,j)=>({
        j,same:current.choices[j].channel===kind,offers:models.map(m=>m.others[j].facts)}));
      yield {code,i:t.i,donors:train.map(t=>t.code),opportunities,previous:preceding.measured,
        before:models.map(t=>t.first),current,score:j=>t.effects[other[j]].facts};
    }
  }
}
export function programs(rows,previous,same){
  const union=same?[...rows,previous]:rows;
  return {whole:compileEffects(rows,'whole'),family:compileEffects(rows),
    permuted:compileEffects(rows,'permuted'),single:compileEffects(rows,'single'),
    wholeLocal:compileEffects(union,'whole'),familyLocal:compileEffects(union),
    singleLocal:compileEffects(union,'single')};
}
// Keep every original response when the budget suffices. Rank novel
// signatures over the remaining seats, taking out exact duplicates.
export function preserve(compiled,rows,answer,budget){
  const known=new Map(rows.map(row=>[sameKey(row),row]));
  if(known.size>budget)throw Error('Initial set exceeds budget');
  if(known.has(sameKey(answer)))return 1;
  const rank=compiled.evaluate(answer);
  if(rank.below||rank.miss)return 0;
  let {better,equal}=rank;
  for(const row of known.values()){
    const trial=compiled.evaluate(row);
    if(trial.miss||trial.below)continue;
    if(trial.better<rank.better)better--;
    if(trial.better===rank.better)equal--;
  }
  const balance=budget-known.size;
  assert(better>=0&&equal>0);
  return Math.max(0,Math.min(1,(balance-better)/equal));
}
function diagnose(r){
  if(!r.whole.miss)return 'whole';
  if(r.single.miss==='gate')return 'gate';
  if(r.single.miss==='unknown')return 'unknown';
  if(r.single.miss)return 'cannot turn off';
  if(r.family.miss)return 'within block';
  if(r.family.below||hits(r.family,720)===0)return 'rank';
  if(hits(r.family,720)!==1)return 'boundary';
  return 'cross block';
}
function compare(p,answer,offers){
  const results=Object.fromEntries(Object.entries(p).map(([k,m])=>{
    const r=m.evaluate(answer);
    return [k,{...r,size:Number(m.bound),preserved:preserve(m,offers,answer,720)}];
  }));
  return {reason:diagnose(results),visible:regular(answer),novel:!!results.whole.miss,results};
}
function aggregate(a){
  const summary={n:a.length,worlds:new Set(a.map(x=>x.code)).size,reasons:tally(a,x=>x.reason),scores:{},effects:{}};
  if(!a.length)return summary;
  const by=[...Map.groupBy(a,t=>t.code).values()];
  for(const k of Object.keys(a[0].results)){
    const ranks=a.map(t=>t.results[k]),hit=(b)=>sum(ranks,r=>hits(r,b));
    const row={generated:sum(ranks,r=>Math.min(720,r.size)),maximum:Math.max(...ranks.map(r=>r.size)),
      representable:ranks.filter(r=>!r.miss).length,preserved:safe(sum(ranks,r=>r.preserved))};
    for(const b of cutoffs)row[b]=safe(hit(b));
    summary.scores[k]=row;
  }
  for(const b of [1,24,720]){
    const h=(x,k)=>hits(x.results[k],b);
    const compare=(k,l)=>x=>h(x,k)-h(x,l);
    const tests={static:compare('family','whole'),paid:compare('wholeLocal','whole'),
      combined:compare('familyLocal','whole'),dynamic:compare('familyLocal','family'),
      meaning:compare('family','permuted'),individual:compare('single','family'),
      interaction:x=>h(x,'familyLocal')-h(x,'wholeLocal')-h(x,'family')+h(x,'whole')};
    summary.effects[b]={};
    for(const [k,f]of Object.entries(tests)){
      const d=by.map(t=>sum(t,f)),n=sum(d);
      summary.effects[b][k]={delta:safe(n),gain:safe(sum(a,t=>Math.max(0,f(t)))),loss:safe(sum(a,t=>Math.max(0,-f(t)))),
        better:d.filter(x=>x>1e-7).length,worse:d.filter(x=>x< -1e-7).length,withoutBest:safe(n-Math.max(0,...d))};
    }
  }
  return summary;
}
export function main(){
  const d=read(evidence+'U534b-available.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(d.data),d.proof);
  const decisions=[],examples=[],times={},perWorld={};
  let origins=0;
  for(const {code,i,donors,opportunities:cases,previous,score}of opportunities(d,identities)){
    origins++;perWorld[code]??=donors;
    for(const {j,same,offers}of cases){
      const begin=process.cpuUsage();
      const p=programs(offers,previous,same);
      const elapsed=process.cpuUsage(begin);
      times.allUs=(times.allUs??0)+elapsed.user+elapsed.system;
      // The examiner can see the answer only after all seven programs exist.
      const truth=score(j),t=compare(p,truth,offers);
      decisions.push({code,i,j,same,inputs:offers.length,...t});
      if(t.novel&&regular(truth)&&hits(t.results.familyLocal,24)===1&&examples.length<8&&
        !examples.some(x=>x.code===code)){
        assert(materialize(p.familyLocal,24).some(x=>sameKey(x.facts)===sameKey(truth)));
        examples.push({code,i,j,same,previous,offers,truth,reason:t.reason,rank:t.results.familyLocal});
      }
    }
  }
  assert.equal(origins,478);assert.equal(decisions.length,4104);
  const uses=Object.fromEntries(Object.entries({all:()=>true,novel:x=>x.novel,regular:x=>x.visible,
    unseen:x=>x.novel&&x.visible,same:x=>x.same&&x.visible,different:x=>!x.same&&x.visible,
    revisable:x=>x.same&&x.visible&&x.novel}).map(([k,f])=>[k,aggregate(decisions.filter(f))]));
  const proof=digest({decisions,perWorld,examples});
  const summary={origins,proof,parent:d.proof,partitions:digest(identities),
    protocol:digest(read(evidence+'U536a-protocol.json')),...uses};
  if(process.argv.includes('--save')){
    save(evidence+'U536b-combination.json.gz',{summary,decisions,perWorld,examples});
    save(evidence+'U536b-combination.json',summary);
  }
  console.log(proof,times);console.log(uses.all.reasons);
  console.table(uses.regular.scores);console.table(uses.unseen.effects[720]);
}
if(import.meta.main)main();
