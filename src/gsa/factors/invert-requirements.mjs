// Invert only necessary conditions of a unanimous reading. A possibility
// or majority can survive a missing reading and must not use this filter.
// Uninterpreted terms stay open. No target location is supplied.
import {move} from './scene.mjs';
import {kinds,effects,situation} from './changed-use.mjs';
import {criterionLimits} from './effect-criteria.mjs';

export function asserted(profile){
  if(!profile?.rules?.length||profile.log.cut)return [];
  const cols=new Set(profile.rules.flat());
  return [...cols].flatMap(i=>profile.aliases[i]);
}
const actionFeatures=new Set(['role/point','role/move','role/button',
  'delta/repeated','relation/project/repeat',...kinds.map(k=>'relation/rel/'+k),
  'relation/rel/b unique','relation/rel/b repeated shape','relation/rel/b enclosed']);
const address=k=>actionFeatures.has(k)||/^role\/(direction|control)\/\d+$/.test(k);

export function invertRequirements(model){
  const roles=asserted(model.role),time=asserted(model.when);
  const command=[...roles,...time].filter(t=>address(t.key));
  const material=[];
  for(const t of time){
    // Local material is additive under a projected pixel change.
    // Pair order and topology, on the other hand, need another reader.
    const match=/^local\/material\/(\d+)@(\d+)$/.exec(t.key);
    if(match)material.push({colour:Number(match[1]),count:Number(match[2]),positive:t.value});
  }
  return {command,material,open:roles.length+time.length-command.length-material.length};
}

// A future pointer may name something that will first appear after
// the preparation. Quantify over equality with the input and difference
// from it, with no list of presupposed future pointer positions.
export function permitsInput(s,menu,b,terms){
  if(!terms.length)return true;
  const paired=situation(s,b);
  for(const d of menu){
    if(d<1||d>6)continue;
    const a={d},point=d===6;
    const features=new Set([point?'role/point':move(d)?'role/move':'role/button']);
    if(!point)features.add(move(d)?'role/direction/'+d:'role/control/'+d);
    // The 'a click' reading has an abstract pointer as its argument.
    // The known b role and the axis relation only read the current scene.
    const facts=paired(a);
    for(let i=0;i<effects.length;i++)if(facts&(1<<i))features.add('relation/rel/'+effects[i]);
    if(point)features.add('relation/rel/a click');
    const repeats=d!==b.d?[false]:point?[false,true]:[true];
    for(const same of repeats){
      if(same){features.add('delta/repeated');features.add('relation/project/repeat')}
      if(terms.every(t=>features.has(t.key)===t.value))return true;
    }
  }
  return false;
}

export function missingMaterial(s,known,terms){
  if(!terms.length)return ()=>true;
  const amounts=new Map();
  for(const t of s.all)amounts.set(t.color,(amounts.get(t.color)??0)+t.area);
  return changes=>{
    const diff=new Map();
    if(changes)for(const [x,y,value]of changes){
      const before=s.rows[y]?.[x];
      if(before==null)return true;
      diff.set(before,(diff.get(before)??0)-1);
      diff.set(value,(diff.get(value)??0)+1);
    }
    for(const {colour,count,positive} of terms){
      const projected=(amounts.get(colour)??0)+(diff.get(colour)??0);
      const detected=(projected>0||!!known?.has(colour))&&projected===count;
      if(detected!==positive)return false;
    }
    return true;
  };
}
export const lookupLimit=criterionLimits.representatives;
