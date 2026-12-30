// A and B modify different arguments. Compare the contribution of A
// holding the circumstance fixed, then ask whether B changes *that*
// contribution. A direct contribution of B alone is insufficient.
import {encoded} from './collections.mjs';
import {possibleNeeds} from './next-requirements.mjs';

export function contribution(form,before,after){
  if(before==null||after==null)return;
  if(form==='quantity'&&before.length===after.length)
    return after.map((x,i)=>x-before[i]);
  return possibleNeeds(form,before,after).map(t=>t.direction+'/'+t.test).sort();
}
export function conditionalEffect(form,initial,a,b,both){
  if([initial,a,b,both].some(x=>x==null))return;
  const prior=contribution(form,initial,a),after=contribution(form,b,both);
  return {prior,after,changed:encoded(prior)!==encoded(after),
    silent:encoded(initial)===encoded(a),active:encoded(b)!==encoded(both)};
}
export function interests(values,limit){
  const unique=new Map();
  for(const value of values){
    if(value==null)continue;
    const text=encoded(value);
    if(!unique.has(text))unique.set(text,value);
    if(unique.size>=limit)break;
  }
  return [...unique.values()];
}
export function questions({form,initial,edits,assign,step,decide,goals=4}){
  const choices=[],meter={pairs:0,invalid:0,different:0,decisions:0,contrasts:0,switched:0,strict:0,enabled:0,latent:0};
  const singles=edits.map(step);
  for(const [i,a]of edits.entries()){
    const before=singles[i];if(before==null)continue;
    const contexts=[];
    for(const [j,b]of edits.entries()){
      if(a.term===b.term)continue;
      const both=step(assign(a,b)),base=singles[j];
      const change=conditionalEffect(form,initial,before,base,both);
      meter.pairs++;
      if(!change){meter.invalid++;continue}
      if(change.changed)meter.different++;
      contexts.push({base,both,change});
    }
    if(!contexts.length)continue;
    const aims=interests([before,initial,...contexts.map(t=>t.both),...contexts.map(t=>t.base)],goals);
    for(const goal of aims){
      const use=decide(initial,before,goal);meter.decisions++;
      let switched=0,strict=0,enabled=0,latent=0;
      for(const {base,both,change}of contexts){
        const next=decide(base,both,goal);
        meter.decisions++;meter.contrasts++;
        if(use===next)continue;
        switched++;
        if(!change.changed)continue;
        strict++;
        if(!use&&next){enabled++;if(change.silent&&change.active)latent++}
      }
      meter.switched+=switched;meter.strict+=strict;meter.enabled+=enabled;meter.latent+=latent;
      choices.push({i,goal,use,available:contexts.length,switched,strict,enabled,latent});
    }
  }
  return {choices,meter};
}
export function choose(choices,mode){
  if(mode==='first')return choices[0];
  let best;
  for(const item of choices){
    if(!best||item[mode]*best.available>best[mode]*item.available)best=item;
  }
  return best;
}
