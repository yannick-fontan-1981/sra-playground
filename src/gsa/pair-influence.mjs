import {Investigation,click,numberOf,licensed} from './law-program.mjs';
import {chambers,positions,force,matches,remeasure} from './chamber-grid.mjs';

const flip=(a,i)=>a.map((v,k)=>k===i?-v:v);
const indices=a=>[...new Set(a.map(t=>t[0]))];
const price=(a,b)=>a.filter((x,i)=>x!==b[i]).length;
const assignments=(vars,at,values,emit)=>{
  if(at===vars.length)return emit(values.slice());
  for(const v of [-1,1]){
    values[vars[at]]=v;
    assignments(vars,at+1,values,emit);
  }
};
export function constraints(m){
  const out=[];
  for(const {id,target} of m.rooms)if(target)for(const [axis,required] of target.entries()){
    const terms=m.effects[id][axis],variables=indices(terms),possible=[];
    assignments(variables,0,[],v=>{
      if(force(terms,v)===required)possible.push(v);
    });
    out.push({id,axis,required,variables,possible});
  }
  return out;
}
// An axis may be centered by either sign on its two opposite neighbors.
// Keep both explanations until another target or a cost separates them.
export function fitSigns(m){
  const clauses=constraints(m);
  let best,inspected=0;
  const solve=values=>{
    if(++inspected>100000)return;
    const cost=values.filter((v,i)=>v&&v!==m.signs[i]).length;
    if(best&&cost>=best.cost)return;
    let critical;
    for(const {variables,possible} of clauses){
      const options=possible.filter(a=>variables.every(i=>!values[i]||values[i]===a[i]));
      if(!options.length)return;
      if(!variables.some(i=>!values[i]))continue;
      if(!critical||options.length<critical.options.length)critical={variables,options};
    }
    if(!critical){
      const goal=m.signs.map((v,i)=>values[i]||v);
      if(matches(m,positions(m,goal)))best={cost:price(m.signs,goal),goal};
      return;
    }
    const {variables,options}=critical;
    const score=a=>variables.filter(i=>m.signs[i]!==a[i]).length;
    for(const o of options.sort((a,b)=>score(a)-score(b))){
      const next=values.slice();
      for(const i of variables)next[i]=o[i];
      solve(next);
    }
  };
  solve([]);
  if(!best)return;
  return {...best,inspected,clauses};
}

const key=(s,id)=>s.join()+'/'+id;
function prepare(m,budget){
  const plan=fitSigns(m);
  if(!plan?.cost||plan.cost>budget)return;
  const rank=s=>plan.clauses.filter(c=>force(m.effects[c.id][c.axis],s)===c.required).length;
  const alternatives=[];
  for(const t of m.controls){
    if(m.signs[t.id]===plan.goal[t.id]||m.forbidden.has(key(m.signs,t.id)))continue;
    const signs=flip(m.signs,t.id);
    const changed=plan.clauses.filter(c=>c.variables.includes(t.id)).map(c=>[c.id,c.axis,c.required]);
    alternatives.push({t,signs,score:rank(signs),changed});
  }
  const first=alternatives.sort((a,b)=>b.score-a.score||b.changed.length-a.changed.length)[0];
  return first&&{...plan,...first};
}
export class PairInfluence extends Investigation {
  constructor(k){super(k,'pair-influence')}
  recognize(b){
    if(!licensed(b,6)||[1,2,3,4].some(d=>licensed(b,d)))return;
    const m=chambers(b.rows);
    if(!m)return;
    m.forbidden=new Set();
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    const plan=m.proposal=prepare(m,b.left);
    if(!plan)return;
    const {t,signs,changed,cost,goal,inspected}=plan;
    const pose=positions(m,signs);
    return {command:click([t.x,t.y]),cost,strength:0.99,
      law:changed.length>1?'joint':'independent',
      forecast:{signs,pose,complete:matches(m,pose)},
      evidence:{purpose:'satisfy-axes',goal,changed,inspected,affected:t.key,
        remaining:cost,variables:m.controls.length,axes:plan.clauses.length}};
  }
  foresee(m,b,action,own){
    m.issued=undefined;
    if(numberOf(action)!==6)return;
    const {x,y}=action.data;
    const op=own?m.proposal.t:m.controls.find(t=>x===t.x&&y===t.y);
    if(!op)return;
    m.issued=op;
    const signs=flip(m.signs,op.id),pose=positions(m,signs);
    const prior=this.experience.get('balance');
    return [
      {relation:'one-relation',expect:signs,onCredit:true,read:v=>v?.signs,
        laws:['independent','correspondence'],coherences:['C01','C11','C17'],
        rival:'several coupled switches or a literal movement in a demonstration'},
      {relation:'equilibrium',expect:pose,onCredit:true,read:v=>v?.pose,prior,
        laws:['correspondence','joint'],coherences:['C07','C13','C16','C18','C22'],
        rival:'a constant displacement on the demonstrated axis or additive wins'},
      {relation:'simultaneous-occupancy',expect:matches(m,pose),read:(_,b,credit)=>credit,onCredit:true,
        laws:['independent','joint'],coherences:['C07','C23','C27'],
        rival:'a previously achieved position remains acquired after displacement'}
    ];
  }
  perceive(m,b,action,next,credit){
    if(!credit)return remeasure(m,next.rows);
    // Inspect the final position only in an old-board image, when both
    // layouts and all identities are still present in that film.
    if(!next.film)return;
    for(let i=next.film.length-2;i>=0;i--){
      const r=next.film[i];
      const v=remeasure(m,r);
      if(v&&m.issued&&v.signs[m.issued.id]===-m.signs[m.issued.id])return v;
    }
  }
  revise(m,b,action,next,credit,own,v,results){
    if(credit)return {objective:'credited'};
    if(!v){m.lost=true;return}
    if(results[1]?.matched)this.experience.set('balance',results[1].proof);
    if(m.issued&&(!price(m.signs,v.signs)||results[1]?.matched===false))m.forbidden.add(key(m.signs,m.issued.id));
    m.signs=v.signs;
    if(own&&results[1]?.matched===false){
      m.lost=true;
      return {learned:true,blocked:true,back:1,reason:'local influence contradicted'};
    }
    return {learned:!!m.issued};
  }
  restore(m,b){
    const restored=remeasure(m,b.rows);
    if(!restored)return false;
    m.signs=restored.signs;m.lost=false;
    return true;
  }
}
