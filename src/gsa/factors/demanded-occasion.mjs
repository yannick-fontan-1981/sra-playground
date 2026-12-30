// Retrieve potential producers before simulating successor choices.
// Only requirements forced by the entire learned interpretation are
// used to prune. A cut never proves uniqueness.
import {move} from './scene.mjs';
import {translatedScene} from './opportunity-memory.mjs';
import {projectedChoices} from './occasion-study.mjs';
import {invertRequirements,permitsInput,missingMaterial,lookupLimit} from './invert-requirements.mjs';
import {rehearsalLimits,snapshot,continuation,intervention,visiblePatch} from './enable-operation.mjs';

export const queryFields='seen missing oversize complete interrupted clipped asked inspected table matched unrelated material unsupplied possible shift partial predicted control unresolved viable unique peak'.split(' ');
export const queryCounts=()=>Object.fromEntries(queryFields.map(k=>[k,0]));
export const allowance=()=>({used:0,asked:0});

export function question(study,edits,s,menu){
  const model=study.examine();
  if(!model)return;
  const row=study.before(s,menu);
  const offered=row.offer??=projectedChoices(s,menu,row.read);
  if(!offered)return {overflow:true};
  const present=snapshot(model,s,menu,row.read,row.measured,offered);
  if(present.selected.certain)return;
  const demand=invertRequirements(model);
  const accepts=missingMaterial(s,study.scope.known.get('material'),demand.material);
  const table=new Map();
  // Sharing in the examiner or across refinements is confined to this
  // one scene. A failed prediction never becomes an absent operation.
  const slots=[];
  for(const c of present.commands)slots.push({c});
  function inspect(t){
    if(table.has(t))return table.get(t);
    const shift=move(t.c.d)&&translatedScene(study.memory,s,t.c);
    const change=edits?.predict(s,t.c);
    const result={shift,change};
    table.set(t,result);return result;
  }
  function read(t,name){
    const {c}=t,entry=inspect(t);
    if(name in (t.computed??={}))return t.computed[name];
    const after=name==='shift'?entry.shift:name==='change'?visiblePatch(s,entry.change):s;
    return t.computed[name]=after&&continuation(model,study,s,menu,c,after);
  }
  return {present,slots,demand,inspect,read,
    permits:t=>t.permitted??=permitsInput(s,menu,t.c,demand.command),
    satisfies:t=>{
      const law=inspect(t);
      // A free translation preserves the amount of each material:
      // every exposed pixel replaces one footprint on the same support.
      return (!law.shift||accepts())&&(!law.change||accepts(law.change.changes));
    }};
}

export function locate(source,budget,stats,{command=true,material=true,first=false}={}){
  if(!source)return;
  stats.seen++;
  if(source.overflow||source.slots.length>lookupLimit){stats.oversize++;return}
  if(budget.asked>=rehearsalLimits.questions||budget.used>=rehearsalLimits.simulations){
    stats.interrupted++;return;
  }
  budget.asked++;stats.asked++;
  const count=budget.used;
  const accepted=[];
  const menu=first?source.slots.slice(0,rehearsalLimits.primitives):source.slots;
  for(const slot of menu){
    stats.inspected++;
    if(command&&!source.permits(slot)){stats.unrelated++;continue}
    stats.table++;
    const t=source.inspect(slot);
    if(!t.shift&&!t.change){stats.unsupplied++;continue}
    stats.matched++;
    if(material&&!source.satisfies(slot)){stats.material++;continue}
    accepted.push(slot);
    if(accepted.length>rehearsalLimits.primitives){stats.clipped++;return}
  }
  if(!accepted.length){stats.missing++;return}
  stats.possible+=accepted.length;
  const entries=[];
  function check(slot,k){
    if(budget.used>=rehearsalLimits.simulations)return;
    stats.predicted++;budget.used++;
    stats.peak=Math.max(stats.peak,budget.used-count);
    return source.read(slot,k);
  }
  for(const slot of accepted){
    const t=source.inspect(slot);
    const result={c:slot.c};
    let ready=true;
    for(const k of ['shift','change']){
      if(!t[k])continue;
      if(k==='shift')stats.shift++;else stats.partial++;
      result[k]=check(slot,k);
      if(!result[k]){stats.unresolved++;return}
      if(!result[k].selected.certain){ready=false;break}
    }
    if(!ready)continue;
    result.idle=check(slot,'idle');stats.control++;
    if(!result.idle){stats.unresolved++;return}
    if(result.idle.selected.certain)continue;
    stats.viable++;
    entries.push(result);
  }
  stats.complete++;
  const candidate=intervention({entries,present:source.present});
  if(!candidate)return;
  stats.unique++;
  return {...candidate,requirements:{commands:source.demand.command,material:source.demand.material,
    other:source.demand.open},examined:source.slots.length,retained:accepted.length,projections:budget.used-count};
}
