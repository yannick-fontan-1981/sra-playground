// A blocked requirement may depend on the order of passages. All
// topological distances here are provisional. The host still has to
// simulate the complete project and compare each public receipt.
import {consult} from './access-services.mjs';
import {closed} from '../../factors/processes.mjs';

const inverse=d=>d%2?d+1:d-1;
const gap=(g,a,b)=>Math.abs(a%g.w-b%g.w)+Math.abs((a/g.w|0)-(b/g.w|0));

function distances(g,start){
  const found=[start],values=new Int32Array(g.count).fill(g.count);
  values[start]=0;
  for(const p of found)for(let d=1;d<=4;d++){
    const v=g.step[d][p];
    if(v<0||g.wall[v]||g.water[v]||values[v]<=values[p]+1)continue;
    values[v]=values[p]+1;
    found.push(v);
  }
  return values;
}

// Removing a passage from a relaxed map exposes the outstanding demand
// on either side. Components are labelled from the destinations only.
export function obligations(g,sites,initial,ledger){
  const result=[];
  for(const q of g.gates){
    if(!q.condition||q.submerged||q.layered)continue;
    if(!ledger.pay(5*g.count+sites.length))return;
    const maps=new Int32Array(g.count).fill(-1),counts=[];
    for(const t of sites){
      if(t===q.i||g.wall[t])continue;
      if(maps[t]<0){
        const id=counts.length;
        const list=[t];maps[t]=id;
        for(const u of list)for(let d=1;d<=4;d++){
          const v=g.step[d][u];
          if(v<0||v===q.i||g.wall[v]||maps[v]>=0)continue;
          list.push(v);maps[v]=id;
        }
        counts.push(0);
      }
      counts[maps[t]]++;
    }
    for(const [id,k]of counts.entries()){
      const inside=t=>maps[t]===id;
      if(!ledger.pay(initial.agents.length))return;
      if(initial.agents.filter(inside).length>=k)continue;
      if(!ledger.pay(g.count*5))return;
      const route=distances(g,q.i);
      result.push({q,k,inside,route});
    }
  }
  if(!ledger.pay(result.length*result.length))return;
  for(const t of result)t.chains=result.flatMap((a,i)=>
    t!==a&&a.q.condition===t.q.condition&&a.inside(t.q.i)?[i]:[]);
  return result;
}

// Work backwards from the desired resting cell. At equal distances
// down two incident rays, a movable medium can substitute for a path.
export function preimages(g,root,target,ledger){
  let available=0;
  const winners=[];
  for(const [j,slot]of g.reflectors.entries()){
    if(slot.directions?.length!==2||slot.directions[0]===slot.directions[1])continue;
    for(const [k,d]of slot.directions.entries()){
      const back=inverse(d),forward=slot.directions[1-k];
      let v=target;
      for(let n=1;n<=Math.max(g.w,g.h);n++){
        if(!ledger.pay(n+3+root.crates.length))return;
        v=g.step[back][v];
        if(v<0||g.wall[v])break;
        if(g.water[v]||g.barrier[v])continue;
        let p=v;
        for(let i=0;i<n;i++){
          p=g.step[forward][p];
          if(p<0||g.wall[p]){p=-1;break}
        }
        if(p<0||g.water[p])continue;
        const price=gap(g,root.mirrors[j],v)+Math.min(...root.crates.map(i=>gap(g,i,p)));
        // Only two positions remain live. All enumerated opportunities
        // and comparisons are charged, even those immediately dominated.
        if(!ledger.pay(2))return;
        available++;
        const b={j,v,p,price};
        if(!winners.length||b.price<winners[0].price)winners.unshift(b);
        else if(winners.length<2||b.price<winners[1].price)winners[1]=b;
        if(winners.length>2)winners.length=2;
      }
    }
  }
  return {available,winners};
}

function connected(g,t,receivers,ledger){
  const seen=new Set([t]),members=new Set(receivers);
  for(const p of seen){
    if(!ledger.pay(5))return;
    if(members.has(p))return true;
    for(let d=1;d<=4;d++){
      const v=g.step[d][p];
      if(v>=0&&!g.wall[v]&&!g.water[v])seen.add(v);
    }
  }
  return false;
}

function approach(g,laws,s,i,target,mirror,opts){
  if(i===target)return 0;
  const distance=gap(g,i,target);
  let access=g.w+g.h;
  for(const [j,p]of s.agents.entries()){
    const law=laws[j];
    if(!law.translation||law.area&&mirror)continue;
    if(law.area){
      const dx=Math.abs(i%g.w-p%g.w),dy=Math.abs((i/g.w|0)-(p/g.w|0));
      const a=Math.max(0,(law.diamond?dx+dy:Math.max(dx,dy))-law.area);
      if(a<access)access=a;
    }else for(let d=1;d<=4;d++){
      const v=g.step[d][i],j0=g.step[inverse(d)][i];
      if(v<0||j0<0||g.wall[v]||g.wall[j0]||g.water[j0]||gap(g,v,target)>=distance)continue;
      access=Math.min(access,gap(g,p,j0));
    }
  }
  return (opts.unitPlacement?1:g.axis.length-1)*distance+(opts.freeHandling?0:access);
}

