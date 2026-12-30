import assert from 'node:assert/strict';
import {digest,save,read,evidence,sum} from './harness.mjs';
import {opportunities} from './combine-consequences.mjs';
import {purposes,chooseFor} from '../../src/gsa/factors/joint-requirements.mjs';
import {regular} from '../../src/gsa/factors/compose-consequences.mjs';

const fixed=x=>Number(x.toFixed(6)),count=xs=>xs.filter(Boolean).length;
const init=()=>({n:0,positive:0,absent:0,all:0,unique:0,selective:0,singleCommand:0,options:0,votes:{}});
const estimate=k=>!['uniform','quantity'].includes(k);
function score(z,correct,methods){
  const hits=count(correct),n=correct.length,forced=hits>0&&hits<n;
  z.n++;z.positive+=+(hits>0);z.absent+=+(hits===0);z.all+=+(hits===n);z.unique+=+(forced&&hits===1);
  z.singleCommand+=+(n===1);z.selective+=+forced;z.options+=n;
  for(const [k,{values,choices}]of Object.entries(methods)){
    const t=z.votes[k]??={points:0,short:0,ties:0,zero:0};
    if(estimate(k))t.sse=(t.sse??0)+sum(values.map((x,i)=>(x-Number(correct[i]))**2));
    if(!forced)continue;
    const points=count(choices.map(i=>correct[i]))/choices.length;
    t.points+=points;t.short+=hits===1?points:0;t.ties+=+(choices.length>1);t.zero+=+(values[choices[0]]===0);
  }
}
function rank({a,b,novel,fresh,options}){
  const methods={};
  for(const k of Object.keys(options[0])){
    const values=options.map(t=>t[k]);
    if(estimate(k)&&values.some(x=>!(x>=0&&x<=1)))throw Error(k+' probability');
    methods[k]={values,choices:chooseFor(values)};
  }
  return {a,b,novel,fresh,methods};
}
function aggregate(records,group){
  const rows=records.map(t=>t.groups[group]).filter(Boolean),out={};
  for(const field of Object.keys(init()))if(field!=='votes')out[field]=sum(rows,t=>t[field]);
  out.worlds=rows.length;out.selectiveWorlds=count(rows.map(t=>t.selective>0));
  out.votes={};
  for(const k of Object.keys(rows[0].votes)){
    const votes=rows.map(t=>t.votes[k]);
    const {points,short,ties,zero}=Object.fromEntries(['points','short','ties','zero'].map(f=>[f,fixed(sum(votes,t=>t[f]))]));
    out.votes[k]={points,short,ties,zero};
    if(estimate(k))out.votes[k].brier=fixed(sum(votes,t=>t.sse)/out.options);
  }
  const compare=(name,base)=>x=>x.votes[name].points-x.votes[base].points;
  const pairs={fixed:compare('product','whole'),local:compare('paid','whole'),both:compare('hybrid','whole'),
    againstActivity:compare('hybrid','activity'),againstSize:compare('hybrid','quantity'),combination:compare('hybrid','paid'),
    separate:compare('separate','whole'),shift:compare('separate','shift'),permission:compare('separate','conditional'),
    interaction:x=>compare('hybrid','paid')(x)-compare('product','whole')(x)};
  out.delta={};
  for(const [k,f]of Object.entries(pairs)){
    const d=rows.map(f),delta=sum(d);
    out.delta[k]={delta:fixed(delta),better:count(d.map(x=>x>1e-7)),worse:count(d.map(x=>x< -1e-7)),
      withoutBest:fixed(delta-Math.max(0,...d))};
  }
  return out;
}
export function main(){
  const d=read(evidence+'U534b-available.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(d.data),d.proof);
  const data=new Map();
  for(const {code,i,donors,opportunities:cases,previous,before,score:outcomes}of opportunities(d,identities)){
    const tasks=purposes(cases,before,previous).map(rank);
    if(!data.has(code))data.set(code,{code,donors,forecasts:[],groups:{}});
    const {groups,forecasts}=data.get(code);
    forecasts.push([i,digest(tasks)]);
    // All choices for this situation have been fixed, including ties.
    const truth=cases.map(({j})=>outcomes(j));
    const family=cases.every(t=>t.same)?'same':cases.some(t=>t.same)?'mixed':'different';
    for(const t of tasks){
      const correct=truth.map(f=>regular(f)&&f.includes(t.a)&&f.includes(t.b));
      for(const group of ['total',family,t.novel?'novel':'ordinary',t.fresh?'localOnly':t.novel?'disjoint':'intact']){
        score(groups[group]??=init(),correct,t.methods);
      }
    }
  }
  const records=[...data.values()],groups={};
  for(const group of new Set(records.flatMap(t=>Object.keys(t.groups))))groups[group]=aggregate(records,group);
  const summary={proof:digest(records),parent:d.proof,partitions:digest(identities),
    protocol:digest(read(evidence+'U538a-protocol.json')),groups};
  if(process.argv.includes('--save')){
    save(evidence+'U538b-uses.json.gz',{summary,records});
    save(evidence+'U538b-uses.json',summary);
  }
  console.log(summary.proof);
  console.table(Object.fromEntries(Object.entries(groups).map(([k,{n,selective,absent,all,unique}])=>[k,{n,selective,absent,all,unique}])));
  console.table(groups.total.votes);console.table(groups.novel.votes);
}
if(import.meta.main)main();
