// Development intervention. Remove a loop ending at the same visible
// position, preserve every predicted position in the succeeding path.
// The historical goal and the selected suffix are examiner inputs only.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,evidence,save,digest} from './harness.mjs';
import {image,collect} from './arrival-views.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {MotionEvents} from '../../src/gsa/factors/couplings.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {trackedOccupant} from '../../src/gsa/factors/motion-view.mjs';
import {ComparisonsOverTime,readComparisons} from '../../src/gsa/factors/condition-witness.mjs';

export function spliceCandidates(series,last,site){
  const options=new Map();
  // Work backwards. Any interruption after the junction disqualifies
  // a locked suffix. There is no fallback to invisible coordinates.
  const path=[];
  let position=site;
  for(let j=series.length-1;j>0;j--){
    const q=series[j];
    if(q.position<0||!move(q.action))break;
    path.unshift({action:q.action,position});position=q.position;
    for(let i=j-1;i>=0;i--){
      const a=series[i];
      if(a.position!==q.position||!a.menu.includes(q.action))continue;
      if(series.slice(i,j).some(t=>!move(t.action)))break;
      let kind='unknown',witness;
      const paired=[];
      for(const [id,t]of last){
        const v=q.readings.get(id),u=a.readings.get(id);
        if(!v||!u||v.holds!==t.holds)continue;
        if(!series.slice(j).every(x=>x.readings.get(id)?.value===v.value))continue;
        paired.push({id,match:t.holds,flipped:u.holds!==v.holds,different:u.value!==v.value});
      }
      if(paired.length){
        witness=paired.find(t=>t.flipped)??paired.find(t=>t.different)??paired[0];
        kind=witness.flipped?'relation':witness.different?'argument':'stable';
      }
      // Keep the shortest segment that witnessed a return, for the
      // latest possible splice in each arm. No trial outcome is known.
      if(!options.has(kind))options.set(kind,{kind,i,j,witness,initial:a.position,path:path.slice()});
    }
  }
  return [...options.values()];
}

export function track(row){
  const {observation:seq,reference:r}=row;
  const detector=new MotionEvents(),history=new ComparisonsOverTime(),series=[];
  const seen=seq.map(image);
  for(let i=0;i+1<seq.length&&!detector.selected;i++)
    if(move(seq[i].d))detector.see(seen[i],seen[i+1],{d:seq[i].d},i);
  const {d:stride,phase,tag}=detector.selected;
  assert.equal(stride,r.pitch);assert.deepEqual(phase,r.phase);
  const grid={stride,phase,tag};
  let site;
  for(const [i,t]of seq.entries()){
    const s=seen[i],m=tiles(s,stride,phase);
    const position=m.cells.indexOf(trackedOccupant(m,tag));
    site??=m.cells.indexOf(m.hit(r.finish));assert(site>=0);
    const readings=readComparisons(s,m,new Set([site]));
    history.observe(readings);
    series.push({position,readings,action:t.d,menu:t.menu});
  }
  const all=[...history.tracks.values()],live=history.live(site),last=series.at(-1).readings;
  const mutable=t=>t.values.size>1,variable=t=>t.outcomes.size>1;
  const count=(arr,f)=>arr.filter(f).length;
  const info={measured:+!!all.length,mutable:+all.some(mutable),variable:+all.some(variable),
    final:+!!live.length,mutableFinal:+live.some(mutable),variableFinal:+live.some(variable),
    matched:+live.some(t=>t.holds),allMatched:+(live.length>0&&live.every(t=>t.holds)),
    matchedVariable:+live.some(t=>variable(t)&&t.holds),changed:+live.some(t=>t.changes>0),
    ambiguous:+(live.some(t=>t.holds)&&live.some(t=>!t.holds)),missing:+!live.length,
    observed:all.length,end:live.length,editedLive:count(live,t=>t.edits>0)};
  return {site,grid,info,queries:spliceCandidates(series,last,site)};
}
export function review(packet){
  const previous=read(evidence+'U402a-views.json');
  assert.equal(previous.source,packet.hash);assert.equal(packet.hash,digest(packet.rows));
  const groups={initial:{},missing:{}},rows=[],arms={};
  for(const [idx,row]of packet.rows.entries()){
    const {grid,site,info,queries}=track(row);
    const kind=previous.rows[idx].initial==='target'?'initial':'missing';
    for(const [k,v]of Object.entries(info))groups[kind][k]=(groups[kind][k]??0)+v;
    for(const t of queries)arms[t.kind]=(arms[t.kind]??0)+1;
    rows.push({idx,code:row.code,kind,grid,site,info,queries});
  }
  return {scope:'Public trajectories of solved development games only. Target position is supplied to the examiner. Compare one remote figure at a fixed slot to an unchanged reference. Freeze interventions by matching position and reusing the unmodified public suffix, without knowledge of their outcomes.',
    source:packet.hash,groups,arms,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=process.argv[3]?read(process.argv[3]):collect(approved());
  const report=review(data);save(process.argv[2],report);
  console.log(JSON.stringify(report.groups));console.log(JSON.stringify(report.arms));
}
