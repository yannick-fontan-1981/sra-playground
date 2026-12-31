// The order of presentation can be arbitrary. Two readings need an
// investigation only if they entail incompatible physical predictions.
import {taxicab} from '../../factors/scene.mjs';
import {gauges} from './correspondence-facts.mjs';
export {opposite,witness} from './correspondence-facts.mjs';

const content=(e,t)=>{
  const out=Array(t.bindings.length);
  for(const [i,j]of t.bindings.entries())out[j]=e.members[i].kind;
  return JSON.stringify(out);
};

export function reconcile(scene,e,d,forward,reverse,backward,cost){
  const a=forward.map(v=>({...v,sign:1})),b=reverse.map(v=>({...v,sign:-1}));
  if(!cost.assess(1,(a.length+b.length)*e.members.length+scene.all.length*(e.sample.length+e.holes.length+e.members.length)))return;
  const reverseAt=new Map(b.map(v=>[content(e,v),v]));
  const shared=a.filter(v=>reverseAt.has(content(e,v)));
  const status=shared.length?'invariant':!a.length||!b.length?'deduced':'pending';
  const reading={status,forward:a.length,reverse:b.length,shared:shared.length,
    ...status==='deduced'&&{sign:a.length?1:-1}};
  const solutions=shared.length?shared:[...a,...b];
  const indicators=status==='pending'?gauges(scene,e,d):[];
  return {solutions,reading,indicators,backward};
}

export function sharedChoice(m,holding,cost){
  const a=m.solutions.filter(t=>t.sign>0),b=m.solutions.filter(t=>t.sign<0);
  if(!cost.assess(a.length*b.length,m.e.members.length*a.length*b.length))return {lack:'pair-limit'};
  const votes=new Map(),e=m.e,n=e.members.length;
  for(const x of a)for(const y of b){
    const common=[];
    for(let i=0;i<n;i++){
      if(m.placed.has(i))continue;
      if(x.bindings[i]===y.bindings[i])common.push(i);
    }
    for(const i of common){
      const j=x.bindings[i];
      if(holding&&(holding.side==='source'?holding.i!==i:holding.j!==j))continue;
      const id=n*i+j;
      const g=votes.get(id)??{i,j,count:0,t:x,other:y,joint:0,distance:taxicab(e.members[i].p,e.holes[j].p)};
      g.count++;
      if(g.joint<common.length){g.t=x;g.other=y;g.joint=common.length}
      votes.set(id,g);
    }
  }
  return {goal:[...votes.values()].sort((x,y)=>y.joint-x.joint||y.count-x.count||x.distance-y.distance)[0]};
}

export function orient(model,holding,cost,policy){
  if(model.reading?.status!=='pending')return {};
  const voting=model.indicators.filter(t=>t.changes>=(policy.immediateCue?1:2));
  const signs=new Set(voting.map(t=>-t.d[model.axis]));
  const hint=signs.size===1?[...signs][0]:undefined;
  // If either reading remains viable with the same carrier, spend
  // nothing on the convention until the first consequential fork.
  if(!policy.immediateCue||hint==null){
    const result=sharedChoice(model,holding,cost);
    if(result.lack||result.goal)return result;
  }
  const sign=policy.fixedOrder??(policy.refuseCue?undefined:policy.invertedCue?-hint:hint);
  if(!sign)return {lack:'order-unresolved'};
  const readings=model.solutions.filter(t=>t.sign===sign);
  if(!readings.length)return {lack:'reading-contradicted'};
  model.reading={...model.reading,status:'assumed',sign,reason:policy.fixedOrder?'coordinate':'parallel-convention',
    live:model.solutions.length,frontiers:voting.map(t=>({first:t.first,d:t.d,gone:t.gone,changes:t.changes}))};
  model.solutions=readings;
  return {};
}

export function challenge(m){
  const {e,axis}=m;
  const first=e.sample[0];
  const line=e.sample.filter(t=>t.p[1-axis]===first.p[1-axis]);
  if(line.length<2)return;
  return {kind:'test-start',alternatives:[
    {sign:1,position:first.p,region:first.bbox},
    {sign:-1,position:line.at(-1).p,region:line.at(-1).bbox}],
    rival:'no-distinctive-response'};
}
export function inspectStart(m,receipt,before,after,cost){
  if(!cost.assess(1,before.length*before[0].length))return {lack:'indicator-budget'};
  const changes=[];
  for(let y=0;y<before.length;y++)for(let x=0;x<before[y].length;x++)
    if(before[y][x]!==after[y][x])changes.push([x,y]);
  const signs=receipt.alternatives.filter(({region:[x,y,u,v]})=>
    changes.some(([a,b])=>a>=x&&a<=u&&b>=y&&b<=v)).map(t=>t.sign);
  m.challenged=true;
  const external=changes.some(([x,y])=>[...m.e.members,...m.e.holes].some(
    ({bbox:[a,b,u,v]})=>x>=a&&x<=u&&y>=b&&y<=v));
  return {measured:true,changed:changes.length,signs,examples:changes.slice(0,6),
    ...external&&{lack:'premature-rearrangement'}};
}
