// A repeated intervention can contradict a fixed mapping even if each
// visible change preserves all the values. Keep distinct the two cases:
// a different place rule, or the same rule acting on a moving argument.
import {addVectors as shifted} from './geometry.mjs';
import {indices as range} from './collections.mjs';
import {key} from './scene.mjs';
import {same,displace,partition,propose,preferred} from './permutation.mjs';

const vector=(a,b)=>a.map((x,i)=>b[i]-x);
function following(points,values,{value,delta}){
  const index=new Map(points.map((p,i)=>[key(p),i]));
  const p=range(points.length),taken=new Set();
  let n=0;
  for(const [i,v] of values.entries())if(v===value){
    const j=index.get(key(shifted(points[i],delta)));
    if(j==null||values[j]===value||taken.has(j))return;
    taken.add(j);
    p[i]=j;p[j]=i;n++;
  }
  if(n)return p;
}
export function bindings(points,{before,after}){
  const moves=[];
  // The shape can be a collection of indistinguishable parts. Their
  // translation has to explain the entire observed exchange.
  for(const value of new Set(before)){
    const i=before.findIndex(v=>v===value);
    if(after[i]===value)continue;
    for(const [j,v]of after.entries())if(v===value&&before[j]!==value){
      const role={value,delta:vector(points[i],points[j])};
      const p=following(points,before,role);
      if(p&&same(after,displace(before,p)))moves.push(role);
    }
  }
  return moves;
}

function transition(points,before,events){
  const first=events.find(t=>!same(t.before,t.after));
  if(!first)return [];
  const modes=bindings(points,first),proposals=new Map();
  for(const t of modes){
    if(!events.every(r=>{
      const p=following(points,r.before,t);
      return p&&same(displace(r.before,p),r.after);
    }))continue;
    const p=following(points,before,t);
    if(p)proposals.set(p.join(),{p,role:t,because:['tracked']});
  }
  return [...proposals.values()];
}

// Counting admissible bijections gives a prequential test without
// enumerating them. Before observing the first example all n! maps
// are possible. Each extra example refines a partition of the places.
const sums=[0];
function logOrders(n){
  while(sums.length<=n)sums.push(sums.at(-1)+Math.log(sums.length));
  return sums[n];
}
function evidence(history){
  const parts=partition(history);
  if(!parts)return;
  const n=history[0].before.length;
  const log=parts.reduce((v,p)=>v+logOrders(p.origins.length),0);
  // Compare a shared rule with a fresh random rule after each action.
  // A repeated image can provide evidence but does not name a unique map.
  const fresh=history.reduce((v,r)=>{
    const counts=new Map();
    for(const x of r.before)counts.set(x,(counts.get(x)??0)+1);
    return v+[...counts.values()].reduce((n,v)=>n+logOrders(v),0)-logOrders(n);
  },0);
  return {gain:log-logOrders(n)-fresh,parts};
}
function factor(samples,period){
  const tables=range(period).map(()=>new Map());
  for(const {name,at,before,after}of samples){
    const table=tables[at%period];
    if(!table.has(name))table.set(name,[]);
    table.get(name).push({before,after});
  }
  let gain=0;
  for(const table of tables)for(const values of table.values()){
    const proof=evidence(values);
    if(!proof)return;
    gain+=proof.gain;
  }
  return {period,tables,score:gain-2*Math.log(period)};
}
export function phase(samples){
  if(samples.length<2||factor(samples,1))return;
  let best;
  const ticks=new Set(samples.map(x=>x.at)).size;
  for(let p=2;p<=Math.floor(ticks/2);p++){
    const interpretation=factor(samples,p);
    if(interpretation&&interpretation.score>0&&(!best||interpretation.score>best.score))
      best=interpretation;
  }
  return best;
}

