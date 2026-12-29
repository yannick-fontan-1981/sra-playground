// Development-only prospective test. During recognition no future
// frame or winning command is available. After a proposed alignment,
// simulate a free move given the next real direction before scoring it.
// The original actor reader is an external comparator, never a feature.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {successes} from './admitted-games.mjs';
import {decode} from './distill-records.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {MotionView,motionViewCounts} from '../../src/gsa/factors/motion-view.mjs';
import {fromView,interpret} from '../../src/gsa/factors/relational-motion.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {configure,transition,wins} from '../../src/gsa/factors/processes.mjs';

const board=t=>scan(decode(t.frame,t.w));
const init=()=>Object.fromEntries(('openings withKeys shape bound shared sameScale sameActors sameTarget extra '+
  'reads deferred tested covered observed correct moved held projected granted contrary missed ended').split(' ').map(k=>[k,0]));
const add=(dest,row)=>{for(const k of Object.keys(row))dest[k]+=row[k]};
export function experiment(events,roles,flags,counts=motionViewCounts(),beforeScoring){
  const r=init(),t=new MotionView(counts);
  r.openings++;t.eligible(events[0].menu);
  if(!t.menu)return r;
  r.withKeys++;
  let a=board(events[0]),map;
  const shape=interpret(a,t.menu,roles);
  r.shape=+!!shape;
  for(const [i,event]of events.entries()){
    if(typeof event.d!=='number')break;
    if(!map){
      if(event.credit||!events[i+1]||t.tried>=t.limit)break;
      const n=board(events[i+1]);
      map=t.recover(a,n,{d:event.d},roles,undefined,(view,menu)=>{
        const g=fromView(view,menu,roles,undefined,flags);
        if(!g)return;
        const z=readOccupants(g,n);
        if(!z||z.state.agents[0]!==g.step[event.d][g.base.agents[0]]){
          counts.invalid++;return;
        }
        return g;
      });
      if(map){
        configure(map,map.base,{op:'some'});
        r.bound++;r.reads=i+1;
        if(shape){
          r.shared++;
          r.sameScale+=+(shape.m.stride===map.m.stride&&shape.m.phase.join()===map.m.phase.join());
          r.sameActors+=+(r.sameScale&&shape.tones.slice().sort().join()===map.tones.slice().sort().join());
          r.sameTarget+=+(r.sameScale&&shape.sites.slice().sort().join()===map.sites.slice().sort().join());
        }else r.extra++;
      }
      a=n;continue;
    }
    if(!move(event.d)){
      if(event.credit||!events[i+1])break;
      a=board(events[i+1]);continue;
    }
    r.tested++;
    const current=readOccupants(map,a);
    if(!current){r.deferred++;break}
    const state=current.state,model=state.agents.map(()=>({}));
    const forecast=transition(map,state,event.d,model);
    const terminal=!!forecast&&wins(map,forecast);
    beforeScoring?.(map,state,event.menu,i);
    // From this point the real public response is available to the scorer.
    if(terminal){r.projected++;r[event.credit?'granted':'contrary']++}
    if(event.credit){r.ended++;if(!terminal)r.missed++;break}
    r.covered++;
    const n=board(events[i+1]),out=readOccupants(map,n);
    if(!out){r.deferred++;break}
    r.observed++;
    const at=state.turn,position=out.state.agents[at];
    if(position===state.agents[at])r.held++;else r.moved++;
    if(position===(forecast??state).agents[at])r.correct++;
    a=n;
  }
  return r;
}
export function report(inputs){
  matchSet(inputs.map(t=>t.source),successes);
  const prior=read(evidence+'U141-inferences.json.gz'),groups=[],total=init(),counts=motionViewCounts();
  for(const {source,trace}of inputs){
    const fold=prior.folds.find(f=>f.test.includes(source.code));
    assert(!fold.donors.includes(source.code));assert.equal(digest(fold.models),fold.hash);
    const roles=fold.models.inferences.find(t=>t.op==='relative').roles;
    const tally=init();
    for(const events of episodes(source,trace))add(tally,experiment(events,roles,{},counts));
    groups.push({code:source.code,...tally});add(total,tally);
  }
  return {scope:'Admitted development. Mask the opening actor convention and register from two distinct observed displacements. Later actual commands are inputs to the one-step forecast. Only the observed response scores that forecast. A credit forecast is not a game won by this procedure.',
    inputs:digest(inputs.map(t=>t.source.hash)),total,counts,groups};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=report(approved());save(process.argv[2],r);
  console.log(JSON.stringify(r.total),JSON.stringify(r.counts));
}
