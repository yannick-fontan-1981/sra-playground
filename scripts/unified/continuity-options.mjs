// Paired post-denial options in development C. The two permissions
// change only the selection after the same computation.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {gunzipSync,gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {material,target as historical} from './continuity-revision.mjs';
import {menus} from './continuity-draw.mjs';
import {trajectory} from './continuity-trials.mjs';
import {session,replay} from './continuity-session.mjs';
import {checksum} from './continuity-seals.mjs';

export const options={
  previous:{reuse:false,open:false},reuse:{open:false},explore:{reuse:false,open:true},
  together:{open:true},shortest:{simple:true},direct:{open:true},only:{reuse:'only',open:true}
};
export const target='docs/unified/evidence/U802-options.json.gz';
const config=(k,v)=>({recourse:v,...k==='direct'&&{direct:true}});
export async function measure(){
  const records=[];
  for(const id of menus.keys()){
    const {problems,parent}=material(id);
    const item={};
    const order=Object.entries(options);
    for(const [k,v]of id%2?order.reverse():order)item[k]=await session(problems,parent,config(k,v));
    records.push(item);
  }
  return records;
}

export const credit=t=>t.report.stop==='credit';
function cell(){
  return {n:0,solved:0,credits:0,moves:0,resets:0,local:0,altered:0,improved:0,
    extra:[],loss:[],expansions:0,edges:0,searches:0,branches:0,cuts:0,ms:0,decisions:{}};
}
function approval(t){
  const {recourse,restart,charge}=t;
  return {restart,op:t.inferred?.ops,decision:recourse.choice.result[recourse.scope],
    select:recourse.selected,mode:recourse.mode,cost:charge};
}
function firstChange(now,other){
  let k=0;
  while(k<now.actions.length&&now.actions[k]===other.actions[k])k++;
  if(k===now.actions.length&&k===other.actions.length)return;
  let consumed=0,i=0;
  for(const r of now.report.receipts){
    if(consumed+r.cost>k)break;
    consumed+=r.cost;
    i++;
  }
  const a=now.report.proposals[i],b=other.report.proposals[i];
  assert(i>0&&a.recourse&&b.recourse);
  assert.deepEqual(a.charge,b.charge);
  assert.deepEqual(a.recourse.scans,b.recourse.scans);
  assert.deepEqual(a.recourse.choice,b.recourse.choice);
  return {rank:k+1,new:now.actions[k]??null,before:other.actions[k]??null,index:i,
    change:approval(a),other:approval(b),effect:Number(credit(now))-Number(credit(other))};
}
export function summarize(records){
  const before=JSON.parse(gunzipSync(readFileSync(historical))).records;
  const stats=Object.fromEntries(Object.keys(options).map(k=>[k,{regular:cell(),twins:cell()}]));
  const changes=[];
  assert.equal(records.length,menus.length);
  for(const [id,r]of records.entries()){
    const {worlds,problems,parent}=material(id);
    for(const [name,rule]of Object.entries(options)){
      const v=r[name];
      assert.deepEqual(v.options,config(name,rule));
      assert.equal(v.load.loaded,parent.sha256);
      assert.equal(v.episodes.length,problems.length);
      for(const [i,w]of worlds.entries()){
        const address=id+'/'+w.address;
        const c=stats[name][w.reference?'twins':'regular'];
        const selected=v.episodes.slice(2*i,2*i+2);
        const prior=r.previous.episodes.slice(2*i,2*i+2);
        c.n++;
        c.solved+=+selected.every(credit);
        if(selected.every(credit)&&!prior.every(credit))c.extra.push(address);
        if(!selected.every(credit)&&prior.every(credit))c.loss.push(address);
        for(const [j,t]of selected.entries()){
          const on=2*i+j,index=prior[j];
          const old=before[id].transfer.episodes[on];
          assert.equal(t.opening,old.opening);
          replay(problems[on],t);
          assert.deepEqual(t.report.proposals[0],name==='direct'?
            before[id].siblingDirect.episodes[on].report.proposals[0]:old.report.proposals[0]);
          if(name==='direct')assert.equal(trajectory(t),trajectory(r.together.episodes[on]));
          if(name==='previous')assert.deepEqual(t.actions,old.actions);
          if(name!=='direct'){
            const d=firstChange(t,index);
            if(d){
              changes.push({name,address,j,...d});
              c.altered++;
              c.improved+=d.effect;
            }
          }
          c.credits+=+credit(t);
          c.moves+=t.actions.length;
          c.resets+=t.actions.filter(x=>x==='reset').length;
          let used=0;
          for(const [p,q]of t.report.proposals.entries()){
            if(p&&q.inferred?.ops&&!q.restart)c.local++;
            if(p){
              const reason=q.recourse.choice.result[q.recourse.scope].reason;
              c.decisions[reason]=(c.decisions[reason]??0)+1;
              if(q.restart)assert.equal(t.actions[used++],'reset');
              else if(q.inferred?.ops)assert(t.actions[used]!=='reset');
              if(q.inferred?.ops)
                assert.deepEqual(t.actions.slice(used,used+q.inferred.ops.length),q.inferred.ops);
              if(q.restart)used--;
            }
            if(t.report.receipts[p])used+=t.report.receipts[p].cost;
          }
          assert.equal(used,t.actions.length);
          const {cost}=t.report;
          for(const k of ['expansions','edges','searches'])c[k]+=cost[k];
          c.cuts+=cost.limits;
          c.branches=Math.max(c.branches,cost.branches);
          c.ms+=t.cycle.reduce((x,y)=>x+y,0);
        }
      }
    }
  }
  return {stats,changes};
}

export function verify(file=target){
  const data=JSON.parse(gunzipSync(readFileSync(file)));
  assert.equal(checksum(data.summary),checksum(summarize(data.records)));
  return data.summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=target,go]=process.argv.slice(2);
  if(go==='--write'){
    const records=await measure(),summary=summarize(records);
    writeFileSync(file,gzipSync(JSON.stringify({records,summary}),{level:8}),{flag:'wx'});
  }
  const {stats}=verify(file);
  for(const [k,v]of Object.entries(stats))for(const t of [v.regular,v.twins])
    console.log(k,t.n,t.solved,t.moves,t.local,t.resets,t.altered,t.credits,t.cuts,t.loss.length);
}
