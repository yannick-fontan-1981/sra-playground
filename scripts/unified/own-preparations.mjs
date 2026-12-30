import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {CreditedRelations,representatives} from '../../src/gsa/factors/credited-relations.mjs';
import {fitEnds} from '../../src/gsa/factors/required-observations.mjs';
import {OpportunityMemory} from '../../src/gsa/factors/opportunity-memory.mjs';
import {predict} from './project-preparations.mjs';

const input=x=>({d:x.action,...x.point&&{p:[x.point.x,x.point.y]}});
const valid=c=>Number.isInteger(c.d)&&c.d>=1&&c.d<=6;
export const methods=['uniform','repeat','direct','identity','copy','transform','motion','both','condition'];
export function shortlist(s,menu,history){
  const read=history.read(s);
  const ranked=representatives(s,menu).map(a=>({a,score:a.p?history.scores(read(a)).combined:Infinity}));
  ranked.sort((a,b)=>b.score-a.score);
  return [...new Map(ranked.map(t=>[opKey(t.a),t.a])).values()].slice(0,8);
}
export function positions(rows){
  const probes=new Set();let first=0;
  for(const [i,t]of rows.entries()){
    const c=input(t);
    if(!valid(c)){first=i+1;continue}
    if(!t.credit)continue;
    if(i>first){
      probes.add(i-1);
      if(i>first+1)probes.add(Math.floor((first+i-1)/2));
    }
    first=i+1;
  }
  return probes;
}
export function nominate(s,menu,m){
  const actions=shortlist(s,menu,m.history);
  if(!actions.length)return {actions};
  const proposals=predict(s,m,actions,actions);
  const options=Object.fromEntries(methods.map(k=>{
    const scores=proposals.map(t=>t.scores[k]);
    assert(scores.every(Number.isFinite));
    const high=Math.max(...scores);
    const best=scores.flatMap((v,i)=>Math.abs(high-v)<1e-8?[i]:[]);
    assert(best.length);
    return [k,best];
  }));
  return {actions,options,translations:sum(proposals,t=>+!!t.motion),
    recalled:sum(proposals,t=>+(t.analogs.donors>0))};
}
export function evaluate(q,first,second){
  const {actions,options}=q,n=actions.length;
  const i=actions.findIndex(t=>sameCommand(t,first)),j=actions.findIndex(t=>sameCommand(t,second));
  const selected=Object.fromEntries(methods.map(k=>{
    const ids=options?.[k]??[];
    const chosen=i<0||j<0?-1:i*n+j;
    const heads=ids.filter(a=>Math.floor(a/n)===i);
    return [k,{first:heads.length/Math.max(1,ids.length),pair:ids.includes(chosen)?1/ids.length:0,
      unique:ids.length===1,agreed:ids.length===1&&ids[0]===chosen}];
  }));
  return {selected,present:i>=0&&j>=0,first:i>=0};
}
export function drill(rows){
  const history=new CreditedRelations(),m={history,experience:new OpportunityMemory(),fit:fitEnds([])};
  const probes=positions(rows),cases=[];
  let s=scan(rows[0].view);
  for(const [i,r]of rows.entries()){
    if(probes.has(i)){
      const q=nominate(s,r.menu,m);
      const first=input(r),second=input(rows[i+1]);
      assert(valid(first)&&valid(second)&&!r.credit);
      cases.push({i,episodes:history.episodes.length,terminal:rows[i+1].credit,
        ...q,...evaluate(q,first,second)});
    }
    const next=rows[i+1]&&scan(rows[i+1].view),c=input(r);
    if(!valid(c))history.restart();
    else{
      if(!r.credit)m.experience.observe(history,s,c,next,r.menu);
      history.advance(s,c,next,r.credit);
      if(r.credit)m.fit=fitEnds(history.episodes);
    }
    s=next;
  }
  return cases;
}
const totals=rows=>{
  const n=f=>Math.round(1e6*sum(rows,f))/1e6;
  const rates=Object.fromEntries(methods.map(k=>[k,Object.fromEntries(['first','pair','unique','agreed']
    .map(f=>[f,n(t=>Number(t.selected[k][f]))]))]));
  return {n:rows.length,offered:n(t=>+t.present),first:n(t=>+t.first),games:new Set(rows.map(t=>t.code)).size,rates};
};
export function summarize(list){
  const all=list.flatMap(t=>t.cases.map(v=>({...v,code:t.code})));
  const terminal=t=>t.terminal,warm=t=>t.episodes&&t.terminal;
  const samples={all:()=>true,terminal,warm,intermediate:t=>!t.terminal,cold:t=>t.terminal&&!t.episodes,
    extrapolated:t=>warm(t)&&t.translations,analog:t=>warm(t)&&!t.translations&&t.recalled};
  return Object.fromEntries(Object.entries(samples).map(([k,f])=>[k,totals(all.filter(f))]));
}
export async function experiment(input,out,part,count){
  assert(Number.isInteger(part)&&part<count&&count>0);
  const protocol=digest(read(evidence+'U450d-protocol.json')),list=[];
  const previous=read(evidence+'U449d-prospects.json.gz');
  assert.equal(previous.summary.proof,digest(previous.records));
  for(const [j,code]of successes.entries()){
    if(part>=0&&j%count!==part)continue;
    const path=join(out,code+'.json.gz');
    const proof=previous.records.find(t=>t.code===code).input;
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(input,code+'.json.gz'));
      assert.equal(proof,digest(data.examples));
      save(path,{code,protocol,proof,hash:data.hash,cases:drill(data.examples)});
    }
    const result=read(path);
    assert.equal(result.proof,proof);assert.equal(result.code,code);assert.equal(result.protocol,protocol);
    list.push(result);console.log(j,result.cases.length);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),groups:summarize(list)};
    save(evidence+'U450e-proposals.json.gz',{list,summary});
    save(evidence+'U450e-proposals.json',summary);
    console.log(methods.join(' '));
    for(const [k,t]of Object.entries(summary.groups))
      console.log(k,t.n,t.offered,...Object.values(t.rates).map(v=>v.first.toFixed(2)+'/'+v.pair.toFixed(2)+'/'+v.unique));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await experiment(input,out,Number(i),Number(n));
}
