// C examiner. Only a functional summary survives the teaching process.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {room,leased} from './sealed-room.mjs';
import {pupil,verify,environment as limits} from './useful-missions.mjs';
import {bill} from './service-trials.mjs';
import {version} from './contrast-school.mjs';
import {streams} from './changing-obligations.mjs';
import {expected} from './service-workshop.mjs';
import {digest,read,save} from '../harness.mjs';

export function bundle(){
  const l=pupil().manifest.listing.filter(([s])=>s.startsWith('src/')).map(
    ([s])=>s.split('/').at(-1).slice(0,-4));
  return room('prospective-reader',l.concat('descriptive-classes','prospective-classes','prospective-inquiry'));
}
export const input=(t,memory)=>({memory,sample:t.sample,limits});
export const isolated={max:0};
export const reserve=t=>t.i!==7&&t.i!==19;
export function courses(data){
  const x=data.filter(t=>t.i===7).map(t=>[t,t.source]);
  const y=data.filter(t=>t.i===19).map(t=>[t,t.source]);
  const disturbance=[x[2][0],[x[2][1][0],x[3][1][1]]];
  // Same feature support and episode costs; only the succession differs.
  const shuffle=g=>g.map(([t,[p]],i)=>[t,[p,g[3-i][1][1]]]);
  const all=[...x,...y];
  const folds=Object.fromEntries(all.map((_,i)=>['omit'+i,all.filter((_,j)=>j!==i)]));
  return {...folds,xy:all,yx:[...y,...x],
    mixed:[...shuffle(x),...shuffle(y)],conflict:[...x,...y,disturbance]};
}
export function inspectIssue(memory,test,record){
  const {response,issue,cost}=record.result;
  bill(cost);
  verify(test,memory,[{result:response}],isolated);
  const outcomes=memory.maintain.map(v=>expected(test.sample,test.origins,memory.allocate[0],v));
  const permission=outcomes.map(t=>t.condition==='yes');
  assert.deepEqual(response.trace.permission,permission);
  const order=memory.maintain.map((t,i)=>[t.handover,i]).sort(([a],[b])=>a<b?-1:a>b?1:0);
  assert.equal(issue.axis,'handover');
  assert.deepEqual(issue.names,order.map(([k])=>k));
  assert.equal(issue.mask,order.reduce((v,[,j],i)=>v|(+permission[j]<<i),0));
  assert.equal(issue.material,new Set(outcomes.map(t=>t.state)).size>1);
  assert.equal(issue.fields.redundant,Number(outcomes.every(t=>t.state==='yes')));
  assert.equal(issue.fields.majority,Number(permission.filter(Boolean).length*2>permission.length));
  assert.equal(issue.fields.tolerance,Number(memory.maintain.every(t=>t.interval==='bounded')));
}
export function inspectClassroom(runs,data){
  const out={};
  assert.deepEqual(Object.keys(runs).sort(),Object.keys(courses(data)).sort());
  for(const [arm,pairs]of Object.entries(courses(data))){
    const entries=runs[arm].result;
    assert.equal(entries.length,pairs.length);
    for(const [i,[t,both]]of pairs.entries()){
      assert(!reserve(t));
      const a=entries[i];
      assert.equal(a.length,2);
      for(const [j,r]of a.entries()){
        inspectIssue(t.memory,both[j],r);
        assert.equal(r.result.cost.calls,j+1);
        assert.equal(r.result.cost.cuts,0);
        assert.equal(r.result.cost.spent.probes,0);
        if(!j)assert(!r.result.change);
        else assert.equal(r.result.change.received,i+1);
      }
    }
    out[arm]=entries.at(-1)[1].result.change.rule;
    if(arm==='xy'||arm==='yx')out[arm[0]]=entries[3][1].result.change.rule;
  }
  return {folds:Array.from({length:8},(_,i)=>out["omit"+i]),full:out.xy,reordered:out.yx,firstX:out.x,firstY:out.y,mixed:out.mixed,revised:out.conflict};
}
export async function school(){
  const b=bundle(),data=streams(),runs={};
  for(const [arm,schedule]of Object.entries(courses(data))){
    runs[arm]=await leased(b,{acquire:true},async read=>{
      const entries=[];
      for(const [t,[a,b]]of schedule){
        const first=await read.send(input(a,t.memory));
        const next=await read.send(input(b,t.memory));
        entries.push([first,next]);
      }
      return entries;
    });
  }
  const policies=inspectClassroom(runs,data);
  return {revision:version(),manifest:b.manifest,runs,policies};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const output=process.argv[2];
  assert(output&&!existsSync(output));
  const data=await school();
  save(output,data);
  assert.equal(digest(read(output)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
