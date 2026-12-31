// Exposed C diagnostics. These are the previously published examples,
// not a fresh draw and not additional native transformations.
import assert from 'node:assert/strict';
import {development,machine} from './indicator-world.mjs';
import {draw,world,cases} from './order-world.mjs';
import {ceiling} from './order-ceiling.mjs';
import {schedules,reserveWorld,distinguishable,minimum} from './reserve-world.mjs';

export function* developmentWorlds(){
  for(const [i,m] of development().entries())for(const polarity of [1,-1])for(const cause of [0,1]){
    const spec={...m,polarity,cause,budget:m.places?5:9};
    yield {class:'contact',base:i,truth:{polarity,cause},create:()=>machine(spec)};
  }
  for(const [i,m] of draw('demo').entries()){
    const bound=ceiling(m);
    for(const rule of cases(m)){
      yield {class:'exchange',base:i,truth:rule,bound,create(){
        const t=world(m,rule);
        return {show:t.show,send:t.act};
      }};
    }
  }
  const groups=new Map();
  for(const spec of schedules()){
    const {n,f,marks,remaining,law}=spec;
    const label=JSON.stringify([n,f,marks]);
    if(!groups.has(label))groups.set(label,groups.size);
    const floor=minimum(spec),feasible=floor<=remaining;
    const {laws,guarantee}=distinguishable(spec);
    assert.equal(feasible,laws.includes(law));
    yield {class:'stock',base:groups.get(label),truth:{law,remaining},bound:{floor,feasible,guarantee},
      create(){
        const t=reserveWorld(spec,0);
        return {show:t.draw,send:t.send};
      }};
  }
}
