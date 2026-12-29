// Replays the frozen development screen, then composes the selected mechanisms.
// No native traces or results enter the screen or the assay.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {scopeOf,anchored} from './variation-report.mjs';
import {catalogue,shortlist,proofKey} from './variation-selection.mjs';
import {screen,signature} from './variation-screen.mjs';
import {instrument,composition,initiate,interpret} from '../../src/gsa/factors/material-compositions.mjs';
import {transportOutcome} from '../../src/gsa/factors/relation-transport.mjs';

export const priorities=()=>JSON.parse(readFileSync('docs/unified/distillation/variations/priorities.json','utf8'));
const scales=[3,2,5,8,4,6,7];
const scope='U277a';
const frequencies=keys=>Object.fromEntries([...Map.groupBy(keys,k=>k)].map(([k,v])=>[k,v.length]));
const changed=state=>state[1].value-state[0].value;
const dist=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
const contrast=t=>t.predictions.edges.slice(0,2).find(e=>dist(e.before,e.after))?.slot;
function apparatus(subject,v,role,n){
  const {contract:{formula,method},samples}=subject;
  const s=instrument({formula,method:role==='P'?method:null,samples,axis:v.key,index:Number(v.id.slice(4))},n);
  for(const i of [0,1])assert.deepEqual(s.binding.apply(i),transportOutcome(formula,subject.expected[i],n));
  return s;
}
export function assay({from,to,u,v,role,invert},n){
  const source=apparatus(from,u,role[0],n),target=apparatus(to,v,role[1],n);
  const left=contrast(source),right=contrast(target);
  if(left==null||right==null)throw Error('No upstream or downstream contrast');
  const x=composition(source,target,{left,right,invert});
  const {route,messages,features,deliver,active,fixed,other}=x;
  const {initial,final}=route;
  assert.equal(route.context,left);
  assert.notDeepEqual(initial.quantity,final.quantity);
  assert.notDeepEqual(initial.reading,final.reading);
  assert.notDeepEqual(active[0].quantity,active[1].quantity);
  assert.notDeepEqual(active[0].reading,active[1].reading);
  assert.deepEqual(fixed,[active[0],active[0]]);
  if(source.method){
    assert.equal(initiate(source,left,{freeze:true}),undefined);
    assert.equal(initiate(source,left,{budget:0}),undefined);
  }
  for(const [i,t] of [initial,final].entries()){
    const message=messages[i];
    assert.equal(interpret(features,message,invert),active[i].cell%2);
    assert.equal(active[i].cell%2,t.value^Number(invert));
    assert.deepEqual(deliver(message.slice(0,1)),active[i]);
    assert.equal(deliver(message.map(()=>null)),undefined);
    assert.equal(deliver([{unrecognized:true}]),undefined);
    if(features.length>1){
      assert.equal(deliver([message[0],messages[1-i][1]]),undefined);
      const masked=[null,...message.slice(1)];
      assert.deepEqual(deliver(masked),active[i]);
    }
    if(target.method){
      assert.equal(deliver(message,right,{budget:0}).action,'keep');
      for(const [context,r] of [[right,active[i]],[1-right,other[i]]]){
        if(r.action==='probe'){
          assert.equal(r.verdict,'changed');
          assert.equal(deliver(message,context,{freeze:true}).verdict,'stationary');
        }else assert.deepEqual(r.reading,context===right?other[i].reading:active[i].reading);
      }
    }
  }
  const interaction=changed(active)-changed(fixed);
  assert.notEqual(interaction,0);
  const alternate=changed(other);
  const decision=target.method?active[0].action===active[1].action?'unchanged':active[1].action:'model';
  const boundary=!alternate?'vanishes':alternate===-interaction?'reverses':'persists';
  return {n,left,right,initial,final,featureCount:features.length,witness:features[0],active,fixed,other,
    interaction,boundary,decision};
}
export function campaign(catalog=catalogue(),list=priorities()){
  const {book,ideas,entries}=catalog;
  const pick=shortlist({catalog});
  const review=scopeOf(book,scope);
  const anchors=anchored(pick,review.rows);
  const {summary,accepted}=screen(catalog,pick,anchors);
  const ranked=new Map(accepted.map((p,k)=>[p.i,{...p,rank:k+1}]));
  assert.equal(list.length,100);
  assert.equal(new Set(list.map(t=>t.id)).size,list.length);
  const rows=list.map(({id,pair,group,hypothesis,challenge})=>{
    const item=ranked.get(Number(id.slice(1))-1);
    assert(item&&/^C\d{6}$/.test(id),'Invalid or unscreened candidate '+id);
    const {i,w,z,a,b,role,kind,rank,weight,features}=item;
    const from=book[w],to=book[z],u=ideas[a],v=ideas[b],invert=entries[w].p.neg;
    assert.equal(pair,[from.id,role[0],u.id].join('.')+'~'+[to.id,role[1],v.id].join('.'));
    assert(hypothesis.length>=30&&challenge.length>=35);
    const results=scales.map(n=>assay({from,to,u,v,role,invert},n));
    const prediction=pick.proofs[proofKey(u.bits,v.bits,invert,role)];
    const agrees=results.every(t=>t.left===prediction.left&&t.right===prediction.right&&
        t.boundary===prediction.conditional&&t.interaction===prediction.delta);
    const stable=results.every(t=>t.decision===results[0].decision&&
        t.interaction===results[0].interaction&&t.boundary===results[0].boundary);
    return {id,pair,group,hypothesis,challenge,i,w,z,a,b,role,kind,invert,weight,features,rank,
      formula:[from.contract.formula,to.contract.formula],
      method:[role[0]==='P'?from.contract.method:null,role[1]==='P'?to.contract.method:null],
      agrees,stable,results};
  });
  const count=xs=>new Set(xs).size;
  const measures=rows.flatMap(t=>t.results);
  const totals={
    selected:rows.length,roles:frequencies(rows.map(t=>t.role)),
    types:count(rows.map(t=>t.kind)),ideas:count(rows.flatMap(t=>[t.a,t.b])),
    subjects:count(rows.flatMap(t=>[t.w,t.z])),pairs:count(rows.map(t=>t.w+'-'+t.z)),
    axes:count(rows.flatMap(t=>[ideas[t.a].axis,ideas[t.b].axis])),
    formulas:count(rows.flatMap(t=>t.formula)),methods:count(rows.flatMap(t=>t.method).filter(Boolean)),
    stable:rows.filter(t=>t.stable).length,agrees:rows.filter(t=>t.agrees).length,
    positive:rows.filter(t=>t.results[0].interaction>0).length,negative:rows.filter(t=>t.results[0].interaction<0).length,
    boundaries:frequencies(rows.map(t=>t.results[0].boundary)),decisions:frequencies(rows.map(t=>t.results[0].decision)),
    trials:measures.length,multiple:measures.filter(t=>t.featureCount>1).length,
    interrupted:2*measures.length,
    probes:measures.flatMap(t=>[...t.active,...t.other]).filter(r=>r.action==='probe').length
  };
  return {scope,limits:'Constructed pathways only. Thematic hypotheses and native gains require separate tests.',
    scales,screen:summary,eligible:signature(accepted),chosen:signature(list),totals,rows};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  if(mode)assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-priorities.json.gz';
  const report=campaign();
  if(mode==='--save')writeFileSync(path,gzipSync(JSON.stringify(report)),{flag:'wx'});
  else if(mode==='--check')assert.deepEqual(JSON.parse(gunzipSync(readFileSync(path))),report);
  else assert.equal(mode,undefined);
  console.log(JSON.stringify({screen:report.screen,totals:report.totals,hash:signature(report)}));
}