// Under the uniform law on the remaining bijections, the possible
// images of the current values have equal probabilities.
export function information(history,before){
  const split=history.length?partition(history):[{origins:range(before.length)}];
  if(!split)return;
  let gain=0;
  for(const {origins} of split){
    const counts=new Map();
    for(const i of origins)counts.set(before[i],(counts.get(before[i])??0)+1);
    gain+=logOrders(origins.length);
    for(const n of counts.values())gain-=logOrders(n);
  }
  return gain;
}
export function entailed(rows,before){
  const groups=partition(rows);
  return !!groups&&groups.every(({origins})=>origins.every(i=>before[i]===before[origins[0]]));
}
// Commands need not have unique effects. Compare the cost of two
// independent explanations with that of one shared explanation, in
// the same direction or reversed. A shared operator must satisfy all
// the previous observation pairs in either orientation.
const reverse=rows=>rows.map(({before,after})=>({before:after,after:before}));
export function identify(tables,{forbidForward=false,forbidReverse=false,record}={}){
  const groups=[];
  for(const [i,table]of tables.entries())for(const [name,history]of table){
    groups.push({history,members:[{i,name,flipped:false}],gain:evidence(history).gain});
  }
  const population=groups.length;
  const prior=Math.log(Math.max(2,2*(population-1)));
  while(groups.length>1){
    let best;
    for(const [a,x]of groups.entries())for(let b=0;b<a;b++){
      const y=groups[b];
      for(const flip of [false,true]){
        if(flip?forbidReverse:forbidForward)continue;
        if(forbidForward&&x.members.length+y.members.length>2)continue;
        const history=x.history.concat(flip?reverse(y.history):y.history);
        const proof=evidence(history);
        if(!proof)continue;
        const increase=proof.gain-x.gain-y.gain-prior;
        if(increase>0&&(!best||increase>best.increase))
          best={a,b,flip,increase,history,gain:proof.gain};
      }
    }
    if(!best)break;
    const {a,b,flip,history,gain}=best;
    const members=groups[a].members.concat(groups[b].members.map(t=>({...t,flipped:t.flipped!==flip})));
    groups.splice(a,1);groups.splice(b,1,{history,gain,members});
  }
  const out=tables.map(()=>new Map());
  for(const {history,members}of groups)for(const {i,name,flipped}of members){
    out[i].set(name,flipped?reverse(history):history);
    if(record&&members.length>1){
      const sources=members.map(v=>({name:v.name,phase:v.i,reverse:v.flipped!==flipped,
        observations:tables[v.i].get(v.name).length}));
      const separate=members.reduce((n,v)=>n+evidence(tables[v.i].get(v.name)).gain,0);
      record(i,name,{input:name,sources,population,support:history.length,
        surplus:evidence(history).gain-separate-(members.length-1)*prior});
    }
  }
  return out;
}
// Compatible observations from distinct inputs can refine one another
// before any clock is discovered. An earlier counterexample to the
// stationary law suspends this transfer, even if a short suffix fits.
export function jointLaw(table,keys,context,options={}){
  if(context?.dispute||table.size<2)return;
  const samples=new Map(),records=new Map();
  for(const id of keys){
    const h=table.get(id);
    if(h?.models.length)samples.set(id,h.history);
  }
  if(samples.size<2)return;
  const [histories]=identify([samples],{forbidForward:options.noEqual,forbidReverse:options.noReciprocal,
    record:(_,name,data)=>records.set(name,data)});
  if(records.size)return {histories,records};
}
export class Alternatives{
  constructor(options={}){
    this.options=options;
    this.at=0;
    this.trail=[];
    this.samples=[];
    this.byInput=new Map();
    this.dispute=false;
  }
  tick(name,before,after,active=true){
    this.trail.push(this.at);
    if(!active)return;
    const at=this.at++;
    if(!before||!after)return;
    const row={name,at,before,after};
    if(!partition([row])){
      this.samples=[];
      this.conditional=undefined;
      this.dispute=false;
      this.byInput.delete(name);
      return;
    }
    // Repeating an identical experiment immediately after restoration
    // must not manufacture another tick of corroboration.
    if(this.samples.some(t=>t.at===at&&t.name===name&&
      same(t.before,before)&&same(t.after,after)))return;
    let recent=this.byInput.get(name)??[];
    recent=recent.concat(row).slice(-5);
    this.byInput.set(name,recent);
    const compatible=partition(recent);
    if(!compatible)this.dispute=true;
    this.samples.push(row);
    if(this.samples.length>32)this.samples.shift();
    if(this.dispute&&!this.options.noContexts){
      this.conditional=phase(this.samples);
      if(this.conditional&&!this.options.noAliases){
        this.conditional.tables=identify(this.conditional.tables);
      }
    }
  }
  restore(kind,exact=true){
    if(!exact){
      // The intended starting state was not obtained. Keep the
      // unconditional evidence in the caller, discard the clock.
      this.at=0;this.trail=[];this.samples=[];this.byInput.clear();
      this.dispute=false;this.conditional=undefined;
      return;
    }
    if(kind==='undo'&&this.trail.length)this.at=this.trail.pop();
    else{this.at=0;this.trail.length=0}
  }
  transform(g,name,before,prior,offset=0){
    const {options,conditional}=this;
    if(!options.noTracking){
      const recent=this.byInput.get(name);
      if(recent?.length>=2){
        const history=recent.slice(-2);
        if(!partition(history)){
          const list=transition(g.points,before,history);
          if(list.length===1)return {result:list[0],support:2};
        }
      }
    }
    if(!conditional)return;
    const {tables,period}=conditional;
    const state=(this.at+offset)%period;
    const rows=tables[state].get(name);
    if(!rows?.some(t=>!same(t.before,t.after)))return;
    // A hypothetical future may require a guess, but an unsolicited
    // revision of another forecast requires a determined image.
    if(!entailed(rows,before))return;
    const plans=preferred(propose(g,rows),prior,options.poolReasons);
    if(!plans.length)return;
    return {period,state,result:{p:plans[0].p,because:['conditioned',...plans[0].because]},support:rows.length};
  }
}
