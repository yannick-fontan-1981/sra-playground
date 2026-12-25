// Compile competing visual descriptions into the same finite resource
// problem. Positions are variables. A goal is a relation to satisfy for
// every resource. Search has no access to the screen, layout or gestures.
import {alternatives} from './search.mjs';

export function complete(spec,places){
  return places.every((items,j)=>items.every(i=>spec.items[i].where.includes(j)));
}
export function eligible(spec,places,i,j){
  const a=places[i],b=places[j];
  if(i===j||!a?.length||!b||b.length>=spec.capacity[j])return false;
  const token=spec.items[a.at(-1)];
  if(token.admissible&&!token.admissible.includes(j))return false;
  if(b.length&&spec.precedence?.[b.at(-1)]?.includes(a.at(-1)))return false;
  return true;
}
export function transfer(spec,places,i,j){
  if(!eligible(spec,places,i,j))return;
  const next=places.slice();
  next[i]=places[i].slice(0,-1);
  next[j]=places[j].concat(places[i].at(-1));
  return next;
}
export const identity=p=>p.map(a=>a.join(',')).join('/');
export function compose(spec,places,remaining,focus,blocked=new Set(),limit=2200){
  if(complete(spec,places))return {moves:[],cost:0,expanded:0,cut:false};
  const budget=Math.floor((remaining+Number(focus!=null))/2);
  const unsettled=places.reduce((n,x,k)=>n+x.filter(i=>!spec.items[i].where.includes(k)).length,0);
  if(unsettled>budget)return;
  const operations=[];
  for(let i=0;i<places.length;i++)for(let j=0;j<places.length;j++){
    if(i===j||!spec.capacity[j]||!places[i].length&&!spec.capacity[i])continue;
    if(!spec.items.some(t=>!t.admissible||t.admissible.includes(j)))continue;
    operations.push({command:[i,j],project:p=>{
      const state=transfer(spec,p,i,j);
      if(state)return {state,cost:1};
    }});
  }
  const goal={holds:p=>complete(spec,p),worth:()=>1,charge:n=>n};
  const trial=alternatives(places,operations,[goal],{
    identify:identity,remaining:budget,limit,
    avoid:op=>focus!=null&&op.command[0]!==focus||blocked.has(op.command.join('/'))
  });
  const first=trial.paths[0];
  if(!first)return;
  const moves=first.path.map(t=>t.command);
  return {moves,cost:2*moves.length-Number(focus!=null),expanded:trial.expanded,cut:trial.cut};
}
// Plan in the quotient induced by the objective. Occupants which are
// irrelevant to the current contract still constrain learned dynamics.
// Interchangeability is licensed only *within* a role.
export function positions(values,roles){
  return roles.map(r=>values.flatMap((x,i)=>x===r.value?[i]:[]));
}
export function permutePlaces(places,p){
  return places.map(list=>list.map(i=>p[i]).sort((a,b)=>a-b));
}
export function arrange(initial,operators,target,remaining,avoid,limit=18000){
  const goal=identity(target);
  if(identity(initial)===goal||!operators.length)return;
  const moves=operators.map(op=>({command:op,project:s=>({
    state:permutePlaces(s,op.p),risk:op.risk??0
  })}));
  const contract={holds:p=>identity(p)===goal,worth:()=>1,charge:(n,r)=>n+r};
  const trial=alternatives(initial,moves,[contract],{identify:identity,remaining,limit,
    avoid:t=>avoid?.(t.command),complete:s=>identity(s)===goal,estimate:()=>0});
  const path=trial.paths[0]?.path;
  return path&&{path,expanded:trial.expanded,cut:trial.cut};
}
// The role bindings are separable from both the evidence for a
// permutation and the procedure used to plan a simultaneous placement.
import {cells,readSites,study,geometry,preferred,displace,inverse,same,shifts,partition,propose} from './permutation.mjs';
import {assemblies,preserves} from './alignment.mjs';
import {key,taxicab,locus} from './scene.mjs';
import {opKey} from './effects.mjs';

