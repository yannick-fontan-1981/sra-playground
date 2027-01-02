// Finite transition algebra for participants carrying sequences.
// The issuing participant and the receiver use the same interpreter.
// "erode" consumes the last remaining instruction, "displace" changes
// the support. Neither effect is encoded in the shape of a mark.
import {at,key} from '../../factors/scene.mjs';
import {applyChange} from './contact-transitions.mjs';
const radial=['erode','displace'];
export const copyState=s=>({sites:s.sites.slice(),sizes:s.sizes.slice(),word:s.word});
export const achieved=s=>s.sites[0]>=0&&s.sites.slice(1).every(i=>i<0);
export const signature=s=>s.sites.join('.')+'/'+s.sizes.join('.');
export const live=s=>s.sites.flatMap((k,i)=>i&&k>=0?[i]:[]);

export function relations(x,g){
  const {basis:[a,b],lookup,sites}=x;
  if(!g.spend('links',sites.length*(x.controls.cards.length+16)))return;
  const land=p=>lookup.get(key(p))??-1;
  const moves=new Map(x.controls.cards.map(t=>[t.color,sites.map(({p})=>land(at(p,t.move)))]));
  const adjacent=sites.map(({p})=>{
    const result=new Map();
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j){
      const n=land(at(at(p,a,i),b,j));
      if(n>=0)result.set(n,land(at(at(p,a,2*i),b,2*j)));
    }
    return result;
  });
  return {moves,adjacent};
}

// Prior receptions can mark a binding as less surprising. Keep
// conflicting assignments available if the old interpretation fails.
export function meanings(x,retained,g,controls){
  const signs=[...x.alphabet.values()].filter(t=>t.form);
  if(!signs.length||signs.length>4)return [];
  const alternatives=controls.noDisplacement?['erode']:controls.noErosion?['displace']:radial;
  const out=[];
  function visit(i,roles,penalty){
    if(i===signs.length){
      if(!x.danger.size&&![...roles.values()].includes('erode'))return;
      out.push({roles,penalty});return;
    }
    const {color,form}=signs[i];
    const prior=retained.find(t=>t.form===form);
    const other=retained.filter(t=>t.form!==form);
    for(const role of alternatives){
      if(!g.spend('constraints',retained.length+roles.size+2))return;
      const repeated=[...roles.values()].includes(role)||other.some(t=>t.role===role);
      const extra=prior?Number(prior.role!==role)*(signs.length+1):Number(repeated);
      const extension=new Map(roles);
      extension.set(color,role);
      visit(i+1,extension,penalty+extra);
    }
  }
  visit(0,new Map(),0);
  if(!g.spend('formed',out.length*signs.length,out.length))return [];
  return out.sort((a,b)=>a.penalty-b.penalty);
}

function respond(x,s,i,role,target){
  const next=applyChange(s.sites[i],s.sizes[i],role,target,
    k=>s.sites.includes(k),k=>!x.safe&&x.danger.has(k));
  s.sites[i]=next.site;
  s.sizes[i]=next.size;
}

export function operate(x,s,roles,i,c){
  const p=s.sites[i];
  const to=x.moves.get(c);
  if(to)return respond(x,s,i,'displace',to[p]);
  const role=roles.get(c);
  if(!role)return;
  for(let j=0;j<s.sites.length;j++){
    if(i===j||s.sites[j]<0)continue;
    const dest=x.adjacent[p].get(s.sites[j]);
    if(dest===undefined)continue;
    respond(x,s,j,role,dest);
  }
}

// A search edge is one atomic operation on the finite world, with
// movement and contact tables charged in advance. Debits occur before
// the operation even when it has no consequence.
export function interpreter(x,cost){
  const stats={expanded:0,steps:0,ticks:0,orders:0,comparisons:0,cut:false};
  function pay(n=1){
    if(cost.budget.edges<n){stats.cut=true;return false}
    cost.budget.edges-=n;
    return true;
  }
  function open(){
    if(!cost.budget.search||!pay()){stats.cut=true;return false}
    cost.budget.search--;stats.expanded++;
    return true;
  }
  function play(s,i,roles){
    const series=i?x.words[i]:s.word;
    const size=s.sizes[i];
    for(let j=0;j<size&&s.sites[i]>=0;j++){
      if(!pay())return false;
      stats.steps++;
      const pos=x.backwards?size-1-j:j;
      operate(x,s,roles,i,series[pos]);
    }
    return true;
  }
  function cycle(state,roles,order,started=false){
    if(!open())return;
    stats.ticks++;
    const s=copyState(state);
    if(!started&&!play(s,0,roles))return;
    if(x.ignoreResponse)return s;
    for(const i of order??live(s)){
      if(s.sites[0]<0)break;
      if(s.sites[i]>=0&&!play(s,i,roles))return;
    }
    return s;
  }
  // Universal check before committing a project. The opponent order
  // may vary from one turn to another. Abort on lack of evidence.
  function* outcomes(state,roles){
    if(!open())return;
    const s=copyState(state);
    if(!play(s,0,roles))return;
    function* successors(current,left){
      if(!left.length||current.sites[0]<0||x.ignoreResponse){
        stats.orders++;
        yield current;
        return;
      }
      for(const [j,k]of left.entries()){
        if(!open())return;
        const result=copyState(current);
        if(result.sites[k]>=0&&!play(result,k,roles))return;
        yield* successors(result,left.toSpliced(j,1));
        if(stats.cut)return;
      }
    }
    yield* successors(s,live(s));
  }
  function verify(start,roles,ticks){
    const history=[];
    let s=start;
    for(let i=0;i<ticks;i++){
      let first;
      for(const end of outcomes(s,roles)){
        if(!pay())return;
        stats.comparisons++;
        if(achieved(end)!==(i===ticks-1)||end.sites[0]<0||
          first&&!achieved(end)&&signature(end)!==signature(first))return;
        first=end;
      }
      if(!first||stats.cut)return;
      history.push(first);
      s=first;
    }
    return history;
  }
  return {pay,open,cycle,verify,outcomes,stats};
}
