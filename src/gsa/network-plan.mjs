// A partition competes on the consequences it predicts, including
// interference between otherwise valid assignments.
import { separate } from './separate.mjs';
import { adjacent } from './regular-network.mjs';

export const keyOf=inks=>inks.slice().sort((a,b)=>a-b).join();
export const sourceKey=a=>keyOf(a.map(s=>s.body));
const compare=(a,b)=>a.cost-b.cost;

function allocations(m,known,mix,all,visit){
  const exact=g=>Number(m.sources.some(a=>a.body===g.ink));
  const requests=[...new Set(m.goals.map(x=>x.ink))].map(ink=>({
    ink,peers:m.goals.filter(v=>v.ink===ink).map(x=>x.p),
  })).sort((a,b)=>exact(b)-exact(a));
  let remaining=8000,leaves=200;
  function bind(groups,left){
    if(--remaining<0||leaves<=0)return;
    const n=requests.length-groups.length;
    if(left.length<n||left.length>n*(mix?2:1))return;
    if(!n){
      leaves--;
      return visit(groups);
    }
    const {ink,peers}=requests[groups.length];
    const single=left.filter(a=>a.body===ink);
    const choices=single.map(x=>[x]);
    if(!single.length&&mix){
      for(let i=0;i<left.length;i++)for(let j=0;j<i;j++){
        const a=left[i],b=left[j];
        if(a.body===b.body)continue;
        const measured=known.get(sourceKey([a,b]));
        if(measured&&measured.result!==ink)continue;
        choices.push([a,b]);
      }
    }
    for(const sources of choices){
      const rule=known.get(sourceKey(sources));
      const goals=all?peers:peers.slice(0,1);
      bind(groups.concat({sources,goals,ink,rule:rule?.id}),left.filter(x=>!sources.includes(x)));
    }
  }
  bind([],m.sources);
}

// Discover whether the first joint exposure would distinguish two
// competing explanations before choosing the other branches of the plan.
export function region(m,opened,p){
  const area=new Set([p]);
  for(const q of area)for(const n of adjacent(q))if(opened.has(n)||m.floor.has(n))area.add(n);
  return area;
}

function distinguish(m,plan,rivals){
  let experiment;
  for(const [i,g]of plan.groups.entries()){
    if(g.rule||g.sources.length<2)continue;
    const key=sourceKey(g.sources);
    const different=rivals.filter(x=>!x.groups.some(r=>sourceKey(r.sources)===key&&r.ink===g.ink));
    if(!different.length)continue;
    const open=new Set();
    for(const p of plan.paths[i]){
      const a=region(m,open,p);
      open.add(p);
      if(!g.sources.every(x=>a.has(x.p)))continue;
      const value=different.length/open.size;
      if(!experiment||experiment.value<value)experiment={i,value,price:open.size};
      break;
    }
  }
  return experiment;
}

export function routeNetwork(m,known,options,budget){
  const candidates=[];
  let tried=0,expanded=0;
  const evaluate=groups=>{
    const sites=groups.map(g=>g.sources.map(x=>x.p).concat(g.goals));
    tried++;
    const x=separate(m,sites,budget,400,options.isolate);
    if(!x||!x.paths.flat().length)return;
    expanded+=x.expanded;
    candidates.push({groups,paths:x.paths,cost:x.paths.flat().length});
  };
  if(options.bindings){
    for(const groups of options.bindings)evaluate(groups);
  }else allocations(m,known,options.mix,options.all,evaluate);
  const ranked=candidates.sort(compare);
  if(!ranked.length)return;
  const plan=ranked[0];
  const test=options.probe&&distinguish(m,plan,ranked);
  const order=plan.paths.map((_,i)=>i);
  if(test)order.unshift(...order.splice(test.i,1));
  const steps=order.flatMap(i=>plan.paths[i].map(p=>({p,group:i})));
  const summary={tried,feasible:ranked.length,expanded,examine:test||null,
    assignments:plan.groups.map(g=>({inputs:g.sources.map(x=>x.body),places:g.sources.map(x=>x.p),
      result:g.ink,goals:g.goals,proof:g.rule??null})),paths:plan.paths};
  return {steps,summary};
}
