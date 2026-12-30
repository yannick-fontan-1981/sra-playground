import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {catalogue} from './recipient-options.mjs';
import {recentlyMoved} from '../../src/gsa/factors/credited-relations.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function collect(examples,record){
  const times=new Map(record.items.map(t=>[t.i,t.j])),items=[];
  let s=scan(examples[0].view),motion;
  for(const [i,t]of examples.entries()){
    const next=examples[i+1];
    const a=cmd(t),n=next&&scan(next.view);
    if(times.has(i)){
      assert(!t.credit&&next);
      const menu=catalogue(s,a,n,t.menu,next.menu,motion);
      const j=times.get(i),target=cmd(examples[j]);
      const label=menu.findIndex(t=>sameCommand(t.command,target));
      const options=menu.map(({command,...q})=>q);
      const drawn=next.menu.includes(target.d);
      items.push({i,j,label,drawn,options});
    }
    motion=!n||t.credit?undefined:recentlyMoved(s,a,n,motion);s=n;
  }
  return items;
}
export function main(input,library,out,part,count){
  const p=read(evidence+'U503a-protocol.json'),a=read(evidence+'U496b-readings.json.gz');
  assert.equal(digest(a.records),a.summary.proof);
  const {rows}=admitted(input),data=[],protocol=digest(p);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const file=join(out,row.code+'.json.gz');
    const r=a.records.find(t=>t.code===row.code);
    assert.equal(r.source,row.hash);
    if(!existsSync(file)){
      assert(part>=0);
      const {examples,hash,digest:proof}=read(join(library,row.code+'.json.gz'));
      assert.equal(hash,row.hash);assert.equal(digest(examples),proof);
      save(file,{code:r.code,protocol,source:r.source,parent:digest(r),items:collect(examples,r)});
    }
    const result=read(file);
    assert.equal(result.protocol,protocol);assert.equal(result.source,row.hash);
    assert.equal(result.parent,digest(r));assert.equal(result.items.length,r.items.length);
    data.push(result);
    console.log(i,result.items.length,sum(result.items,t=>t.options.length));
  }
  if(part<0){
    const xs=data.flatMap(t=>t.items);
    const summary={protocol,proof:digest(data),parent:a.summary.proof,n:xs.length,
      options:sum(xs,t=>t.options.length),drawn:xs.filter(t=>t.drawn).length,seen:xs.filter(t=>t.label>=0).length};
    save(evidence+'U503b-candidates.json.gz',{data,summary});console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,library,out,i,n]=process.argv.slice(2);
  main(input,library,out,Number(i),Number(n));
}
