// Off-policy assessment. Compare future display values before each command.
// Only pre-action images are available. The last action in each segment has
// no same-episode successor here. Never infer a loss from a display alone.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {games} from './oracle-archive.mjs';
import {rosters} from './revision-priors.mjs';
import {file,matrix} from './public-lessons.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {editWitness} from '../../src/gsa/factors/changes.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {Allowance,anticipate,readStrip,learnClocks} from '../../src/gsa/factors/allowance.mjs';

const target=evidence+'U175a-measurements.json.gz';
const schedules=Object.keys(games);
export const names=[...new Set(rosters.flatMap(r=>r.test))];
const expanded=grid=>{
  const rows=matrix(grid);
  return {w:rows[0].length,h:rows.length,rows,inks:new Set(rows.flat())};
};
const same=(x,y)=>x&&x[0]===y[0]&&x[1]===y[1];
export function observations(r,includeQuantity=true){
  const episodes=[];
  for(const {level,start,count}of r.lessons){
    const agent=new Allowance(),classic=new Quantity(),final=new Map(),steps=[];
    const sequence=r.steps.slice(start,start+count);
    let s=scan(matrix(sequence[0].grid));
    for(let i=1;i<count;i++){
      const {action:d,point}=sequence[i-1];
      const t=agent.best,m=classic.current;
      const n=expanded(sequence[i].grid);
      const result={i};
      // Store only the versions of tracks that existed BEFORE observing n.
      if(t)result.track=t;
      if(includeQuantity){
        const command={d,...point&&{p:[point.x,point.y]}};
        const judgement=classic.observe({command,old:s,next:n,edits:editWitness(s,n)},i);
        if(judgement)result.constant={hit:judgement.hit===true,lost:judgement.hit==null,
          aligned:!!t&&same(m.first,t.g.first)&&same(m.d,t.g.d)&&m.capacity===t.g.length};
      }
      const events=agent.observe(s,n);
      if(t){
        const event=events[0];
        assert.equal(t.g,event.g);
        result.actual=event.actual??null;result.event=event.event;
        if(event.event==='lost'||event.event==='rejected')final.delete(t.g);
      }
      for(const candidate of agent.active)final.set(candidate.g,candidate);
      steps.push(result);s=n;
    }
    const examples=[...final.values()].filter(a=>a.hits>=3);
    episodes.push({level,start,count,examples,steps});
  }
  return {code:r.code,digest:digest(r),commands:r.steps.length,episodes};
}
export function scoreEpisode(row,prior){
  const outcomes=[];
  for(const {i,track:t,actual,event,constant}of row.steps){
    if(!t&&!constant)continue;
    if(!t){outcomes.push({i,constant});continue}
    const q=anticipate(t),memory=anticipate(t,1,prior);
    const fixed=Math.min(t.g.length,t.value+t.g.unit);
    const record={i,actual,event,fixed,local:q.amount,transfer:memory.amount,
      unanimous:q.unanimous,confirmed:t.hits>=3,ticks:t.ticks,remaining:q.remaining,
      bounds:[q.minimum,q.maximum],length:t.g.length,segmented:t.g.segmented,
      hypotheses:t.models.length,...constant&&{constant}};
    outcomes.push(record);
  }
  const {level,start,count}=row;
  return {level,start,count,outcomes};
}
export function report(rows){
  const parts=rows.flatMap(r=>r.episodes),events=parts.flatMap(p=>p.outcomes);
  const samples=events.filter(t=>t.event);
  const hits=(list,k)=>list.filter(t=>t[k]===t.actual).length;
  const scores=list=>({n:list.length,fixed:hits(list,'fixed'),local:hits(list,'local'),
    transfer:hits(list,'transfer'),help:list.filter(t=>t.transfer===t.actual&&t.local!==t.actual).length,
    harm:list.filter(t=>t.transfer!==t.actual&&t.local===t.actual).length});
  const old=events.filter(t=>t.constant),joint=samples.filter(t=>t.constant?.aligned);
  const covered=r=>r.episodes.some(p=>p.outcomes.some(x=>x.event));
  return {titles:rows.length,commands:sum(rows,r=>r.commands),episodes:parts.length,
    transitions:sum(parts,p=>p.count-1),tested:rows.filter(covered).length,
    testedEpisodes:parts.filter(p=>p.outcomes.some(t=>t.event)).length,
    eligible:scores(samples),unanimous:scores(samples.filter(t=>t.unanimous)),
    confirmed:scores(samples.filter(t=>t.confirmed)),segmented:scores(samples.filter(t=>t.segmented)),
    classic:{n:old.length,hits:old.filter(t=>t.constant.hit).length,lost:old.filter(t=>t.constant.lost).length},
    aligned:{...scores(joint),classic:joint.filter(t=>t.constant.hit).length},
    events:Object.fromEntries(['progress','empty','lost','restored','rejected']
      .map(k=>[k,samples.filter(t=>t.event===k).length]))};
}

export function run(directory,includeRest=true){
  const selected=includeRest?names:schedules;
  const fits=selected.map(k=>{const r=read(file(directory,k));assert.equal(k,r.code);return observations(r)});
  const splits=rosters.map(({train,test})=>{
    const donors=fits.filter(f=>games[f.code]&&train.includes(f.code));
    assert(!donors.some(x=>test.includes(x.code)));
    const examples=donors.flatMap(r=>r.episodes.flatMap(p=>p.examples));
    return {train:donors.map(x=>x.code),test,examples:examples.length,prior:learnClocks(examples)};
  });
  const rows=fits.map(({code,digest,commands,episodes})=>{
    const split=splits.findIndex(s=>s.test.includes(code));
    assert(split>=0);
    return {code,digest,commands,split,episodes:episodes.map(p=>scoreEpisode(p,splits[split].prior))};
  });
  const study=report(rows.filter(r=>games[r.code])),outside=report(rows.filter(r=>!games[r.code]));
  assert.deepEqual([study.titles,study.episodes,study.commands],[100,636,14812]);
  if(includeRest)assert.deepEqual([outside.titles,outside.commands],[38,10212]);
  return {study,outside,splits,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,directory]=process.argv.slice(2);
  const results=run(directory,mode!=='--lessons');
  if(mode==='--write')save(target,results);
  else if(mode==='--check')assert.equal(digest(results),digest(read(target)));
  else assert.equal(mode,'--lessons');
  console.log(JSON.stringify(results.study));
  console.log(JSON.stringify(results.outside));
}
