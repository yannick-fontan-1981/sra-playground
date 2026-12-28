// Cross-examine the archived planner using the shared visual sensors.
// The displayed example may light all tiles before an actual stroke.
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {BudgetObserver} from '../../src/gsa/factors/budget-observer.mjs';
import {perception,consequence,aligned} from '../../src/gsa/factors/diagram-effects.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

const kind={fire:'release',jump:'location',resize:'extent'};
const same=(p,q)=>p.join()===q.join();
export function inscriptions(){
  const budget=new BudgetObserver();
  let context,written=[];
  return {
    propose({before,local,law}){
      if(!local.length){context=undefined;written=[];budget.boundary()}
      const g=perception(scan(before.frame),context);context=g.subject;
      const {evidence:v,forecast:f}=before.message.plan;
      const pen=before.command[0]===6;
      const slot=pen?g.panel.keys.findIndex(t=>same(t.source,before.command.slice(1))):undefined;
      if(pen)assert(slot>=0);
      const attempted=pen?[...written,slot]:written;
      const recipes=g.panel.cards.filter(t=>attempted.every(i=>t.keys.includes(i)));
      const submitted=pen&&recipes.some(t=>t.keys.length===attempted.length);
      const read=budget.propose(g);
      const facts={visible:g.panel.lit,written:written.slice(),attempted,slot,pen,submitted,
        candidates:recipes.map(t=>t.keys),actor:g.actor,destinations:g.locations.map(t=>[t.center,t.active]),
        aimed:g.links.filter(t=>aligned(g.actor,t.at)).map(t=>[t.at,t.remote]),
        previous:g.links.length,future:v.preconditions,energy:v.energy,
        funding:read&&{available:read.available,offers:read.offers,rate:read.rate},
        trial:kind[f.meaning]};
      const proposals=[...signed(before,law),{id:'credit',expected:f.credit}];
      if(!f.credit){
        proposals.push({id:'physicalEffect',expected:kind[f.meaning]??'none'});
        if(pen)proposals.push({id:'completion',expected:!!f.meaning});
        if(f.meaning==='fire')proposals.push({id:'remainingLocks',expected:g.links.length-1});
        if(read)proposals.push({id:'visibleIncrease',expected:f.uptake});
      }
      return {facts,proposals};
    },
    observe({before,initial:{facts:k},predictions,after}){
      const g=perception(scan(before.frame),context),n=after.frame&&perception(scan(after.frame),context);
      const result=n&&k.pen?consequence(g,n):undefined;
      const meter=n&&budget.observe(g,n,result);
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      if(n){
        returns.push({id:'physicalEffect',actual:result?.effect??'none'});
        if(k.pen)returns.push({id:'completion',actual:!n.panel.lit.length});
        if(k.trial==='release')returns.push({id:'remainingLocks',actual:n.links.length});
        if(k.funding)returns.push({id:'visibleIncrease',actual:meter&&meter.gained>0});
        if(k.pen)written=n.panel.lit.length?k.attempted:[];
      }
      const forks=after.alternatives.map(t=>{
        const q=!t.credit&&perception(scan(t.frame),context);
        if(q)return {samePose:q.actor.x===g.actor.x&&q.actor.y===g.actor.y,lit:q.panel.lit,
          delta:g.links.length-q.links.length,effect:consequence(g,q)};
        return {credit:t.credit};
      });
      return {returns,visible:n?.panel.lit,actor:n?.actor,meter,result,forks};
    }
  };
}
