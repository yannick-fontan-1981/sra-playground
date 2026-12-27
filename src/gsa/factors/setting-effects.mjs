// Infer the contribution of an isolated operation from two public
// outcomes. The command's hypothesized kind is deliberately not an input.
// A one-unit balance can change place, type, both, or disappear.
import {multiset,applyRule} from './material-flow.mjs';
import {order,transition,argument,target} from './setting-pairs.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function changes(sites,first,last){
  if(sites.length!==first.length||last.length!==first.length)return;
  const lost=[],gained=[];
  for(const [i,site]of sites.entries()){
    const left=multiset(first[i]),right=multiset(last[i]);
    for(const token of new Set([...left.keys(),...right.keys()])){
      const delta=(right.get(token)??0)-(left.get(token)??0);
      if(Math.abs(delta)>1)return;
      if(delta)(delta<0?lost:gained).push({site,token});
    }
  }
  if(lost.length!==1||gained.length>1)return;
  return {removed:lost[0],added:gained[0]};
}

function equalScope(q,r){
  return same(q.scope,r.scope)&&same(q.state,r.state)&&
    q.commands.length===r.commands.length&&q.commands.length===q.state.places.length;
}
export function isolateUnit(control,active){
  const {proof:q,response:u}=control,{proof:r,response:v}=active;
  if(!equalScope(q,r)||!u?.actual||!v?.actual)return;
  const varied=q.commands.flatMap((c,i)=>same(c,r.commands[i])?[]:[i]);
  if(varied.length!==1)return;
  const [actor]=varied,op=r.commands[actor];
  if(!op||q.commands[actor])return;
  const fixed=q.commands.filter(Boolean);
  // A standing command can remain on in both arms. Its effect cancels
  // only if reproduced outside the intervention's source and destination.
  if(!fixed.length&&!same(q.state,u.actual))return;
  const affected=new Set([op.at,op.dest??op.at]);
  if(fixed.some(c=>affected.has(c.at)||affected.has(c.dest)))return;
  if(u.actual.places[actor]!==op.at||[...affected].some(at=>{
    const i=q.scope.sites.indexOf(at);
    return i<0||!same(q.state.bags[i],u.actual.bags[i]);
  }))return;
  const sites=r.scope.sites,sign=r.scope.signs.find(t=>t.row===op.sign);
  if(!sign||op.at!==q.state.places[actor]||r.scope.actors[actor]==null)return;
  const delta=changes(sites,u.actual.bags,v.actual.bags);
  if(!delta||delta.removed.site!==op.at||delta.removed.token!==op.item)return;
  const {added}=delta,argumentValue=argument(op);
  if(added&&added.site!==op.at&&added.site!==argumentValue)return;
  if(added&&added.token!==op.item&&added.token!==argumentValue)return;
  const moved=added&&added.site!==op.at;
  const changed=added&&added.token!==op.item;
  if(moved&&changed)return;
  const positions=u.actual.places.slice();
  if(moved)positions[actor]=added.site;
  if(!same(positions,v.actual.places))return;
  const rule={moves:!!moved,delivers:added?changed?'argument':'input':null};
  return {actor:r.scope.actors[actor],input:op.item,origin:op.at,argument:argumentValue,sign,rule,
    background:fixed.length,delta,expected:!!u.ok&&!!v.ok};
}

const signature=t=>JSON.stringify([t.shape,t.arity]);
const render=(model,counts)=>model.sites.map(site=>{
  const m=counts.get(site);
  return order([...m].flatMap(([token,n])=>Array(n).fill(token)));
});

// Predict a silent actor by subtracting its learned contribution from
// a planned batch. Check this against forward simulation without the
// actor. If either account is inapplicable, issue no attribution.
export function withoutActor(model,commands,i,state,after,rule){
  const op=commands[i];
  if(!op||after.places.length!==commands.length||state.places[i]!==op.at)return;
  const dest=rule.moves?argument(op):op.at;
  const token=rule.delivers==='argument'?argument(op):op.item;
  if(dest==null||rule.delivers&&token==null||after.places[i]!==dest)return;
  const counts=new Map(model.sites.map((site,j)=>[site,multiset(after.bags[j])]));
  if(!counts.has(dest)||!counts.has(op.at))return;
  if(rule.delivers){
    const left=applyRule(counts.get(dest),{from:[token],to:[]});
    if(!left)return;
    counts.set(dest,left);
  }
  counts.set(op.at,applyRule(counts.get(op.at),{from:[],to:[op.item]}));
  const places=after.places.slice();places[i]=op.at;
  const expected={places,bags:render(model,counts)};
  const reduced=commands.slice();reduced[i]=null;
  const witness=transition(model,state,reduced);
  if(!witness||!same(witness.state,expected)||same(after,expected))return;
  return {after:expected,commands:reduced,terminal:target(expected)};
}

export class Effects{
  constructor(){this.learned=new Map()}
  learn(before,after,witness){
    const fact=isolateUnit(before,after);
    if(!fact)return;
    const key=signature(fact.sign),previous=this.learned.get(key);
    const conflict=previous&&!same(previous.rule,fact.rule);
    if(conflict||!fact.expected){
      this.learned.delete(key);
      return {...fact,witness,status:'challenged'};
    }
    this.learned.set(key,{...fact,witness});
    return {...fact,witness,status:'supported'};
  }
  explain(z,model,prediction){
    if(!this.learned.size)return [];
    const {state,commands,after}=prediction;
    const out=[];
    for(const [i,op]of commands.entries()){
      if(!op)continue;
      const sign=z.memory.symbols.find(t=>t.row===op.sign);
      const fact=sign&&this.learned.get(signature(sign));
      if(!fact)continue;
      const omit=withoutActor(model,commands,i,state,after,fact.rule);
      if(!omit)continue;
      const who=z.controls[i].who;
      out.push({i,who,sign:op.sign,rule:fact.rule,witness:fact.witness,
        elsewhere:who!==fact.actor||op.at!==fact.origin||op.item!==fact.input||argument(op)!==fact.argument,
        otherActor:who!==fact.actor,otherItem:op.item!==fact.input,omit});
    }
    return out;
  }
}
