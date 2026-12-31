// U734. Grade 1 only. Sealed checker of the access projects of the relay.
// Public A diagnostics only. No output enters the historical proposer.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {digest} from './harness.mjs';
import {openCode} from './discovery-roster.mjs';
import {adaptive,playback} from './coexistence.mjs';
import {replay} from './replay.mjs';
import {createCoexistence} from '../../src/gsa/knowledge/atlas/coexistence.mjs';
import {opening,watch,settle} from '../../src/gsa/knowledge/common/continuity.mjs';

const archive='docs/unified/evidence/U723b-coexistence.json.gz';
const cases=['DIM6','SS07','SS18'];
const product=()=>JSON.parse(gunzipSync(readFileSync(archive)));
const controls={model:{},forget:{forgetEntry:true},locked:{fixed:true},blind:{withoutCarrier:true}};

// Independent retrospective computation at equal geometry. No intention,
// window registration or indexed memory needed, only the contiguous past.
function direct(frames,i,w){
  const here=frames[i];
  const place=f=>f?.now?.agents?.[w.actor];
  const linked=f=>f&&f.now.agents.length===here.now.agents.length&&
    f.centers.length===here.centers.length&&f.centers.every((c,j)=>c===here.centers[j]);
  const next=frames[i+1];
  if(!linked(next)||next.at!==here.at+1||place(next)==null)return 'unknown';
  if(place(here)!==w.via||place(next)===w.via)return 'wait';
  if(place(next)!==w.beyond)return 'revised';
  for(let j=i-1;j>=0;j--){
    const f=frames[j];
    if(!linked(f)||f.at!==here.at-(i-j)||place(f)==null)return 'unproven';
    if(place(f)!==w.via)return place(f)===w.beyond?'returned':'crossed';
  }
  return 'unproven';
}
function delta(b,a,center){
  if(!center||b.levelsCompleted!==a.levelsCompleted)return null;
  const [x,y]=center.split(',').map(Number);
  let count=0;
  for(let i=y-1;i<=y+1;i++)for(let j=x-1;j<=x+1;j++)
    if(b.frame[i]?.[j]!==a.frame[i]?.[j])count++;
  return count;
}

export async function inspect(row){
  openCode(row.code);
  assert(cases.includes(row.code)&&row.view==='native');
  const observers=Object.entries(controls).map(([arm,opts])=>[arm,watch(opts)]);
  const pending=[],frames=[],reviews=[],timings=[];
  function audit(phase,_,choices){
    if(phase==='before'){
      const p=choices.motion?.proof;
      // Copy before the gesture. No postcondition may change this snapshot.
      const start=performance.now();
      const f=opening(p?.evidence,p?.access,p?.at);
      const offers=observers.map(([arm,reader])=>{
        const t=performance.now(),facts=reader.observe(f);
        return [arm,facts,performance.now()-t];
      });
      timings.push({total:performance.now()-start,arms:offers.map(x=>x[2])});
      const predictions=Object.fromEntries(offers.map(([k,v])=>[k,v]));
      frames.push(f);
      pending.push({predictions,seal:digest([f,predictions])});
      assert.equal(row.events[frames.length-1].seal,digest(choices));
    }
    if(phase==='receive')reviews[frames.length-1]=structuredClone(choices.motion?.accessReview?.items);
  }
  const verified=await playback(row,createCoexistence('relay',adaptive,{audit}),'verify');
  assert.equal(frames.length,row.events.length);
  const windows=[];
  const pixels=await replay(row,(b,a,i)=>{
    const f=frames[i],r=pending[i],n=frames[i+1];
    assert.equal(r.seal,digest([f,r.predictions]));
    if(!f?.windows.length)return;
    assert.equal(f.windows.length,reviews[i].length);
    const actual=settle(f,r.predictions.model,n);
    const forget=settle(f,r.predictions.forget,n);
    for(const [j,w] of f.windows.entries()){
      const {model,blind,locked}=r.predictions;
      const d=model[j],m=actual[j],z=reviews[i][j];
      const plain=direct(frames,i,w);
      assert.equal(m.passage,plain);
      assert.equal(blind[j].plan.supply,'unknown');
      assert.equal(locked[j].expected,d.expected);
      if(m.actual>=0)assert.equal(f.centers[m.actual],z.position?.join(','));
      windows.push({command:i+1,at:f.at,role:w,claim:d,observed:m,
        fixed:locked[j].plan.supply,forget:forget[j].passage,direct:plain,
        old:{status:z.status,open:z.open},movement:{
          via:delta(b,a,f.centers[w.via]),beyond:delta(b,a,f.centers[w.beyond]),
          replacements:m.replacements.map(x=>delta(b,a,f.centers[x.site]))}});
    }
  });
  assert.deepEqual(verified,pixels);
  return {proof:pixels,observations:frames.length,offered:frames.filter(f=>f?.windows.length).length,
    snapshots:pending.map(t=>t.seal),timings,windows};
}

const count=(ws,fn)=>ws.filter(fn).length;
const distribution=(ws,fn)=>Object.fromEntries(Object.entries(Object.groupBy(ws,fn)).map(([k,v])=>[k,v.length]));
export function result(items){
  const rows=items.flatMap(x=>x.windows);
  const crossings=rows.filter(x=>x.observed.passage==='crossed');
  const times=items.flatMap(x=>x.timings.map(t=>t.arms[0])).sort((a,b)=>a-b);
  return {commands:items.reduce((a,x)=>a+x.proof.count,0),won:items.reduce((a,x)=>a+x.proof.won,0),
    windows:rows.length,offered:items.reduce((a,x)=>a+x.offered,0),
    measured:distribution(rows,x=>x.observed.physical),passage:distribution(rows,x=>x.observed.passage),
    old:distribution(rows,x=>x.old.status),before:count(crossings,x=>x.claim.knownBefore),
    late:count(crossings,x=>!x.claim.knownBefore),
    forget:count(rows,x=>x.forget==='crossed'),withoutHistory:count(rows,x=>
      x.observed.actual===x.role.beyond&&x.claim.verdict!=='pending'),
    changedBoth:count(crossings,x=>x.movement.via>0&&x.movement.beyond>0),
    closure:count(crossings,x=>x.old.open===false),hidden:count(crossings,x=>x.old.open==null),
    supply:distribution(rows,x=>x.claim.plan.supply),locked:distribution(rows,x=>x.fixed),
    replacements:count(rows,x=>x.observed.replacements.some(r=>r.verified)),
    claims:distribution(rows,x=>x.claim.verdict),
    modelMs:{median:times[Math.floor(times.length/2)],p95:times[Math.ceil(times.length*.95)-1],max:times.at(-1)}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const input=product(),items=[],cpu=process.cpuUsage(),start=performance.now();
  for(const code of cases){
    openCode(code);
    const item=await inspect(input.items.find(x=>x.arm==='relay'&&x.origin.code===code).result);
    items.push(item);
    console.log(code,JSON.stringify(result([item])));
  }
  const output={source:digest(input),items,summary:result(items),cpu:process.cpuUsage(cpu),elapsed:performance.now()-start};
  console.log('all',JSON.stringify(output.summary));
  if(process.argv[2])writeFileSync(process.argv[2],gzipSync(JSON.stringify(output)),{flag:'wx'});
}
