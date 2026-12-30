// Expose exactly one public forecast reversal to a researcher. This file
// never imports the pilot, teacher actions, game code or hidden puzzle state.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {dispatcher} from '../hid/native.mjs';
import {read,digest,evidence,save} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {scan,key,move,vector} from '../../src/gsa/factors/scene.mjs';
import {movedFootprint} from '../../src/gsa/factors/indirect-move.mjs';

export function* encounter(raw,steps){
  const motions=new Map(),ignored=new Set();
  let subject,observation;
  for(const [i,d]of raw.decisions.entries()){
    const p=d.modeling?.question?.precondition;
    if(p?.question!=='place')continue;
    const input=steps[i].action,position=p.forecast.position.split(',').map(Number);
    if(move(input)){
      const delta=vector(p.actor,position);
      if(!delta.some(Boolean)||motions.has(input)&&key(motions.get(input))!==key(delta))ignored.add(input);
      else motions.set(input,delta);
    }
    if(!p.scopes?.length)continue;
    subject??=p.actor;
    observation??=i;
    // The one-step measurement itself is read by the public evaluator.
    yield {i,position,subject,observation,motions:[...motions].filter(([k])=>!ignored.has(k))};
  }
}
export const coords=t=>t.mask.map(([x,y])=>[x+t.x,y+t.y]);
export async function prefix(b,row,u){
  let state,actor,snapshot,source;
  const prior=new Map();
  for(const q of encounter(u,row.steps)){
    if(!state){
      state=await b.prefix(q.observation);
      snapshot=state.frame;source=scan(snapshot);actor=source.label(q.subject);
      assert.deepEqual(actor.p,q.subject);
    }
    if(q.i!==q.observation)assert.equal(signature(state),b.expected(q.i));
    state=await b.advance(q.i);
    const footprint=coords(movedFootprint(actor,q.position));
    const terms=Map.groupBy(footprint,p=>source.label(p));
    const pair=[...terms.keys()];
    for(const [material,coverage]of terms){
      const visible=coverage.map(([x,y])=>state.frame[y][x]);
      assert(visible.every(t=>t===actor.color||t===material.color));
      assert.equal(new Set(visible).size,1);
      const answer=visible[0]===actor.color;
      if(prior.has(material)&&prior.get(material).answer!==answer){
        assert.equal(pair.length,2);
        const index=q.i+1;
        const positions=pair.map(t=>({area:t.area,bbox:t.bbox,identity:t.i,front:t===material}));
        const facts={index,opening:q.observation,position:q.position,motions:q.motions,
          labels:positions,seen:[prior.get(material),{i:q.i,answer,n:coverage.length}],
          original:actor.p,before:digest(snapshot),after:signature(state),menu:state.availableActionIds};
        return {facts,actor,source,material,pair,state};
      }
      prior.set(material,{i:q.i,answer,n:coverage.length});
    }
  }
  throw Error('No verified conflict');
}
export function inputs(dir){
  const {rows}=read(join(dir,'panel.json.gz'));
  assert.equal(rows.length,1);
  const [row]=rows;
  assert.equal(row.hash,digest(row.steps));
  const raw=read(join(dir,row.code+'.json.gz'));
  assert.equal(raw.sha256,digest(raw.receipt));
  return {row,u:raw.receipt.unified};
}
export async function main(dir){
  const {row,u}=inputs(dir),h=dispatcher(row.seed),b=bench(h,row);
  try{
    const {facts}=await prefix(b,row,u);
    const record={protocol:digest(read(evidence+'U548a-protocol.json')),parent:row.hash,
      costs:b.costs,facts,proof:digest(facts)};
    if(process.argv.includes('--save'))save(evidence+'U548b-origin.json',record);
    console.log(JSON.stringify(record));
  }finally{h.close()}
}
if(import.meta.main)await main(process.argv[2]);
