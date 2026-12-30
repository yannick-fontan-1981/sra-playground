// Work backwards from a required recognition to a possible change.
// A model provides its own means. Only their effects are compared.
// A second prediction charges the command but leaves the world still.
import {scan} from './scene.mjs';
import {opKey} from './effects.mjs';
import {translatedScene} from './opportunity-memory.mjs';
import {populations} from './evolving-measures.mjs';
import {tokens} from './effect-criteria.mjs';
import {situation,decisions} from './criterion-profiles.mjs';
import {projectedChoices} from './occasion-study.mjs';
import {effectIndex,requestCounts} from './effect-requests.mjs';

export const rehearsalLimits=Object.freeze({primitives:12,simulations:128,questions:24});
export const approvals=['certain','majority','possible'];
export const rehearsalCounts=()=>({asked:0,unsupported:0,offers:0,oversize:0,limits:0,
  shifts:0,changes:0,predictions:0,stationary:0,shared:0,divergent:0,peak:0});

export function snapshot(model,scene,menu,read,facts,choices){
  choices??=projectedChoices(scene,menu,read);
  if(!choices)return;
  const terms=choices.choices.map(v=>tokens(v));
  const world=situation(facts);
  const scores=decisions(model.role,model.when,terms,world);
  const selected={};
  for(const tier of approvals){
    if(scores[tier]!=null)selected[tier]=choices.commands[scores[tier]];
  }
  return {scores,selected,terms,world,commands:choices.commands};
}
export function visiblePatch(s,q){
  if(!q?.changes?.length)return;
  const rows=s.rows.map(r=>Array.from(r));
  for(const [x,y,v]of q.changes){
    if(rows[y]?.[x]==null)return;
    rows[y][x]=v;
  }
  return scan(rows);
}

const index=effectIndex([{
  effect:'eligible operation',*ask(need){
    yield {need:{effect:'different observation',from:need.from}};
  }
},{
  effect:'different observation',*ask(_,{commands}){
    for(const c of commands)yield {command:c};
  }
}]);

export function continuation(model,study,s,menu,c,next){
  const future=study.memory.branch(s,c,next);
  const {facts}=study.scope.fork().observe(populations(next));
  return snapshot(model,next,menu,future,facts);
}

export function forecasts(study,edits,s,menu,stats,allowance){
  const model=study.examine();
  if(!model)return;
  const row=study.before(s,menu);
  const offered=row.offer??=projectedChoices(s,menu,row.read);
  if(!offered||offered.commands.length>rehearsalLimits.primitives){
    stats.oversize++;return;
  }
  const present=snapshot(model,s,menu,row.read,row.measured,offered);
  if(present.selected.certain)return;
  if(allowance.asked>=rehearsalLimits.questions||allowance.used>=rehearsalLimits.simulations){
    stats.limits++;return;
  }
  const {commands}=present;
  const entries=[],meter=requestCounts();
  const start=allowance.used;
  allowance.asked++;stats.asked++;
  function simulate(c,next,control=false){
    if(allowance.used>=rehearsalLimits.simulations){meter.cut=true;return}
    allowance.used++;stats.predictions++;
    if(control)stats.stationary++;
    return continuation(model,study,s,menu,c,next);
  }
  for(const c of index.ask({effect:'eligible operation',from:'absent'},present,meter)){
    stats.offers++;
    const shift=translatedScene(study.memory,s,c);
    const patch=edits?.predict(s,c);
    const change=visiblePatch(s,patch);
    if(!shift&&!change){stats.unsupported++;continue}
    const q={c};
    if(shift){q.shift=simulate(c,shift);stats.shifts++}
    if(change){
      stats.changes++;
      if(shift&&sameRows(shift.rows,change.rows)){q.change=q.shift;stats.shared++}
      else q.change=simulate(c,change);
    }
    if(meter.cut)break;
    if(shift&&change&&q.shift!==q.change)stats.divergent++;
    if(![q.change,q.shift].some(t=>t&&Object.keys(t.selected).length))continue;
    q.idle=simulate(c,s,true);
    if(meter.cut)break;
    entries.push(q);
  }
  stats.peak=Math.max(stats.peak,allowance.used-start);
  if(meter.cut){stats.limits++;return}
  return {entries,present};
}
const sameRows=(a,b)=>a.length===b.length&&a.every((r,i)=>r.length===b[i].length&&r.every((v,j)=>b[i][j]===v));
export function intervention(batch,{sources=['shift','change'],tier='certain',inert=true}={}){
  if(!batch||batch.present.selected[tier])return;
  let result;
  for(const row of batch.entries){
    const laws=sources.filter(k=>row[k]);
    if(!laws.length)continue;
    const next=row[laws[0]].selected[tier];
    if(!next||laws.some(k=>!row[k].selected[tier]||opKey(row[k].selected[tier])!==opKey(next)))continue;
    if(inert&&(!row.idle||row.idle.selected[tier]))continue;
    if(result)return; // Multiple possible preparations remain unresolved.
    result={first:row.c,next,laws};
  }
  return result;
}
