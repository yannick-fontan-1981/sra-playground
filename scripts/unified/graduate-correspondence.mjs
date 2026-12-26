// A local edit may reveal a remote constraint. Keep the reference
// frozen across clicks. Probe compliant cells in separate episodes and
// do not teach those results to the factual pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {implied,partitions,regularities} from '../../src/gsa/factors/regularities.mjs';
import {scan,contains,midpoint} from '../../src/gsa/factors/scene.mjs';
import {remaining} from '../../src/gsa/factors/insets.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {reviewCase,archive} from './graduate-archive.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

function measure(x,s,n){
  const edits=[];
  for(let y=0;y<s.h;y++)for(let i=0;i<s.w;i++)if(s.rows[y][i]!==n.rows[y][i]&&
    !x.sites.some(b=>contains(b,[i,y])))edits.push([i,y]);
  return {indices:edits};
}
const wrong=(x,v)=>v.flatMap((c,i)=>!x.allowed[i].includes(c)?[i]:[]);
const lookup=(x,s)=>remaining(s,x.sites);
function change(x,s,values,p,credit,n){
  const j=x.sites.findIndex(b=>contains(b,p));
  const open=wrong(x,values),bad=open.includes(j);
  const record={j,prior:open.length,bad,credit,from:values[j],target:x.allowed[j]?.[0]};
  if(credit)return {...record,closes:open.length===1&&bad};
  const after=lookup(x,n);
  const changed=after.flatMap((v,i)=>v===values[i]?[]:[i]);
  const off=measure(x,s,n).indices;
  const directions=[...new Set(off.map(([u,v])=>[s.rows[v][u],n.rows[v][u]].join()))];
  const residual=wrong(x,after).length;
  return {...record,changed,to:after[j],residual,other:off.length,signs:directions};
}
function describe(x){
  const {chosen,points,values}=x.model;
  const alternatives=options=>{
    const programs=partitions(points,options);
    const ranks=regularities(values,programs,options);
    const fits=ranks.filter(t=>t.proposals.every((c,i)=>(c??values[i])===x.allowed[i][0]));
    return {tested:ranks.length,same:fits.length,first:ranks.length>0&&fits.includes(ranks[0])};
  };
  const group=partitions(points).find(t=>JSON.stringify(t.operation)===JSON.stringify(chosen.operation));
  const evidence=wrong(x,values).map(i=>{
    const peers=group.groups.find(g=>g.includes(i));
    return {i,p:points[i],from:values[i],to:x.allowed[i][0],peers:peers.length,
      support:peers.filter(j=>i!==j&&values[j]===x.allowed[i][0]).length,
      camouflage:values.some((v,j)=>v===values[i]&&x.allowed[j][0]===v)};
  });
  return {operation:chosen.operation,masked:chosen.except,sites:x.sites.length,evidence,
    full:alternatives({}),noMask:alternatives({noMask:true}),noClosure:alternatives({noClosureOfGroup:true}),
    noPeriod:alternatives({noPeriod:true}),noReflection:alternatives({noReflection:true})};
}
async function control(b,x,opening){
  const {values}=x.model;
  const j=wrong(x,values)[0];
  const k=values.findIndex((c,i)=>x.allowed[i].includes(c)&&c===values[j]);
  const q=k<0?values.findIndex((c,i)=>x.allowed[i].includes(c)):k;
  const trials=[];
  for(const sequence of [[j,j],[q,q],[j,q],[q,j]]){
    let first=await b.prefix(opening),v=first;
    const rows=[];
    for(const i of sequence){
      const [u,y]=midpoint(x.sites[i]);
      const n=await b.call({action:6,point:{x:u,y}});
      assert.equal(n.levelsCompleted,v.levelsCompleted);
      const s=scan(v.frame);
      rows.push(change(x,s,lookup(x,s),[u,y],false,scan(n.frame)));
      v=n;
    }
    trials.push({sequence,rows,restored:signature(v)===signature(first),signature:signature(v)});
  }
  return {j,q,sameHue:k>=0,trials,commutes:trials[2].signature===trials[3].signature};
}
async function study(r,c){
  reviewCase(r,c.trace,c.audit);
  const events=c.trace.events,levels=[],rows=[];
  const h=dispatcher(r.seed),b=bench(h,r);
  const view=t=>scan(decode(t.frame,t.w));
  let s,level=0,x,counter;
  try{
    for(const [i,t] of events.entries()){
      if(!i||events[i-1].credit){
        s=view(t);level++;counter=new Quantity();
        x=implied(s,{restored:level>1?events[i-1].ref:null})[0];
        assert(x);
        levels.push({level,i,design:describe(x),control:await control(b,x,i)});
      }
      const n=t.credit?undefined:view(events[i+1]);
      const values=lookup(x,s);
      const meter=counter.current;
      const expected=wrong(x,values).length;
      const row={i,level,primary:change(x,s,values,t.xy,t.credit,n)};
      row.other=c.audit.rows[i].forks.flatMap(u=>{
        const p=u.command.point;
        if(!p)return [];
        const credit=u.result.won>=level;
        return [change(x,s,values,[p.x,p.y],credit,!credit&&scan(decode(u.frame,t.w)))];
      });
      if(meter)row.counter={remaining:meter.remaining,expected,seen:meter.seen};
      if(n){
        const result=counter.observe({old:s,next:n,edits:measure(x,s,n),command:{d:t.d,p:t.xy}},i);
        if(row.counter&&result)row.counter.after=result.actual;
      }
      rows.push(row);s=n;
    }
    return {code:r.code,source:r.hash,levels,rows,costs:b.costs};
  }finally{h.close()}
}
export async function diagnose(){
  const {cases}=read(archive),tests=[];
  for(const code of ['DNOI','SYME']){
    const x=await study(sources.find(t=>t.code===code),cases.find(t=>t.code===code));
    tests.push(x);
  }
  return {tests,proof:digest(tests)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const a=await diagnose();
  save(process.argv[2]??evidence+'U148k-relations.json.gz',a);
  for(const t of a.tests)console.log(t.code,t.rows.length,t.rows.filter(u=>u.counter).length,t.costs);
}
