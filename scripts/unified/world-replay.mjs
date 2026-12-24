// Evaluator only. Reconstruct the exact public evidence, in the basis
// of the recorded semantic description, before each historical choice.
// Never expose an action from this file to the decision process.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { digest,evidence,read,save } from './harness.mjs';
import { replay } from './replay.mjs';
import { checked } from './campaign.mjs';
import { inspect } from './panel.mjs';
import { gridPermanence } from '../../src/sic/algebra/grid-permanence.ts';
import { dirs } from '../../src/gsa/causal-relations.mjs';

export function inBasis(rows,ref){
  let local=rows;
  if(ref){
    const [left,top]=ref.origin;
    const dx=dirs[ref.directions[3]],dy=dirs[ref.directions[1]];
    const w=dx[0]?rows[0].length:rows.length,h=dy[0]?rows[0].length:rows.length;
    local=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>
      rows[top+y*dy[1]+x*dx[1]][left+x*dx[0]+y*dy[0]]));
  }
  return local;
}
export function facing(rows,decision){
  const local=inBasis(rows,decision.reference);
  assert(decision.exchange.source.endsWith(':frame:'+digest(local).slice(0,16)));
  return local;
}

export function* snapshots(frames,r){
  const ds=r.unified.decisions,tracker=gridPermanence();
  assert.equal(frames.length,ds.length);
  for(const [i,d]of ds.entries()){
    const view=d.exchange.expectations.world,frame=frames[i];
    assert(d.exchange.source.endsWith(':frame:'+digest(frame).slice(0,16)));
    if(i===0||ds[i-1].receipt.credit)tracker.reset();
    else tracker.locate(frame);
    const left=tracker.begin(frame);
    assert.equal(left.size,view.tracks);
    for(const t of view.tests)if(t.kind==='motion')assert(left.has(t.track));
    yield {frame,left};
  }
}

export async function record(root,id,first=[]){
  const panel=checked(id+'-native');
  const packets=read(evidence+id+'-learning-receipts.json.gz');
  const order=new Set([...first,...panel.rows.map(t=>t.code)]);
  assert.equal(order.size,panel.rows.length);
  for(const code of order){
    const i=panel.rows.findIndex(t=>t.code===code);
    const p=packets[i],row=inspect(p),actual=panel.rows[i];
    for(const key of ['code','fingerprint','source','hash','audit','receipt'])assert.equal(actual[key],row[key]);
    const r=p.receipt;
    const name=root+'/'+code+'.json.gz';
    const ds=r.unified.decisions;
    let saved;
    if(existsSync(name))saved=read(name);
    else{
      const frames=[];
      const b=await replay(row,(before,_,j)=>frames.push(facing(before.frame,ds[j])));
      assert.equal(b.physical,actual.physical);
      saved={expected:row.receipt,frames};
    }
    assert.equal(saved.expected,row.receipt);
    let n=0;
    for(const _ of snapshots(saved.frames,r))n++;
    if(!existsSync(name))save(name,saved);
    console.log(code,n);
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,id,first]=process.argv.slice(2);
  await record(root,id,first?.split(','));
}
