// Development comparison. The short-sighted control maximises individual
// approach independently of the second reader. It has no permission to read
// an access packet, a task list, a target identity or the observed outcome.
import {projection,commandOf} from '../../src/gsa/factors/role-dynamics.mjs';
import {wins,identify} from '../../src/gsa/factors/processes.mjs';
import {stateKey} from '../../src/gsa/knowledge/atlas/projects.mjs';

// Only the actor who is currently able to move. Keep all achieved goals.
// Never rank uncertain or hazardous effects as improvements.
export function independent(base,ordinary,menu){
  const {model:m,budget}=base;
  if(!m||!ordinary||ordinary.terminal)return;
  const {g,state:s}=m,actor=s.turn;
  const options=m.live[actor];
  if(options.length!==1||!g.sites.length||g.sites.includes(s.agents[actor]))return;
  const rule=options[0],remaining=g.sites.filter(i=>!s.agents.includes(i));
  if(!remaining.length)return;
  const placed=g.sites.filter(i=>s.agents.includes(i));
  const distance=p=>Math.min(...remaining.map(i=>Math.abs(i%g.w-p%g.w)+
    Math.abs(Math.floor(i/g.w)-Math.floor(p/g.w))));
  const old=ordinary.forecast,fixed=old.indices.map(i=>old.projections[i].state);
  let best=Math.min(distance(s.agents[actor]),...fixed.map(t=>distance(t.agents[actor])));
  if(!best)return;
  const omitted=base.seen.get(stateKey(m));
  let choice;
  for(const op of menu){
    if(op<1||op>4||op===old.op||omitted?.has(op)||!budget.branches)continue;
    budget.branches--;base.local++;
    const r=projection(g,s,op,rule);
    if(r.risk||r.state===s||placed.some(p=>!r.state.agents.includes(p)))continue;
    const d=distance(r.state.agents[actor]);
    if(d>=best)continue;
    best=d;
    choice={op,state:r.state,d};
  }
  if(!choice)return;
  // Only the surviving law is needed to compare offers. The full
  // forecast is still prepared for the actual command by the reader.
  const index=m.candidates[actor].indexOf(rule),projections=[];
  projections[index]={state:choice.state};
  const forecast={op:choice.op,indices:[index],projections,source:identify(s),version:m.version};
  return {command:commandOf(g,s,choice.op),forecast,terminal:wins(g,choice.state),
    proof:{phase:'projection',local:true,distance:choice.d,role:actor,operations:base.local}};
}
