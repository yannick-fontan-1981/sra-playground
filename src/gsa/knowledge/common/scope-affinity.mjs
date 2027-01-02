// Estimate the usefulness of reconstructing the scope of an operator.
// Find a public input and an object that can change it, then ask whether a
// proposed scope supplies a missing effect. No projected command is issued.
import {advance} from './surface-facts.mjs';

const cargo=s=>s.crates.concat(s.threats);
export function interests(x,pay){
  const {pool,state}=x.report;
  const material=cargo(state);
  if(!pool?.gates?.length||!pool.conditions.length||!material.length)return;
  if(!pay(2*material.length+state.mirrors.length+(state.covered?.length??0)+pool.gates.length+pool.conditions.length))return;
  const gates=new Map(pool.gates.map(g=>[g.i,g]));
  const occupied=new Set([...material,...state.mirrors,...(state.covered??[])]);
  const unmet=new Set(),committed=new Set();
  for(const c of pool.conditions){
    if(!pay(c.plates.length+c.gates.length))return;
    if(c.gates.length)for(const p of c.plates)committed.add(p);
    if(!c.gates.some(i=>gates.has(i)&&!gates.get(i).reversed&&!gates.get(i).open))continue;
    for(const p of c.plates)if(!occupied.has(p))unmet.add(p);
  }
  const available=material.filter(p=>!committed.has(p));
  if(unmet.size&&available.length)return {unmet:[...unmet],available};
}

const separation=(g,a,b)=>Math.abs(a%g.w-b%g.w)+Math.abs(Math.floor(a/g.w)-Math.floor(b/g.w));

export function forecast(x,i,hypothesis,task,pay){
  const {m:{g,state}}=x,projected={...state,turn:i};
  const {area,...plain}=hypothesis;
  const laws=[[],[]];
  laws[0][i]=plain;laws[1][i]=hypothesis;
  const evidence=[];
  for(let d=1;d<=4;d++){
    if(!pay(2+task.available.length*(2+task.unmet.length)))return;
    const [base,extended]=laws.map(v=>advance(g,projected,d,v)??projected);
    for(const p of task.available){
      const k=state.crates.includes(p)?'crates':'threats';
      const to=g.step[d][p];
      if(to<0||extended[k].includes(p)||!extended[k].includes(to)||state[k].includes(to))continue;
      if(!base[k].includes(p)&&base[k].includes(to))continue;
      for(const target of task.unmet)if(separation(g,to,target)<separation(g,p,target))
        evidence.push({p,to,target});
    }
  }
  return {inspected:8,differences:evidence};
}

// Relax other bodies and disputed gates. A static wall or an unsupported
// landing still invalidates an ordinary forward contact in this projection.
// This test does not rule out a different operation or a future bridge.
export function blocked(g,s,task,pay,ignoreRisk=false){
  if(!pay(task.available.length*9+s.bridges.length+s.threats.length))return;
  const supported=new Set(s.bridges),hazards=new Set(s.threats);
  const pass=p=>p>=0&&!g.wall[p]&&(!g.water[p]||supported.has(p));
  const geometric=task.available.filter(p=>!(pass(g.step[1][p])&&pass(g.step[2][p])||
    pass(g.step[3][p])&&pass(g.step[4][p])));
  // A forward push ends adjacent to the displaced object. Even with
  // both squares clear, this cannot safely keep a contact hazard alive.
  const unsafe=task.available.filter(i=>hazards.has(i)&&!geometric.includes(i));
  const confined=ignoreRisk?geometric:geometric.concat(unsafe);
  const ordinary=task.available.length-confined.length;
  return {confined,geometric,unsafe,ordinary,pressure:!!confined.length&&ordinary<task.unmet.length};
}

export function relevant(x,i,hypothesis,cost,o,support){
  const pay=n=>cost.assess(0,n);
  const task=interests(x,pay);
  if(!task)return;
  if(o.looseScope)return {kind:'unfilled-input',...task};
  const bound=blocked(x.m.g,x.m.state,task,pay,o.ignoreContactRisk);
  if(!bound)return;
  if(!o.localTest&&!o.previousBreadth&&!o.parallelScope){
    if(!bound.pressure)return;
    return {kind:'pressure',...task,...bound};
  }
  const test=forecast(x,i,hypothesis,task,pay);
  if(!test)return;
  const coupled=test.differences.some(a=>test.differences.some(b=>
    a.to-a.p===b.to-b.p&&a.p!==b.p&&a.target!==b.target));
  const helpful=o.localTest?test.differences.length:o.previousBreadth?
    test.differences.length||support>1:bound.pressure||coupled;
  if(!helpful)return;
  return {kind:bound.pressure&&!o.localTest?'pressure':coupled?'parallel':
    test.differences.length?'differential':'repeated',...task,...bound,...test};
}

// An attribution control on the candidate used for projection only.
// Keep the sensor domain, history and all observed measurements intact.
export function forecastScope(x,o,cost){
  if(!x?.recoveries?.length||!x.focus?.length||!x.report?.laws)return;
  const uses=[];
  for(const t of x.recoveries){
    if(!t.applied)continue;
    const i=t.actor,a=x.report.laws[i];
    if(a?.length!==1||a[0].area!==t.area||
      !x.focus.some(v=>v.actor===i&&v.source===t.source&&v.applied))continue;
    if(!cost.assess(0,1+x.focus.length))return;
    const {area,...basis}=a[0];
    const chosen=o.zeroScope?0:o.shrinkScope?Math.max(0,area-1):o.expandScope?area+1:area;
    x.report.laws[i]=[chosen?{...basis,area:chosen}:basis];
    uses.push({actor:i,measured:area,projected:chosen});
  }
  if(uses.length)return uses;
}
