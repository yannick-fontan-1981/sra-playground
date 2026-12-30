// Local public fixtures for hypotheses about effects of composition.
// Data are reconstructed from the same admitted reference and checked
// against the previous independent native twin run before reuse.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {run} from './compare-swaps.mjs';

const capture=(i,...frames)=>({i,views:frames.map(rows=>rows.map(t=>Array.from(t)))});
export async function main(input,path,part,count){
  const p=read(evidence+'U514a-protocol.json'),d=read(evidence+'U509b-effects.json.gz');
  const r=read(evidence+'U496b-readings.json.gz');
  assert.equal(digest(d.data),d.summary.proof);assert.equal(digest(r.records),d.summary.parents[0]);
  const {rows}=admitted(input),links=[];
  for(const [i,row]of rows.entries()){
    if(part>=0&&i%count!==part)continue;
    const file=join(path,row.code+'.json.gz'),old=d.data.find(t=>t.code===row.code);
    assert.equal(old.hash,row.hash);
    if(!existsSync(file)){
      assert(part>=0);
      const {protocol,parent,...expected}=old;
      const frames=[];
      const replica=await run(row,r.records.find(t=>t.code===row.code),(...args)=>frames.push(capture(...args)));
      // U509 was stored as JSON and omits an undefined terminal contrast.
      assert.deepEqual(JSON.parse(JSON.stringify(replica)),expected);
      save(file,{frames,link:digest(old),proof:digest(frames)});
    }
    const entry=read(file);
    assert.equal(entry.link,digest(old));assert.equal(digest(entry.frames),entry.proof);
    assert.deepEqual(entry.frames.map(t=>t.i),old.items.filter(t=>t.contrast).map(t=>t.i));
    links.push({code:row.code,source:row.hash,n:entry.frames.length,proof:entry.proof});
    console.log(i,entry.frames.length);
  }
  if(part<0){
    const summary={protocol:digest(p),parent:d.summary.proof,proof:digest(links),costs:d.summary.costs,links};
    save(evidence+'U514b-fixtures.json',summary);
    console.log(summary.proof);
  }
}
if(import.meta.main){
  const [input,path,i,n]=process.argv.slice(2);
  await main(input,path,Number(i),Number(n));
}
