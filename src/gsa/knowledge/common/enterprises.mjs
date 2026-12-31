// Competing complete bindings. Compare required continuations before
// materialising orders of work. No ranking from the substitution solver.
import {canonical} from './knowledge.mjs';
import {completionOf,actionPair,completion} from './alternatives.mjs';
import {compose} from './compose.mjs';

function requiresReturn(contents,sign,syntax){
  for(const g of syntax.groups){
    const rest=sign===1?g.slice(0,-1):g.slice(1);
    if(rest.some(j=>syntax.references.includes(contents[j])))return true;
  }
  return false;
}
function assignment(x,contents){
  const held=x.held;
  const bound=new Set(x.bindings.map(([i])=>i));
  const done=new Set(x.bindings.map(([,j])=>j));
  for(const [i,k] of x.types.entries()){
    if(bound.has(i)||held?.[0]===0&&held[1]!==i)continue;
    for(const [j,y] of contents.entries()){
      if(done.has(j)||y!==k||held?.[0]===1&&held[1]!==j)continue;
      const pairs=completionOf(x,contents,[i,j]);
      if(pairs)return pairs;
    }
  }
}
function classes(rs,x,cost,options){
  const entries=new Map(),n=x.types.length;
  for(const [i,r]of rs.entries())for(const contents of r.law.outcomes){
    if(!cost.assess(0,n*(1+x.syntax.references.length)))return;
    const key=canonical(contents);
    if(!entries.has(key))entries.set(key,{contents,worlds:[],depends:[]});
    const t=entries.get(key);
    if(requiresReturn(contents,r.law.sense,x.syntax))t.depends.push(i);
    t.worlds.push(i);
  }
  // The control removes only the inference about unfinished work.
  // Where no invariant witness is known, keep the conditional one.
  const required=new Set(rs.map((_,i)=>i));
  if(options.independent)for(const t of entries.values())
    for(const w of t.worlds)if(!t.depends.includes(w))required.delete(w);
  const maps=new Map();
  for(const t of entries.values()){
    const valid=t.worlds.filter(i=>required.has(i)||!t.depends.includes(i));
    if(!valid.length)continue;
    const key=canonical(valid);
    if(maps.has(key))continue;
    if(!cost.assess(0,n*n*n))return;
    const pairs=assignment(x,t.contents);
    if(!pairs)continue;
    maps.set(key,{pairs,valid,depends:t.depends});
  }
  return {maps:[...maps.values()],initial:entries.size};
}

function realization(x,form,rs,world,commit,measure){
  const {pairs,depends}=form;
  const steps=[],done=[],sideEffects=['occupies-site','consumes-supply'];
  const assumptions=depends.includes(world)?['return-required']:[];
  const pending=assumptions.slice();
  const info=[];
  if(measure){
    steps.push(commit);
    done.push([]);
    sideEffects.push('spends-observation','silent-or-premature-credit-possible');
    assumptions.push('distinct-end-visible-before-commitment');
    info.push({test:'address-of-indication',in:1});
  }
  for(const [i,p] of pairs.entries()){
    const actions=actionPair(x,p,i===0?x.held:null);
    steps.push(...actions);
    if(actions.length===2)done.push([]);
    done.push([p[1]]);
  }
  steps.push(commit);
  done.push([]);
  return {steps,done,pairs,world,sideEffects,assumptions,pending,info,
    ...measure&&{read:{0:[rs[world].law.sense]}}};
}

export function enterprises(rs,context,base,options){
  const x=rs[0].relation,{menu,remaining,cost}=context;
  const commit=completion(menu);
  if(!x.syntax||!commit)return base(rs,context);
  const necessary=(x.types.length-x.bindings.length)*2-Number(!!x.held)+1;
  if(necessary>remaining)return {offers:[],lack:'insufficient-horizon'};
  const sets=classes(rs,x,cost,options);
  if(!sets)return {offers:[],cut:'class-reduction-limit'};
  const {maps,initial}=sets;
  const shared=maps.some(t=>t.valid.length===rs.length);
  const room=!x.held&&!x.syntax.asked&&x.syntax.ends&&remaining>necessary;
  const measure=!!(room&&!shared&&rs.length>1&&options.question);
  const proofs=[];
  for(const m of maps)for(const world of m.valid){
    if(!cost.assess(1,x.types.length*2))return {offers:[],cut:'materialisation-limit'};
    proofs.push(realization(x,m,rs,world,commit,false));
    if(measure){
      if(!cost.assess(1,x.types.length*2+1))return {offers:[],cut:'materialisation-limit'};
      proofs.push(realization(x,m,rs,world,commit,true));
    }
  }
  const result=compose(rs,proofs,context,options);
  result.attempts.unshift({available:initial,classes:maps.length,
    need:!shared&&rs.length>1?'orientation-before-irreversible-placement':'joint-arrangement',
    needed:necessary,spare:remaining-necessary,measure});
  return result;
}
