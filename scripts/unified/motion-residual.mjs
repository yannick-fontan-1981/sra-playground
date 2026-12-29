import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {collect,forGroup,image,recover} from './arrival-views.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {goalStats} from '../../src/gsa/factors/moving-destinations.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {trackedOccupant} from '../../src/gsa/factors/motion-view.mjs';
import {interpretation} from '../../src/gsa/factors/motion-residual.mjs';

const increment=(t,k)=>t[k]=(t[k]??0)+1;
export function measure(packet){
  const previous=read(evidence+'U402a-views.json');
  assert.equal(previous.source,packet.hash);assert.equal(packet.hash,digest(packet.rows));
  const records=[],groups={initial:{},missing:{}},changes={},counts=goalStats();
  for(const [i,{code,observation:seq}]of packet.rows.entries()){
    const roles=forGroup('U141-inferences',code).inferences.find(t=>t.op==='relative').roles;
    const movingPriors={receiving:forGroup('U396b-rules',code),destinations:forGroup('U397c-rules',code)};
    const {model:g,step}=recover(seq,roles,{movingGoals:true,questionSites:true,inferVacancy:true,
      movingPriors,movingCounts:counts});
    if(!g)continue;
    const status=previous.rows[i].initial==='target'?'initial':'missing';
    const {tag}=g.frame.view.tracked;
    const trace={};
    let m=tiles(image(seq[step]),g.m.stride,g.m.phase),actor=trackedOccupant(m,tag);
    for(let j=step;j+1<seq.length;j++){
      if(typeof seq[j].d==='string')break;
      const next=tiles(image(seq[j+1]),g.m.stride,g.m.phase);
      if(!next)break;
      const after=trackedOccupant(next,tag);
      if(move(seq[j].d)){
        const {kind,delta}=interpretation(m,actor,next,after,seq[j].d);
        increment(trace,kind);increment(groups[status],kind);
        if(delta&&kind!=='step')increment(changes,kind+'/'+Math.abs(delta[0])+'+'+Math.abs(delta[1]));
      }
      m=next;actor=after;
    }
    records.push({code,status,trace});
  }
  return {scope:'Admitted trajectories, excluding the credit transition. Use the first mobile identified by transport, keep its local reference. Test a background translation on public cells away from the candidate mobile. A visual fit is compatible with scrolling but does not prove it.',
    source:packet.hash,groups,changes,records};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=process.argv[3]?read(process.argv[3]):collect(approved());
  const report=measure(data);save(process.argv[2],report);
  console.log(JSON.stringify(report.groups));console.log(JSON.stringify(report.changes));
}