function objectives(s,g,options){
  if(!options.orientGoals||options.noConsilience||options.noRings)return [];
  const where=new Map(g.points.map((p,i)=>[key(p),i])),roles=[];
  for(const group of assemblies(s)){
    if(!group.measured||group.stock[0].shape!==g.shape)continue;
    const goal=group.marks.map(m=>where.get(key(m.center)));
    if(goal.some(i=>i==null)||group.stock.length!==g.members.filter(t=>t.color===group.color).length)continue;
    roles.push({value:group.color,target:goal.sort((a,b)=>a-b),supports:group.marks});
  }
  if(!roles.length||roles.some(t=>roles.filter(z=>z.value===t.value).length>1))return [];
  return roles;
}
function mirrored(t,u){
  if(!u||t===u||t.a!==u.a||t.b!==u.b||t.area!==u.area)return false;
  const along=[t.y===u.y,t.x===u.x];
  if(!along.some(Boolean))return false;
  const cells=new Set(u.mask.map(key));
  return t.mask.every(([x,y])=>cells.has(key([along[0]?t.a-1-x:x,along[1]?t.b-1-y:y])));
}
function pair(t,choices){
  const eligible=choices.filter(z=>mirrored(t,z));
  const best=Math.min(...eligible.map(z=>taxicab(z.p,t.p)));
  const near=eligible.filter(z=>taxicab(z.p,t.p)===best);
  if(near.length===1)return near[0];
}
const input=t=>({d:6,p:t.point});
function tools(s,g,roles){
  if(!roles.length)return [];
  const evidence=new Set(roles.flatMap(r=>r.supports.flatMap(t=>t.parts)));
  const foreign=s.objects.filter(t=>t.margin>0&&!evidence.has(t)&&t.shape!==g.shape&&
    t.area>g.members[0].area&&s.label(t.point)===t).map(t=>({...t}));
  for(const t of foreign){
    const other=pair(t,foreign);
    if(other&&pair(other,foreign)===t)t.otherControl=other;
  }
  return foreign;
}
function bestFor(t,r,board,options={}){
  let history=r.history,models=r.models;
  if(!options.noPooling&&models.length&&history.length){
    const related=board.controls.filter(u=>t.signature!==u.signature&&(u.kind===t.kind||
      !options.noOpposite&&t.otherControl===u));
    const proposals=[];
    for(const u of related){
      const other=board.table.get(opKey(input(u)));
      if(!other?.models.length)continue;
      const observations=t.otherControl===u?other.history.map(a=>({before:a.after,after:a.before})):other.history;
      proposals.push(...observations);
    }
    if(proposals.length&&partition(history.concat(proposals))){
      history=history.concat(proposals);
      models=propose(board.geo,history);
    }
  }
  if(!options.noShift&&models.length){
    const solutions=shifts(board.geo,history);
    if(solutions.length===1)return solutions;
  }
  return preferred(models,board.prior,options.poolReasons);
}
function argumentsFor(register,options){
  const known=[];
  for(const t of register.controls){
    const command=input(t),k=opKey(command),r=register.table.get(k);
    if(r){
      const list=bestFor(t,r,register,options);
      if(list.length===1)known.push({command,p:list[0].p,risk:.15/r.history.length,method:list[0].because});
    }else if(t.otherControl&&!options.noOpposite){
      const q=register.table.get(opKey(input(t.otherControl)));
      if(!q)continue;
      const list=bestFor(t.otherControl,q,register,options);
      if(list.length===1)known.push({command,p:inverse(list[0].p),risk:.25,guessed:true,method:list[0].because});
    }
  }
  return known;
}
export class Permutations{
  constructor(s,prior,options={}){
    this.options=options;
    this.fields=cells(s).map(g=>{
      const roles=objectives(s,g,options);
      return {g,roles,prior,controls:tools(s,g,roles),table:new Map()};
    });
  }
  observe(c,s,n,plan){
    if(!n)return;
    for(const f of this.fields){
      const before=readSites(f.g,s),after=readSites(f.g,n);
      if(!before||!after)continue;
      if(this.options.noDistributionSharing&&plan?.movement?.f!==f)continue;
      const name=opKey(c);
      if(this.options.noIntersection)f.table.delete(name);
      study(f.table,name,f.geo??=geometry(f.g.points),before,after);
    }
  }
  offer(e,s,menu,left,plans){
    if(!menu.includes(6)||this.options.noArrange)return;
    for(const f of this.fields){
      if(!f.roles.length||!f.controls.length||f.roles.some(r=>r.supports.some(m=>!preserves(m,s))))continue;
      const before=readSites(f.g,s);
      if(!before)continue;
      const current=positions(before,f.roles),target=f.roles.map(r=>r.target);
      if(current.some((v,i)=>v.length!==target[i].length)||identity(current)===identity(target))continue;
      const candidates=argumentsFor(f,this.options);
      const ready=t=>t&&s.label(t.point)?.signature===t.signature;
      const legal=candidates.filter(t=>ready(f.controls.find(a=>key(a.point)===key(t.command.p))));
      const tried=op=>e.tried.has(opKey(op.command));
      const answer=arrange(current,legal,target,left,tried);
      const idle=f.controls.filter(t=>!f.table.has(opKey(input(t)))&&!e.tried.has(opKey(input(t)))&&ready(t));
      const fresh=idle.filter(t=>!t.otherControl||!f.table.has(opKey(input(t.otherControl))));
      const uncovered=fresh.length?fresh:idle;
      if(answer){
        const {path}=answer,op=path[0].command;
        const action=op.command;
        const evidence=path.reduce((n,t)=>n+1-t.command.risk,0)/path.length;
        const joint=Math.min(1,target.flat().length/2);
        plans.push({command:action,terms:[locus(s,action.p)],relation:'redistribution',utility:1+joint+evidence,
          route:path.map(t=>t.command.command.p),
          movement:{f,path,op,projected:displace(before,op.p),before,current,target,expanded:answer.expanded}});
      }else if(!this.options.noDiscovery)for(const t of uncovered){
        const p=plans.find(a=>a.relation==='responseTo'&&a.command.p&&key(a.command.p)===key(t.point));
        if(!p)continue;
        p.utility+=1.5;
        p.movement={f,before,current,target,testing:true};
      }
    }
  }
}
// Forecast the distribution even when another reason selected the input.
// An erased site is not a successful permutation. A level change only
// bears on sufficiency of the stated preconditions.
export function predictions(memory,s,c,plan){
  const readings=[];
  for(const [id,f]of memory.fields.entries()){
    if(memory.options.noDistributionSharing&&plan?.movement?.f!==f)continue;
    const chosen=plan?.movement?.f===f?plan.movement.op:undefined;
    const law=f.table.get(opKey(c));
    if(!chosen&&!law?.models.length)continue;
    const before=readSites(f.g,s);
    if(!before)continue;
    const programs=chosen?[chosen]:preferred(law.models,f.prior,memory.options.poolReasons);
    const images=programs.map(t=>displace(before,t.p));
    if(!images.length||!images.every(t=>same(t,images[0])))continue;
    const common={id,value:images[0],guessed:!!chosen?.guessed,
      support:law?.history.length??0,refutations:law?.failures??0,
      methods:programs.flatMap(t=>t.because??t.method),options:law?.models.length??0};
    readings.push({g:f.g,proof:common});
  }
  return readings;
}
export function distributionProof(z){
  if(!z)return;
  const {f,path,testing,before,current,target,expanded}=z;
  const base={places:f.g.points,values:before,stock:current,target,
    marks:f.roles.map(r=>r.supports.map(m=>m.center)),controls:f.controls.length};
  if(testing)return {...base,trial:true};
  return {...base,expanded,trial:false,arrivals:path.map(t=>t.edge.state),
    inputs:path.map(t=>t.command.command),assumed:path.map(t=>!!t.command.guessed),
    final:path.length===1};
}
export function bindDistribution(memory,s,plan,ask,facts){
  const readings=predictions(memory,s,plan.command,plan);
  for(const {g,proof}of readings)ask('redistributed',null,true,
    'the next visible allocation will contradict the projected permutation',
    n=>{const v=readSites(g,n.raw??n);return !!v&&same(v,proof.value)},undefined,proof);
  const z=plan.movement;
  if(z?.path?.length===1){
    ask('jointPlacement',null,true,'the simultaneous alignment is insufficient or the transition differs',()=>false);
    facts.at(-1).credit=true;
  }
  return distributionProof(z);
}
