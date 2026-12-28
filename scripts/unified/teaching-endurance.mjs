// Evaluate viability from the public film. A failed attempt can end on
// the very screen on which it started. Do not infer a zero debit from it.
import assert from 'node:assert/strict';
import {read,digest,evidence} from './harness.mjs';
import {scan,unit,at,key,taxicab} from '../../src/gsa/factors/scene.mjs';
import {arena,field} from '../../src/gsa/factors/arena.mjs';
import {duration} from '../../src/gsa/factors/metered.mjs';
import {exposureKey} from '../../src/gsa/factors/survival.mjs';
import {changes,interval,Intervals} from '../../src/gsa/factors/decision-intervals.mjs';
import {WitnessPaths} from '../../src/gsa/factors/witness-paths.mjs';

export function endurance(){
  const learned=new Intervals();
  let graph,g,films,limits;
  // The extremal objects give a tentative envelope, not a hard map edge.
  const face=p=>g.hull.map(([lo,hi],j)=>p[j]<lo?-1:p[j]>hi?1:0);
  const outside=q=>q.some(Boolean);
  return {
    propose({before,local}){
      const s=scan(before.frame),[d]=before.command;
      if(!local.length){g=arena(s);graph=new WitnessPaths();limits=new Map()}
      const v=field(g,s);
      const facts={self:v.self,mode:v.mode,remaining:v.time.left,health:v.stock.left,
        peers:v.peers.map(t=>[t.p,t.rim,t.center]),obstacles:v.other.map(t=>t.p),
        proposed:graph.route(graph.identify(before.before))};
      const host=typeof d==='string';
      if(host)return {facts:{...facts,host:d},
        proposals:[{id:'restoration',expected:d==='undo'?local.at(-1).proposal.before:local[0].proposal.before}]};
      const adjacent=at(v.self,unit[d]),id=key(adjacent);
      const contact=v.positions.has(id);
      const surface=contact?'peer':v.floor.some(t=>key(t.p)===id)?'floor':
        v.other.some(t=>key(t.p)===id)?'marked':'barrier';
      const prior=graph.anticipate(before.before,d);
      const effective=contact||surface==='floor';
      const pose=contact?v.self:adjacent;
      const relation=exposureKey(g,v,pose,contact);
      const predictions=learned.project(relation,v.time.left,v.stock.left);
      const proposals=[{id:'liveRound',expected:effective},{id:'credit',expected:effective&&v.time.left===1}];
      if(contact)proposals.push({id:'voluntary',expected:0});
      if(prior)proposals.push({id:'repeat',expected:prior.to});
      if(predictions?.unsafe||predictions?.supported)
        proposals.push({id:'positiveReserve',expected:!!predictions.supported});
      return {facts:{...facts,adjacent,contact,surface,relation,predictions,face:face(adjacent),
        distance:Math.min(...v.peers.map(t=>taxicab(t.p,pose)))},proposals};
    },
    revise({initial:{facts:f,proposals}}){
      if(f.surface!=='floor'||!outside(f.face))return {};
      const side=f.face.join(','),last=limits.get(side);
      const productive=last?.active??false;
      return {side,prior:last?.index,proposals:proposals.map(t=>t.id==='liveRound'?
        {...t,expected:productive}:t.id==='credit'?{...t,expected:productive&&f.remaining===1}:t)};
    },
    observe({before,initial:{facts:f},predictions,after}){
      const [d]=before.command,route=graph.note(before.before,d,after.after,{host:!!f.host});
      if(f.host)return {returns:[{id:'restoration',actual:after.after}],route};
      films??=read(evidence+'U212q-rounds.json.gz').films;
      const film=films[before.index-1];
      if(after.film)assert.equal(digest(film),after.film);
      else assert.deepEqual(film,[after.frame]);
      const v=field(g,scan(before.frame));
      const t=duration(g,v,d,film),events=changes(t);
      const verification=interval(f.remaining,f.health,events);
      const returns=[{id:'credit',actual:after.credit},
        {id:'liveRound',actual:!!(t.progress||t.spent||t.moves.length||t.forced.length)}];
      if(f.surface==='floor'&&outside(f.face))
        limits.set(f.face.join(','),{index:before.index,active:returns[1].actual});
      if(f.contact)returns.push({id:'voluntary',actual:t.moves.length});
      if(predictions.some(a=>a.id==='repeat'))returns.push({id:'repeat',actual:graph.identify(after.after)});
      if(predictions.some(a=>a.id==='positiveReserve'))returns.push({id:'positiveReserve',actual:verification.alive});
      if((t.progress||t.spent)&&t.moves.length<=1)
        learned.observe(f.relation,events,before.index,{cut:after.credit||t.spent});
      const contrasts=after.alternatives.map(x=>{
        const u=!x.credit&&field(g,scan(x.frame));
        return {credit:x.credit,same:x.idle,time:u?.time?.left,reserve:u?.stock?.left};
      });
      return {returns,verification,events,route,contrasts,voluntary:t.moves,forced:t.forced,
        changes:t.modes,marks:t.marks,returned:t.returned};
    }
  };
}
