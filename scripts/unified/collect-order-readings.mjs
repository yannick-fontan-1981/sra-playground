// The extractor never opens the outcome of the temporal intervention.
// The only future information supplied is the teacher's unordered pair.
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {digest,evidence,read,save} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {OrderReader} from '../../src/gsa/factors/order-readings.mjs';
const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function features(examples,parent,protocol){
  const questions=new Map(parent.chunks.flatMap(t=>t.branches).filter(t=>!t.omitted)
    .map(t=>[t.i,t.plan[0]]));
  const reader=new OrderReader(protocol),items=[];
  let s=scan(examples[0].view);
  for(const [i,t]of examples.entries()){
    const a=cmd(t),j=questions.get(i);
    if(j!==undefined){
      const b=cmd(examples[j]);
      if(!sameCommand(a,b)&&t.menu.includes(a.d)&&t.menu.includes(b.d)){
        const pair=[a,b].sort((v,w)=>JSON.stringify(v).localeCompare(JSON.stringify(w),'en'));
        const read=reader.prepare(s),record=read(...pair),again=read(pair[1],pair[0]);
        for(const k of Object.keys(record.contrast)){
          assert.deepEqual(record.contrast[k],again.contrast[k].map(([k,n])=>[k,-n]));
        }
        const sign=sameCommand(a,pair[0])?1:-1;
        items.push({i,j,record,sign});
      }
    }
    const n=examples[i+1]&&scan(examples[i+1].view);
    reader.observe(s,a,n,t.credit);
    s=n;
  }
  return {items,costs:reader.edits.counts};
}
export function main(input,library,out,part,count){
  const p=read(evidence+'U496a-protocol.json'),parent=read(evidence+'U451b-prerequisites.json.gz');
  assert.equal(digest(parent.all),parent.summary.proof);
  const {rows}=admitted(input),records=[],protocol=digest(p);
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const file=join(out,row.code+'.json.gz');
    const source=parent.all.find(t=>t.code===row.code);
    assert.equal(source.source,row.hash);
    if(!existsSync(file)){
      assert(part>=0);
      const {examples,hash,digest:proof}=read(join(library,row.code+'.json.gz'));
      assert.equal(hash,row.hash);assert.equal(digest(examples),proof);
      const r=features(examples,source,p);
      save(file,{protocol,source:hash,parent:digest(source),code:row.code,...r});
    }
    const result=read(file);
    assert.equal(result.source,row.hash);assert.equal(result.protocol,protocol);
    assert.equal(result.parent,digest(source));assert.equal(result.code,row.code);
    records.push(result);
    console.log(i,result.items.length,result.items.filter(t=>t.record.changed).length);
  }
  if(part<0){
    const summary={parent:parent.summary.proof,protocol,proof:digest(records)};
    save(evidence+'U496b-readings.json.gz',{records,summary});
    console.log(JSON.stringify(summary));
  }
}
if(import.meta.main){
  const [input,library,out,i,n]=process.argv.slice(2);
  main(input,library,out,Number(i),Number(n));
}
