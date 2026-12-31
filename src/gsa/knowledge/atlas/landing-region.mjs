// Change the requested effect, not the rules of the forward simulator.
// A local move can finish an approach from a whole region. A nonlocal
// operation may therefore be useful even without a direct image of a
// destination. All departures, effects and supports remain hypotheses.
import {reach} from '../../factors/travel-space.mjs';

// A geometric inverse of the existing equal-distance operator. Its
// pivot need not be walkable by a participant. Inspect the complete
// interval on both sides, retaining conditions, even if currently open.
// A simultaneous use of two rays is still checked by the simulator.
export function inverseExits(g,s,accept,budget,{pointsOnly=false}={}){
  const rows=[];
  if(s.mirrors.length>8)return;
  for(const [j,pivot]of s.mirrors.entries()){
    const axes=g.reflectors[j]?.directions;
    if(axes?.length!==2)continue;
    for(const [index,dir]of axes.entries()){
      let a=pivot,b=pivot;
      const gates=[];
      for(let n=1;n<=Math.max(g.w,g.h);n++){
        if(budget.tests<2)return;
        budget.tests-=2;
        a=g.step[dir][a];b=g.step[axes[1-index]][b];
        if(a<0||b<0||g.wall[a]||g.wall[b])break;
        if(g.barrier[a])gates.push(g.barrier[a]);
        if(g.barrier[b])gates.push(g.barrier[b]);
        if(accept.has(a)||!accept.has(b)||pointsOnly&&!g.sites.includes(b))continue;
        if(g.water[a]&&!s.bridges.includes(a))continue;
        if(rows.length>=32)return;
        rows.push({j,pivot,source:a,entry:b,gates:gates.slice()});
      }
    }
  }
  return rows;
}

// A witness of a potential continuation. Relieve the gates only while
// locating it. Actual movement always checks the current state.
export function landingSet(g,s,sites,q,budget,limit){
  if(!sites.length||g.count>1024||sites.length>8||
      budget.tests<g.count*4||q.cost.branches+7>limit)return;
  const reach=q.lookup('reversible:set',['links:edges','origin:n'],true);
  if(!reach)return;
  const dry=i=>i>=0&&!g.wall[i]&&(!g.water[i]||s.bridges.includes(i));
  if(!sites.every(dry))return;
  const links=[];
  budget.tests-=4*g.count;
  for(let i=0;i<g.count;i++)if(dry(i))
    for(let d=1;d<=4;d++){
      const j=g.step[d][i];
      if(dry(j))links.push([i,j]);
    }
  const answer=q.ask(reach.output,{[reach.inputs[0]]:links,[reach.inputs[1]]:sites[0]},'terminal-equivalence');
  if(answer.status!=='found')return;
  const region=new Set(answer.value);
  if(sites.every(x=>region.has(x)))return region;
}

// A support which has to be occupied throughout a simultaneous move
// cannot be provided by one of the departing subjects elsewhere.
// Keep only obligations shared by every usable proposal. A union of
// rival preconditions would conflate alternative ways of arriving.
export function additionalHolders(rows){
  if(!rows.length)return [];
  const starts=new Set(rows.map(t=>t.source));
  const demands=rows.map(row=>new Set(row.gates.flatMap(gate=>{
    const c=gate.condition;
    return !gate.reversed&&c?.op==='all'&&!c.pair&&!c.participants?c.plates:[];
  })));
  return [...demands[0]].filter(x=>!starts.has(x)&&demands.every(a=>a.has(x)));
}

export function passageCost(g,region,starts,holds){
  const dist=reach(g),far=g.w+g.h;
  function closest(group,p){
    let min=far;
    for(const j of group)min=Math.min(min,dist(p,j));
    return min;
  }
  return s=>{
    const left=s.agents.filter(i=>!region.has(i));
    if(!left.length)return 2*g.sites.reduce((n,p)=>n+closest(s.agents,p),0);
    const approach=left.reduce((n,i)=>n+closest(starts,i),0);
    const missing=holds.filter(i=>!s.crates.includes(i)&&!s.mirrors.includes(i)&&!s.threats.includes(i));
    const load=missing.reduce((n,i)=>n+closest(s.crates,i),0);
    const contact=missing.length?Math.min(far,...s.crates.map(y=>closest(s.agents,y))):0;
    // A ranking, not a certified lower bound. Do not prune on this.
    return 2*(far*(left.length+missing.length)+approach+load+contact);
  };
}

export function passage(m,goal,menu,q,budget,limit,options={}){
  const {g,state:s}=m;
  if(goal.role!=='agents'||!goal.missing.length||!s.mirrors.length||!menu.includes(5)||
     g.sites.length!==s.agents.length||s.agents.length<2)return;
  const region=landingSet(g,s,goal.sites,q,budget,limit);
  if(!region||s.agents.some(i=>region.has(i)))return;
  const offers=inverseExits(g,s,region,budget,options);
  if(!offers?.length)return;
  const starts=[...new Set(offers.map(t=>t.source))];
  const entries=[...new Set(offers.map(t=>t.entry))];
  // Seek a joint crossing only when distinct starts and distinct
  // arrivals can exist. This is not a restriction on other methods.
  const matching=q.lookup('minimumShortage:n',['domains:sets'],true);
  if(!matching||starts.length<s.agents.length||entries.length<s.agents.length||starts.length>8||
      entries.length>8||budget.tests<offers.length*starts.length)return;
  budget.tests-=offers.length*starts.length;
  const supply=starts.map(a=>offers.flatMap(t=>t.source===a?[entries.indexOf(t.entry)]:[]));
  const cover=q.ask(matching.output,{[matching.inputs[0]]:supply},'distinct-arrivals');
  if(cover.status!=='found'||!Number.isSafeInteger(cover.value)||
    starts.length-cover.value<s.agents.length)return;
  const holds=options.noHolders?[]:additionalHolders(offers);
  const proof={kind:'enter-then-approach',destinations:goal.sites.slice(),region:[...region],
    starts,entries,supply,capacity:starts.length-cover.value,holds,
    offers:offers.map(({pivot,source,entry,gates})=>({pivot,source,entry,barriers:gates.map(t=>t.i)}))};
  return {proof,order:()=>passageCost(g,region,starts,holds)};
}
