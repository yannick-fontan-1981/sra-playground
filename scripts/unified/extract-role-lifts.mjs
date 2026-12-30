import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {catalogue} from './recipient-options.mjs';
import {recentlyMoved} from '../../src/gsa/factors/credited-relations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {liftRoles,relationWords} from '../../src/gsa/factors/lift-roles.mjs';
const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
function derive(examples,source){
  const byTime=new Map(source.items.map(t=>[t.i,t]));
  let s=scan(examples[0].view),motion;
  const items=[];
  for(const [i,t]of examples.entries()){
    const next=examples[i+1],a=cmd(t),n=next&&scan(next.view);
    if(byTime.has(i)){
      const menu=catalogue(s,a,n,t.menu,next.menu,motion);
      assert.deepEqual(menu.map(({command,...q})=>q),byTime.get(i).options);
      const start=process.cpuUsage();
      const relations=liftRoles(s,a,n,motion,menu.map(t=>t.command));
      const diff=process.cpuUsage(start);
      items.push({i,relations,time:diff.user+diff.system});
    }
    motion=!n||t.credit?undefined:recentlyMoved(s,a,n,motion);s=n;
  }
  return items;
}
export function main(input,library,out,part,count){
  const p=read(evidence+'U508a-protocol.json'),a=read(evidence+'U503b-candidates.json.gz');
  assert.equal(digest(a.data),a.summary.proof);
  const {rows}=admitted(input),data=[],protocol=digest(p),times=[];
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const file=join(out,row.code+'.json.gz');
    const r=a.data.find(t=>t.code===row.code);
    assert.equal(r.source,row.hash);
    if(!existsSync(file)){
      assert(part>=0);
      const {examples,hash,digest:proof}=read(join(library,row.code+'.json.gz'));
      assert.equal(hash,row.hash);assert.equal(digest(examples),proof);
      save(file,{code:r.code,protocol,source:r.source,parent:digest(r),items:derive(examples,r)});
    }
    const result=read(file);
    assert.equal(result.protocol,protocol);assert.equal(result.source,row.hash);
    assert.equal(result.parent,digest(r));assert.equal(result.items.length,r.items.length);
    times.push(...result.items.map(t=>t.time));
    const items=result.items.map(({time,...t})=>t);
    data.push({code:result.code,items});
    console.log(i,items.length,sum(items,t=>t.relations.length));
  }
  if(part<0){
    const xs=data.flatMap(t=>t.items);
    const summary={protocol,proof:digest(data),parent:a.summary.proof,n:xs.length,vocabulary:digest(relationWords),
      options:sum(xs,t=>t.relations.length),facts:sum(xs,t=>sum(t.relations,r=>r.length)),cpuUs:sum(times)};
    save(evidence+'U508b-roles.json.gz',{data,summary});console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,library,out,i,n]=process.argv.slice(2);
  main(input,library,out,Number(i),Number(n));
}
