// Forecast on a prospective reconstruction of admitted native play.
// Only the realised action updates the tracker and its local memory.
// An alternative branch is an examiner measurement, never an extra
// observation of the main history.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {successes} from './admitted-games.mjs';
import {decode} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {Passage,proposal,answer} from '../../src/gsa/factors/passage.mjs';
const board=(t,w)=>t&&scan(decode(t,w));
function visit(list,log,offset,parts){
  const sensor=new Passage(parts);
  let a=board(list[0].frame,list[0].w),had=0;
  const origins=[];
  for(const [i,event]of list.entries()){
    const record=log[i+offset];
    if(move(event.d))had++;
    const view=move(event.d)&&sensor.read(a);
    const candidates=view?event.menu.filter(move).map(d=>proposal(view,d,sensor)):[];
    const next=list[i+1],n=next&&board(next.frame,next.w);
    let actual;
    if(candidates.length){
      const results=[];
      for(const {command:{action:d},result,frame}of [{command:{action:event.d},result:record.after},...record.forks]){
        if(!move(d))continue;
        const row=candidates.find(t=>t.d===d);assert(row);
        const credit=result.won>record.before.won,defeat=result.state==='GAME_OVER';
        const reply=answer(view,d,!results.length?n:board(frame,event.w),credit,defeat);
        if(!results.length)actual=reply;
        results.push({...row,kind:reply.kind,other:!!reply.effects});
      }
      assert.equal(results[0].kind==='credit',!!event.credit);
      assert.equal(results[0].d,event.d);
      origins.push({position:i,choices:results});
    }
    sensor.observe(a,n,event.d,view,actual);
    a=n;
  }
  return {had,identified:!!sensor.sensor.selected,origins};
}
export function passageData(data,parts=false){
  matchSet(data.map(t=>t.source),successes);
  const rows=[],tally={};
  for(const {source,trace,audit}of data){
    const episodesSeen=[];
    let offset=0;
    for(const list of episodes(source,trace)){
      const entry=visit(list,audit.rows,offset,parts);
      offset+=list.length;
      episodesSeen.push(entry);
      for(const t of entry.origins)for(const q of t.choices)
        tally[q.kind]=(tally[q.kind]??0)+1;
    }
    assert.equal(offset,trace.events.length);
    rows.push({code:source.code,episodes:episodesSeen});
  }
  const all=rows.flatMap(t=>t.episodes),n=all.filter(t=>t.origins.length);
  const summary={games:rows.filter(r=>r.episodes.some(q=>q.origins.length)).length,
    scenes:all.length,directional:all.filter(t=>t.had).length,identified:all.filter(t=>t.identified).length,
    usable:n.length,origins:n.flatMap(t=>t.origins).length,answers:tally};
  return {scope:'Historical successes only. A unique moving part is fixed from prior movements. No destination, rule type or family is supplied. Site and local cues are recorded before each answer. First row per intervention is the only physical observation used for subsequent features.',
    source:read(evidence+'U394a-views.json').inputs,rows,summary,proof:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const p=passageData(approved());save(process.argv[2],p);
  console.log(JSON.stringify(p.summary));
}
