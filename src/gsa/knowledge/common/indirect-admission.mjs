// Work backwards from unserved mobility regions. The correspondence
// is a relative alignment, not a trajectory. Only the ordinary transition
// system and receipt checks can turn a preparation into a continuation.
import {wet} from './surface-facts.mjs';
import {components} from './walking-regions.mjs';
import {closed} from '../../factors/processes.mjs';
import {crossing} from './admission-services.mjs';

const distance=(g,a,b)=>Math.abs(a%g.w-b%g.w)+Math.abs(Math.floor(a/g.w)-Math.floor(b/g.w));
const opposite=d=>d%2?d+1:d-1;
const earlier=(a,b)=>a.cost-b.cost||a.steps-b.steps||a.from-b.from||a.at-b.at;

// Use an index from walking components to obligations. A pair of rays
// is walked once, irrespective of the number of unfulfilled recipients.
export function placements(g,s,ends,ledger,o={}){
  if(!ledger.pay(ends.length+s.agents.length))return;
  const label=components(g,s,ledger.pay);
  if(!label)return;
  const supplied=new Set(s.agents.map(p=>label[p]).filter(q=>q>=0));
  const due=new Map(),jobs=[];
  for(const goal of ends){
    const domain=label[goal];
    if(supplied.has(domain)||s.agents.includes(goal))continue;
    if(domain<0)return;
    if(!due.has(domain))due.set(domain,[]);
    const job={goal,domain,count:0};
    due.get(domain).push(job);
    jobs.push(job);
  }
  if(!jobs.length)return;
  for(const [j,origin]of s.mirrors.entries()){
    const dirs=g.reflectors[j]?.directions;
    if(!dirs||dirs.length!==2||dirs[0]===dirs[1])continue;
    if(!ledger.pay(g.count))return;
    const canMove=supplied.has(label[origin])&&!o.fixedInstrument;
    for(let at=0;at<g.count;at++){
      if(at!==origin&&(!canMove||label[at]!==label[origin]))continue;
      let a=at,b=at;
      const gates=[];
      for(;;){
        if(!ledger.pay(2))return;
        a=g.step[dirs[0]][a];b=g.step[dirs[1]][b];
        if(a<0||b<0||g.wall[a]||g.wall[b])break;
        if(g.barrier[a])gates.push(a);
        if(g.barrier[b])gates.push(b);
        const [from,to]=due.has(label[a])?[b,a]:[a,b];
        if(!due.has(label[to])||!supplied.has(label[from]))continue;
        if(!ledger.pay(s.agents.length+1))return;
        const steps=distance(g,at,origin);
        const approach=Math.min(...s.agents.map(p=>distance(g,p,from)));
        for(const t of due.get(label[to])){
          if(!ledger.pay(2+gates.length))return;
          const cost=2*steps+distance(g,to,t.goal)+approach;
          const next={j,at,from,to,steps,cost,gates:gates.slice()};
          t.count++;
          if(!t.best||earlier(next,t.best)<0)t.best=next;
        }
      }
    }
  }
  return {label,jobs};
}

// A target on a positive conjunctive control may serve a second
// obligation. An alternative opening or negative control is not such
// a requirement. The order remains revisable even for a positive test.
function dependencies(g,t,ends,ledger){
  const links=new Set();
  for(const p of t.gates){
    if(!ledger.pay(1))return;
    const q=g.barrier[p],c=q.condition;
    if(!c||q.reversed||c.op!=='all'&&c.plates.length!==1)continue;
    if(!ledger.pay(c.plates.length*ends.length))return;
    for(const goal of ends)if(goal!==t.goal&&c.plates.includes(goal))links.add(goal);
  }
  return [...links];
}

// A contact may help just one recipient. This assessment is meant for
// receipts that are themselves conditions of access. Check the actual
// corridor after generating it, not only the existence of a switch.
function grounds(g,goals,ledger){
  const receivers=new Set(goals);
  if(!ledger.pay(goals.length+g.gates.length))return;
  for(const q of g.gates){
    const c=q.condition;
    if(q.reversed||!c||c.op!=='all'&&c.plates.length!==1)continue;
    if(!ledger.pay(c.plates.length))return;
    if(c.plates.some(p=>receivers.has(p)))return true;
  }
  return false;
}

function admissible(g,x,need,ctx,ledger,o){
  if(!o.anySeparation&&!grounds(g,need.sites,ledger))return;
  const s=x.state;
  const seen=placements(g,s,need.sites,ledger,o);
  if(!seen)return;
  const {jobs,label}=seen;
  const selected=jobs.filter(t=>t.best).map(t=>({...t.best,goal:t.goal,domain:t.domain}));
  if(!ledger.pay(jobs.length+selected.length*(g.gates.length+selected.length)))return;
  for(const t of selected){
    const links=dependencies(g,t,need.sites,ledger);
    if(!links||!ledger.pay(s.agents.length*links.length))return;
    t.before=links.filter(p=>!s.agents.includes(p));
    t.preserve=links.filter(p=>s.agents.includes(p));
  }
  const full=selected.length===jobs.length,mobile=selected.some(t=>t.steps);
  const related=selected.some(t=>t.before.length);
  const held=selected.some(t=>t.preserve.length);
  const facts={'no-omitted-demand':full,'separated-after-opening':true,
    'corresponding-distances':!!selected.length,'reachable-source':!!selected.length,
    'conditions-retained':selected.every(t=>t.gates.every(p=>g.barrier[p].condition||g.barrier[p].open)),
    'existing-position':full&&!mobile,'potential-relocation':mobile,'suitable-region':full&&mobile,
    'dependent-crossing':related,'fulfilled-control':held&&!related,
    'unconditional-crossing':full&&!related&&!held};
  const proof=crossing(facts,ctx.cost,o);
  if(!proof)return;
  const justified=proof.supported&&!proof.selected.includes('independent');
  const applied=proof.supported&&(justified||o.anySeparation)&&!o.passive&&!o.unlinked;
  const report={variants:jobs.map(t=>t.count),routes:selected.map(t=>({...t})),proof,justified,applied,
    evaluations:0};
  if(!applied)return {report};
  const precedence=proof.selected.includes('prior')&&!o.ignorePrerequisites;
  const schedule=selected.sort((a,b)=>(precedence&&a.before.length-b.before.length)||earlier(a,b));
  return {report,label,schedule,precedence};
}

