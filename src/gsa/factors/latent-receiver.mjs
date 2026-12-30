// A rule can have more consequences than its visible outputs suggest.
// When a condition changes, an occupied place may hide an additional
// receiver. Simulate rival extensions on copies of the graph. Nothing
// is installed on the real map until ordinary observation reveals it.
import {closed,identify} from './processes.mjs';
import {projection} from './role-dynamics.mjs';
const occupied=s=>s.agents.concat(s.crates,s.threats,s.mirrors);
const active=(s,c)=>closed(s,{condition:c,reversed:true});
export const receiverBudget=Object.freeze({trials:96,depth:2});

function extend(g,link){
  const {place,source,dir,reversed}=link;
  const conditions=g.conditions.slice();
  const c={...conditions[source]};
  conditions[source]=c;
  const gates=g.gates.slice(),barrier=g.barrier.slice();
  c.linked=c.linked.map(item=>{
    const other={...item,condition:c};
    const i=gates.indexOf(item);
    if(i>=0)gates[i]=other;
    barrier[other.i]=other;
    return other;
  });
  const target={i:place,key:c.hue,open:true,condition:c,dir,reversed};
  c.linked.push(target);
  gates.push(target);barrier[place]=target;
  return {...g,gates,barrier,conditions};
}
export function* extensions(g,prior,next,claimed=[],{unlinkedOnly=false}={}){
  const current=new Set(occupied(next));
  const hidden=occupied(prior).filter(i=>current.has(i)&&!g.barrier[i]);
  if(!hidden.length)return;
  for(const [source,c]of g.conditions.entries()){
    if(!c.plates.length||unlinkedOnly&&c.linked.length||claimed.some(k=>k.source===source))continue;
    const was=active(prior,c);
    if(was===active(next,c))continue;
    for(const place of hidden){
      for(let dir=1;dir<=4;dir++){
        const destination=g.step[dir][place];
        if(destination<0||g.wall[destination])continue;
        yield {source,place,dir,reversed:!was,known:c.linked.length};
      }
    }
  }
}

export function anticipateReceivers(model,forecast,options={}){
  const {depth,trials}=Object.assign({},receiverBudget,options);
  for(const [k,v]of Object.entries({depth,trials})){
    if(!Number.isSafeInteger(v)||v<0||v>receiverBudget[k])throw Error('Invalid receiver budget');
  }
  const {state,g}=model;
  if(forecast.version!==model.version||forecast.source!==identify(state))throw Error('Stale input to extension');
  const cases=[],queue=[],unique=new Set();
  let attempted=0,limited=false;
  // Keep the originating law in each branch. Two laws can agree up
  // to the occupancy change and cease to agree after the extension.
  for(const index of forecast.indices){
    const predicted=forecast.projections[index];
    if(predicted.risk)continue;
    unique.add(identify(predicted.state));
    queue.push({index,world:g,links:[],state:predicted.state});
  }
  const nominal=unique.size;
  search:for(const row of queue){
    if(row.links.length>=depth)continue;
    for(const link of extensions(row.world,state,row.state,row.links,options)){
      if(attempted>=trials){limited=true;break search}
      attempted++;
      const world=extend(row.world,link);
      const t=projection(world,state,forecast.op,forecast.list[row.index]);
      if(t.risk||identify(t.state)===identify(row.state)||identify(t.state)===identify(state))continue;
      const links=row.links.concat(link);
      const v={index:row.index,links,state:t.state};
      if(links.length<depth)queue.push({...v,world});
      cases.push(v);unique.add(identify(t.state));
    }
  }
  return {cases,attempted,limited,nominal,distinct:unique.size};
}

export function classifyReceiver(prediction,observed){
  if(!observed?.state)return;
  const key=identify(observed.state);
  const match=prediction.cases.filter(t=>identify(t.state)===key);
  return {matching:match.length,shortest:match.length?Math.min(...match.map(t=>t.links.length)):undefined,
    bindings:match.map(t=>t.links)};
}
