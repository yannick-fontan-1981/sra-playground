// A control can change which effect another control has, while the
// observed placement remains unchanged. Retain the smallest suffix
// which separates incompatible observations. The inferred state is
// an index into this record, never an input from the environment.
import {partition,same} from './permutation.mjs';
import {encoded} from './collections.mjs';

export class Precedents{
  constructor(depth=3){
    this.depth=depth;
    this.rows=[];
    this.reset();
  }
  reset(){
    this.prior=[];
    this.trail=[];
  }
  restore(kind,exact){
    if(!exact){this.reset();this.rows=[];return}
    if(kind==='undo'&&this.trail.length)this.prior=this.trail.pop();
    else this.reset();
  }
  record(name,before,after,active=true){
    this.trail.push(this.prior);
    if(!active)return;
    const prior=this.prior;
    this.prior=prior.concat(name).slice(-this.depth);
    if(!before||!after||!partition([{before,after}])){
      // A discontinuity is not an observed action of the empty history.
      this.prior=Array(this.depth).fill(null);
      return;
    }
    if(prior.includes(null))return;
    if(this.rows.some(t=>t.name===name&&same(t.prior,prior)&&
      same(t.before,before)&&same(t.after,after)))return;
    this.rows.push({prior,name,before,after});
    if(this.rows.length>48)this.rows.shift();
  }
  predict(controls){
    if(this.prior.includes(null)||this.rows.length<2)return;
    return shortestHistory(this.rows,this.prior,controls,this.depth);
  }
}

function mapping(rows){
  const groups=partition(rows);
  if(!groups||groups.some(t=>t.origins.length!==1))return;
  const p=Array(groups.length);
  for(const t of groups)p[t.origins[0]]=t.options[0];
  return p;
}
function sameMap(a,b){return a&&b&&same(a.p,b.p)}

// Use only observed, completely resolved permutations. An action with
// a unique image on today's board need not have one on a future board.
export function shortestHistory(rows,prior,controls,depth){
  const eligible=rows.filter(t=>controls.has(t.name));
  const changed=eligible.some((t,i)=>eligible.slice(0,i).some(u=>
    u.name===t.name&&same(t.before,u.before)&&!same(t.after,u.after)));
  if(!changed)return;
  for(let width=1;width<=depth;width++){
    const groups=new Map(),states=[prior.slice(-width)];
    function state(s){
      const index=states.findIndex(v=>same(v,s));
      if(index>=0)return index;
      return states.push(s)-1;
    }
    for(const t of eligible){
      const when=state(t.prior.slice(-width)),key=encoded([when,t.name]);
      if(!groups.has(key))groups.set(key,{when,name:t.name,rows:[]});
      groups.get(key).rows.push(t);
    }
    const sets=[...groups.values()];
    if(sets.some(group=>!partition(group.rows)))continue;
    const candidates=[],tested=new Set();
    for(const group of sets){
      const {when,name}=group;
      if(!when)tested.add(name);
      const p=mapping(group.rows);
      if(!p)continue;
      const next=state(states[when].concat(name).slice(-width));
      const still=p.every((v,i)=>v===i);
      candidates.push({p,command:controls.get(name),when,next,still,
        source:name,method:['precursor'],support:group.rows.length,
        risk:.15/group.rows.length,history:states[when]});
    }
    if(!candidates.some(t=>candidates.some(u=>t.source===u.source&&!sameMap(t,u)))||
      !candidates.some(t=>!t.when))continue;
    const useful=candidates.filter(t=>!t.still||t.next!==t.when);
    if(useful.some(t=>!t.when))return {depth:width,states,candidates:useful,tested};
  }
}
