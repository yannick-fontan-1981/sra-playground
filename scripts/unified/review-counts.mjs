// Reduce observed predicates to the number of changes in order to
// measure whether reading their identities is necessary for a review.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {bundle,learn} from './review-after-action.mjs';
import {include} from './predict-order.mjs';
import {relevance,orientation} from '../../src/gsa/factors/review-first.mjs';

const avg=xs=>sum(xs)/xs.length;
const names=['binary','exact','signed','scalar','nonlinear'];
export function statistics(delta){
  const n=delta.length,positive=delta.filter(t=>t[1]===1).length;
  const k=n?Math.floor(Math.log2(n))+1:0;
  return {binary:Number(n!==0),exact:n,signed:positive+'/'+(n-positive),scalar:n,nonlinear:k};
}
function add(m,k,v){
  if(!m.has(k))m.set(k,[]);
  m.get(k).push(v);
}
function group(k,g,b){return [k,g,b].join(':')}
export function coarse(donors,model){
  const all=new Map(),signed=new Map(),level=new Map();
  for(const w of donors){
    const positive=new Map(),votes=new Map(),baseline=new Map();
    const examples=w.examples.filter(t=>t.required);
    for(const x of examples){
      const k=x.record.kind;
      for(const [j,t]of x.sides.entries()){
        const value=relevance(model.weights,k,t.measured),s=statistics(t.measured);
        const correct=(j===0?1:-1)===x.sign?1:-1;
        for(const n of ['binary','exact','signed','nonlinear']){
          add(positive,group(k,n,s[n]),value);
          if(n==='nonlinear')add(votes,group(k,n,s[n]),correct);
        }
        add(baseline,k,[s.scalar,correct]);
      }
    }
    for(const [k,values]of positive)add(all,k,avg(values));
    for(const [k,values]of votes)add(signed,k,avg(values));
    for(const [k,values]of baseline){
      const mean=avg(values.map(t=>t[0]));
      const dev=Math.sqrt(avg(values.map(t=>(t[0]-mean)**2)));
      const slope=dev?avg(values.map(([n,q])=>q*(n-mean)))/dev:0;
      add(level,k,{mean,dev,slope});
    }
  }
  return (kind,delta)=>{
    const s=statistics(delta),mean=model.means.get(kind)??0;
    const q={};
    for(const n of ['binary','exact','signed','nonlinear']){
      const cells=all.get(group(kind,n,s[n]))??[];
      q[n]=cells.length?avg(cells)-mean:0;q[n+'Support']=cells.length;
    }
    const ns=signed.get(group(kind,'nonlinear',s.nonlinear))??[];
    q.supervised=ns.length?avg(ns):0;
    const levels=level.get(kind)??[];
    q.scalar=levels.length?avg(levels.map(t=>t.dev?t.slope*(s.scalar-t.mean)/t.dev:0)):0;
    q.fallback=q.exactSupport?q.exact:q.binary;
    q.full=relevance(model.weights,kind,delta)-mean;
    return q;
  };
}
const arms=['start',...names,'fallback','supervised','full'];
function compare(w,donors,ref,settings){
  assert.deepEqual(donors.map(t=>t.code),ref.donors);
  const base=learn(donors,settings),reader=coarse(donors,base);
  const results=[];
  for(const t of w.examples){
    const h=ref.answers.find(x=>x.i===t.i);assert.equal(h.sign,t.sign);
    const initial=orientation(base.before,t.forecast).preference;
    const kind=t.record.kind;
    for(const [j,first]of (initial?[Math.sign(initial)]:[-1,1]).entries()){
      const facts=t.sides[first===1?0:1].measured;
      const scores=reader(kind,facts);
      const switches=Object.fromEntries(arms.map(k=>[k,Math.abs(initial)+(scores[k]??0)< -settings.reviewMargin-1e-9]));
      const expected=h.prior[j];
      assert.equal(first,expected.first);assert.equal(switches.full,expected.choices.mean);
      results.push({i:t.i,first,kind,correct:first===t.sign,required:t.required,mass:initial?1:.5,
        changes:facts.length,support:scores.exactSupport,signedSupport:scores.signedSupport,switches});
    }
  }
  return {code:w.code,results};
}
export function analyse(items){
  const count=f=>sum(items.filter(f),x=>x.mass);
  const n=count(()=>true),ordered=count(t=>t.required),prior=count(t=>t.required&&t.correct);
  const table={};
  for(const k of arms){
    const flip=t=>t.switches[k];
    const good=count(t=>flip(t)&&t.required&&!t.correct);
    const bad=count(t=>flip(t)&&t.required&&t.correct);
    const switched=count(flip);
    const only=count(t=>flip(t)&&!t.switches.full),other=count(t=>!flip(t)&&t.switches.full);
    const fullBetter=count(t=>t.required&&flip(t)!==t.switches.full&&t.switches.full!==t.correct);
    const fullWorse=count(t=>t.required&&flip(t)!==t.switches.full&&t.switches.full===t.correct);
    table[k]={switched,extra:2*switched,good,bad,net:good-bad,points:prior+good-bad,only,other,fullBetter,fullWorse};
  }
  return {n,ordered,prior,table};
}
export function main(){
  const p=read(evidence+'U512a-protocol.json'),settings=read(evidence+'U500a-protocol.json');
  const ref=read(evidence+'U500b-review.json.gz'),r=read(evidence+'U499b-material.json.gz');
  const a=read(evidence+'U496b-readings.json.gz'),b=read(evidence+'U493c-adjacent.json.gz');
  assert.deepEqual(r.summary.parents,[digest(a.records),digest(b.all)]);
  assert.equal(digest(r.data),ref.summary.parent);assert.equal(digest(ref.records),ref.summary.proof);
  const {sets}=exclusions(read(evidence+'U28-bank.json.gz').identities);
  const worlds=bundle(include(a.records,b.all),r.data);
  const records=worlds.map(w=>compare(w,worlds.filter(t=>!sets.get(w.code).has(t.code)),ref.records.find(t=>t.code===w.code),settings));
  const entries=records.flatMap(t=>t.results),all=analyse(entries);
  assert.equal(all.table.full.net,ref.summary.prior.metrics.mean.net);
  const deltas=records.map(w=>analyse(w.results).table);
  const difference=ds=>({better:ds.filter(t=>t>0).length,worse:ds.filter(t=>t<0).length,
    net:sum(ds),withoutBest:sum(ds)-Math.max(...ds)});
  const worldsNet=Object.fromEntries(arms.map(k=>[k,{vsStart:difference(deltas.map(x=>x[k].net)),
    fullVsArm:difference(deltas.map(x=>x.full.net-x[k].net))}]));
  const summary={protocol:digest(p),parent:ref.summary.proof,proof:digest(records),all,worldsNet,
    supported:analyse(entries.filter(t=>t.support>=p.minimumDonors)),
    absent:analyse(entries.filter(t=>!t.support)),zero:analyse(entries.filter(t=>!t.changes))};
  if(process.argv.includes('--save')){
    save(evidence+'U512b-counts.json.gz',{summary,records});save(evidence+'U512b-counts.json',summary);
  }
  console.log(JSON.stringify(arms.map(k=>[k,all.table[k].switched,all.table[k].net,worldsNet[k].vsStart.withoutBest])));
}
if(import.meta.main)main();
