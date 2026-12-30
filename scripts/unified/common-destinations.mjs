import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,evidence,digest} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {runPath} from './branch-tests.mjs';
import {payments} from './reveal-mask.mjs';
import {inspect} from './reveal-effect.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {paths,bodies,inspectArrival,commonEndpoint} from '../../src/gsa/factors/common-endpoint.mjs';

async function replay(row,g){
  const tasks=new Map(g.requests.map(t=>[t.i,t]));
  const older=new Map(g.cases.map(t=>[t.i,t]));
  if(!older.size)return {cases:[],costs:{paid:0,repeated:0,undo:0,reset:0,rebuild:0,attempted:0}};
  const r=await runPath(row,row.steps,async info=>{
    const p=older.get(info.i);if(!p)return;
    const {q,menu,key}=tasks.get(info.i);
    assert.equal(digest(info.state.frame),key);
    assert.deepEqual(info.state.availableActionIds,menu);
    const model=bodies(scan(info.state.frame),q),branches={},seen=new Map();
    for(const [name,commands]of Object.entries(paths(q,menu))){
      const result=await info.branch(commands.map(c=>({action:c.d})),(s,credit,j)=>
        credit||s.state!=='NOT_FINISHED'?null:inspectArrival(s.frame,model,q,commands.slice(0,j+1)),
      (_,n,s)=>s.state!=='NOT_FINISHED'||n<commands.length&&!s.availableActionIds.includes(commands[n].d));
      assert.equal(result.restored,p.base);
      const old=p.branches[name];
      if(old)assert.equal(result.history.length,old.history.length);
      for(const [i,h]of result.history.entries()){
        if(old){
          const t=old.history[i];
          assert.equal(h.after,t.after);assert.equal(h.before,t.before);assert.equal(h.film,t.film);
          assert.equal(h.credited,t.credited);
          assert.equal(h.effect?.matched,t.effect?.matched);
          assert.deepEqual(h.effect?.role,t.effect?.role);
        }
        if(i===0){
          const d=commands[i].d;
          if(seen.has(d))assert.equal(seen.get(d),h.after);
          seen.set(d,h.after);
        }
      }
      branches[name]=result;
    }
    return {branches};
  });
  assert.equal(r.cases.length,g.cases.length);
  return r;
}
export function summarize(rows,list,archive){
  const cases=list.flatMap((r,i)=>r.cases.map(t=>{
    const g=archive.list[i];assert.equal(g.code,r.code);
    const {q}=g.requests.find(u=>u.i===t.i);
    const source=inspect(q,g.cases.find(u=>u.i===t.i).branches,2);
    const observed=Object.fromEntries(Object.entries(t.branches).map(([k,b])=>[k,b.history.map(h=>h.effect)]));
    return {code:r.code,source,observed,one:q.actors.length===1,...commonEndpoint(q,observed)};
  }));
  const group=a=>{
    const fields=Object.keys(cases[0]).filter(k=>typeof cases[0][k]==='boolean');
    return {n:a.length,universes:new Set(a.map(t=>t.code)).size,...Object.fromEntries(fields.map(k=>[k,a.filter(t=>t[k]).length]))};
  };
  const locations={};
  for(const k of ['a','ba','ca','ab','bb','aa','backA','backB']){
    const n=Number(k!=='a'),entries=cases.map(t=>t.observed[k]?.[n]).filter(Boolean);
    const count=f=>entries.filter(f).length;
    locations[k]={seen:entries.length,arrived:count(t=>t.matched),remaining:count(t=>!t.matched&&t.prior),
      mixed:count(t=>!t.matched&&!t.prior&&t.found),covered:count(t=>!t.matched&&t.expected.covered),
      lost:count(t=>!t.matched&&!t.prior&&!t.found)};
  }
  return {...payments(rows,list),all:group(cases),verified:group(cases.filter(t=>t.source.verified)),
    difference:group(cases.filter(t=>t.source.difference)),locations};
}
export async function main(input,out,part,count){
  const {rows}=admitted(input),archive=read(evidence+'U477b-interventions.json.gz');
  const protocol=digest(read(evidence+'U479a-protocol.json')),list=[];
  assert.equal(archive.summary.proof,digest(archive.list));
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz'),parent=archive.list[i];
    assert.equal(parent.code,code);assert.equal(parent.hash,row.hash);
    if(!existsSync(path)){
      assert(part>=0);
      const result=await replay(row,parent);
      save(path,{protocol,code,hash:row.hash,source:parent.proof,...result});
    }
    const t=read(path);
    assert.equal(t.protocol,protocol);assert.equal(t.hash,row.hash);assert.equal(t.source,parent.proof);
    list.push(t);console.log(i,t.cases.length,t.costs.paid);
  }
  if(part<0){
    const summary={protocol,proof:digest(list),source:archive.summary.proof,...summarize(rows,list,archive)};
    assert.equal(summary.all.n,archive.summary.all.attempts);
    assert.equal(summary.difference.n,archive.summary.all.difference);
    save(evidence+'U479b-destinations.json.gz',{summary,list});
    save(evidence+'U479b-destinations.json',summary);
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,out,i,n]=process.argv.slice(2);
  await main(input,out,Number(i),Number(n));
}