export function potential(g,x,need,ctx,ledger,opts={}){
  const {sites}=need;
  if(!Array.isArray(sites)||!sites.length||need.holders||need.task?.law?.sample!=null||
    need.task?.law?.activate||x.laws.some(t=>t.length!==1)||!g.gates.length||
    x.state.agents.length!==sites.length)return;
  if(!ledger.pay(g.conditions.length+2*g.gates.length))return;
  if(!g.conditions.some(c=>(opts.broadScope||c.plates.length===1)&&
    c.linked.some(t=>t.reversed)&&c.linked.some(t=>!t.reversed)))return;
  const slots=obligations(g,sites,x.state,ledger);
  if(!slots?.length)return;
  const suppliers=new Map(),laws=x.laws.map(q=>q[0]),far=g.w+g.h;
  const report=ledger.stats.windows={requirements:[],opportunities:[],count:0};
  for(const t of slots){
    const c=t.q.condition;
    report.requirements.push({threshold:t.q.i,need:t.k,requires:!t.q.reversed,
      predecessors:t.chains.map(i=>slots[i].q.i)});
    if(suppliers.has(c))continue;
    if(c.plates.length!==1)return;
    const target=c.plates[0];
    const direct=connected(g,target,x.state.agents,ledger);
    if(direct==null||!ledger.pay(6+x.state.agents.length+sites.length+2*g.reflectors.length))return;
    const facts={
      'final-coverage':true,'distinct-receptors':new Set(sites).size===sites.length,
      'cut-deficit':true,'allowed-to-release':!need.hold,
      'walk-connected':direct,'participant-present':x.state.agents.length>0,
      'transmission-available':ctx.menu.includes(5),'paired-directions':g.reflectors.some(
        t=>t.directions?.length===2&&t.directions[0]!==t.directions[1]),
      'equal-distance-model':!opts.noPreimage,'source-location':x.state.crates.length>0,
      'mobile-support':x.state.mirrors.length===g.reflectors.length&&x.state.mirrors.length>0,
      'appropriate-handler':laws.some(l=>l.translation&&!l.area)
    };
    const {cost}=ctx;
    const account={get available(){return cost.available},budget:cost.budget,
      assess:(n,e)=>ledger.pay(e)&&(!n||cost.assess(n,0))};
    const discovery=consult(facts,account,opts);
    const offer={target,discovery};
    report.opportunities.push(offer);
    if(!discovery?.supported||ledger.stats.cut)return;
    // Only now is the inverse domain generated. A disconnected walk
    // and an empty inverse offer no basis for a positional preference.
    const transform=discovery.selected.includes('indirect');
    const candidates=transform?preimages(g,x.state,target,ledger):{available:0,winners:[]};
    if(!candidates)return;
    const active=candidates.winners.slice(0,opts.singleImage?1:2);
    Object.assign(offer,{available:candidates.available,active});
    if(transform&&!active.length)return;
    suppliers.set(c,active);
  }

  function price(s,c){
    const dest=c.plates[0],terms=suppliers.get(c);
    if(s.crates.includes(dest)||s.agents.includes(dest))return 1;
    if(!terms.length)return 1+Math.min(...[...s.crates,...s.agents].map(p=>gap(g,p,dest)));
    if(!ledger.pay(terms.length*(1+s.crates.length)*(1+4*s.agents.length)))return far;
    let amount=Infinity;
    for(const b of terms){
      const u=approach(g,laws,s,s.mirrors[b.j],b.v,true,opts);
      const z=Math.min(...s.crates.map(i=>approach(g,laws,s,i,b.p,false,opts)));
      if(u+z<amount)amount=u+z;
    }
    return 1+(Number.isFinite(amount)?amount:far);
  }
  if(opts.denyWindow)return;
  return (z,base)=>{
    if(!ledger.pay(slots.length*(3+z.agents.length*2)))return base;
    report.count++;
    let total=0,best=Infinity,sum=0;
    const open=slots.map(u=>u.k-z.agents.filter(u.inside).length);
    const active=new Map();
    for(const [i,t]of slots.entries()){
      if(open[i]<=0)continue;
      const {q,route}=t;
      total+=open[i];
      const on=z.agents.includes(q.i);
      if(on&&!opts.noThreshold)total-=.5;
      if(!opts.noPrecedence&&t.chains.some(j=>open[j]>0&&!z.agents.includes(slots[j].q.i)))continue;
      const d=Math.min(...z.agents.filter(p=>!t.inside(p)).map(p=>route[p]));
      const c=q.condition;
      let response=0;
      if(closed(z,q)&&!opts.noPrice){
        if(!active.has(c))active.set(c,price(z,c));
        response=active.get(c);
      }
      const value=(on?0:d)+response;
      best=Math.min(best,value);
      sum+=value;
    }
    if(!total||!Number.isFinite(best))return base;
    const provisional=(opts.noBalance?0:far*total)+best+(opts.sumAims?sum:0);
    return opts.noTie?provisional:provisional+base/10;
  };
}