// Distances are priorities only. Do not charge a satisfied receiver
// again unless a projected action takes its participant away.
function metric(g,x,need,plan,ledger,o){
  const {label,schedule,precedence,report}=plan;
  for(const t of schedule){
    t.cuts=[];
    if(o.ignoreArrival)continue;
    for(const q of g.gates)if(label[q.i]===t.domain){
      const above=components(g,x.state,ledger.pay,q.i);
      if(!above)return;
      t.cuts.push({q,above});
    }
  }
  const scale=g.w+g.h,people=x.state.agents.length;
  const gap=(a,b)=>distance(g,a,b);
  const closeTo=(actors,p)=>Math.min(scale,...actors.map(a=>gap(a,p)));
  function charge(z,q,actors){
    if(!closed(z,q))return 0;
    const c=q.condition;
    if(!c)return scale;
    if(!ledger.pay(1+c.plates.length*(people+z.mirrors.length+actors.length)))return 0;
    if(q.reversed)return 1;
    const due=c.plates.filter(t=>!z.agents.includes(t)&&!z.mirrors.includes(t));
    return due.length?Math.min(...due.map(p=>closeTo(actors,p))):1;
  }
  function approach(z,t,actors){
    const site=z.mirrors[t.j],rem=gap(site,t.at);
    if(!ledger.pay(actors.length+t.gates.length+1))return 0;
    const lock=t.gates.reduce((n,p)=>n+charge(z,g.barrier[p],actors),0);
    if(!rem)return closeTo(actors,t.from)+lock;
    if(o.onlyAlignment)return rem+lock;
    let d=scale;
    for(let h=1;h<=4;h++){
      if(!ledger.pay(2))return 0;
      const forward=g.step[h][site],rear=g.step[opposite(h)][site];
      if(forward<0||g.wall[forward]||wet(g,z,forward)||rear<0||g.wall[rear]||
        wet(g,z,rear)||gap(forward,t.at)>=rem)continue;
      if(!ledger.pay(actors.length))return 0;
      let price=closeTo(actors,rear);
      if(g.barrier[forward])price+=charge(z,g.barrier[forward],actors);
      if(g.barrier[rear])price+=charge(z,g.barrier[rear],actors);
      // An occupied gate can itself push a resting support.
      if(g.barrier[site])price=Math.min(price,1);
      d=Math.min(d,price);
    }
    // Extra weight for coordinated displacement compared with approach.
    return (o.unitShift?1:8)*rem+Math.min(d,scale/2)+lock;
  }
  const debit=people*(schedule.length+need.sites.length+1)+
    schedule.reduce((n,t)=>n+1+t.before.length*people,0);
  return (z,base)=>{
    if(!ledger.pay(debit))return base;
    report.evaluations++;
    const outstanding=schedule.filter(t=>!z.agents.includes(t.goal));
    if(!outstanding.length)return 0;
    const free=z.agents.filter(a=>!need.sites.includes(a));
    const t=precedence&&outstanding.find(a=>a.before.every(p=>z.agents.includes(p)))||outstanding[0];
    const arrived=free.find(a=>label[a]===t.domain);
    let fee;
    if(arrived!=null){
      fee=gap(arrived,t.goal);
      for(const {q,above}of t.cuts){
        if(above[arrived]!==above[t.goal])fee+=charge(z,q,free.filter(a=>a!==arrived));
      }
    }else fee=2*scale+approach(z,t,free);
    return ledger.stats.cut?base:outstanding.length*scale*4+fee;
  };
}

// The same question can first arise when considering an isolated
// activation. Cache only the paid answer for this exact search request.
export function indirect(o={}){
  const plans=new WeakMap();
  return (g,x,need,ctx,ledger,stage)=>{
    if(o.noJoins||stage==='continuation'||!x.state.mirrors.length||
       !ctx.menu.includes(5)||!need.sites?.length)return;
    if(!plans.has(need))plans.set(need,admissible(g,x,need,ctx,ledger,o));
    const plan=plans.get(need);
    if(!plan)return;
    ledger.stats.admission=plan.report;
    if(!plan.schedule||ledger.stats.cut)return;
    if(stage==='simultaneous')return o.activateFirst||o.priceAdmission?undefined:{indirect:plan.report};
    if(o.discardFulfilled&&plan.report.proof.selected.includes('maintain'))return;
    const evaluate=metric(g,x,need,plan,ledger,o);
    if(!evaluate||!o.priceAdmission)return evaluate;
    return (z,base)=>{
      evaluate(z,base);
      return base;
    };
  };
}
