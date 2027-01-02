// Learn only from discriminating executions. For a fixed public
// command replace one uncertain effect and re-evaluate every legal
// response order. Alternatives may be indistinguishable on this step.
import {achieved,signature,interpreter} from './reciprocal-steps.mjs';
import {verifySequence} from './serial-fields.mjs';
const choices=['erode','displace','inert'];

export function challenge(x,roles,cost,g){
  const run=interpreter(x,cost),trials=[];
  for(const [color,role] of roles){
    if(x.witnessed.has(color))continue;
    const {form}=x.alphabet.get(color);
    const worlds=new Map();
    for(const other of choices){
      if(other===role)continue;
      const rival=new Map(roles);
      rival.set(color,other);
      for(const ended of run.outcomes(x.state,rival)){
        if(!run.pay())return;
        const id=signature(ended);
        if(!worlds.has(id))worlds.set(id,ended);
      }
      if(run.stats.cut)return;
    }
    if(!g.spend('comparisons',worlds.size*x.state.sites.length*2+2))return;
    const results=[...worlds.values()];
    trials.push({color,role,form,results,alsoFinish:results.some(achieved)});
  }
  return {trials,stats:run.stats};
}

export function verifyContrasts(x,p,scene,g){
  const obtained=[];
  if(!p.rivals||p.finish)return obtained;
  for(const {color,role,form,results} of p.rivals.trials){
    const known=g.stats.cuts.length;
    const tie=results.some(s=>achieved(s)?false:s.sites[0]<0||!!verifySequence(scene,x,s,g));
    if(!tie&&!known&&!g.stats.cuts.length){
      x.witnessed.set(color,{color,form,role});
      obtained.push(color);
    }
  }
  return obtained;
}

export function createBindings(){
  const entries=new Map();
  return {
    boundary(revoked){if(revoked)entries.clear()},
    read(g){
      if(!g.spend('inspected',entries.size))return [];
      return [...entries.values()].map(t=>({...t}));
    },
    settle(x,cost){
      const p=x.projection;
      if(!p?.finish||!cost.assess(0,x.witnessed.size+entries.size+(p.rivals?.trials.length??0)))return;
      // A credit is not an image. It only rules out rival hypotheses
      // under which the command could not have finished.
      for(const {color,role,form,alsoFinish}of p.rivals?.trials??[])
        if(!alsoFinish)x.witnessed.set(color,{color,role,form});
      for(const t of x.witnessed.values())entries.set(t.form,t);
      return {distinguished:[...x.witnessed.values()],after:[...entries.values()]};
    }
  };
}
