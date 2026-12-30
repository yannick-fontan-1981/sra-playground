// Contingent continuation without assuming that an experiment
// restores the world. Each branch has a public observation and a
// remaining budget. The hypothesized hidden state never selects a
// branch. A plan is a prediction, not an observed victory.
import {encoded} from './collections.mjs';
import {verify} from './inquiry-methods.mjs';

const valid=x=>Number.isSafeInteger(x)&&x>0;
const identity=x=>x;
// Object property order is not an observation. Array order still is.
function canonical(value){
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==='object')return Object.fromEntries(
    Object.keys(value).sort().map(k=>[k,canonical(value[k])]));
  return value;
}
const tokenOf=value=>encoded(canonical(value));
export const limits=Object.freeze({worlds:8,depth:12,offers:16,nodes:4096,predictions:32768,cacheEntries:4096});
function bounded(overrides){
  const result={...limits,...overrides};
  for(const [k,v] of Object.entries(result)){
    if(!valid(v)||!(k in limits)||v>limits[k])throw RangeError('Invalid search limit');
  }
  return result;
}
function better(a,b){
  return !b||a.worst<b.worst||a.worst===b.worst&&
    (a.sum<b.sum||a.sum===b.sum&&a.probes<b.probes);
}
function classify(items){
  if(items.some(t=>t.unknown))return 'unknown';
  if(items.some(t=>t.stop))return 'blocked';
  if(items.every(t=>t.goal))return 'terminal';
  return 'continue';
}
function receipt(c){
  return {command:c.command,worst:c.worst,sum:c.sum,probes:c.probes,branches:c.branches.size};
}
export function advancePolicy(node,reading){
  if(!node||verify({predicted:reading,observed:reading})!==true)return;
  return node.branches.get(tokenOf(reading))??node.branches.get('*');
}
export function futures({cases,offer,project,remaining,initial=null,identify=identity,
    read=true,settings={},prefer,expense=identity}){
  const max=bounded(settings);
  if(!Array.isArray(cases)||!cases.length||cases.length>max.worlds||!valid(remaining))
    throw RangeError('Invalid belief or budget');
  const counts={expanded:0,predictions:0,offers:0,unknown:0,blocked:0,over:0,shared:0,
    cut:false,maxDepth:0,indistinguishable:0,divergent:0,cyclic:0,peak:0};
  const memo=new Map(),cache=new Map(),ancestors=new Set(),first=[];
  const cut=why=>{counts.cut=true;counts.reason??=why};
  function generate(nodes,view,key){
    if(cache.has(key)){counts.shared++;return cache.get(key)}
    if(cache.size>=max.cacheEntries){cut('memory');return}
    const choice=[],commands=new Set();
    // Only information common to the current belief and the set of
    // hypotheses itself is available to the generator. No true index.
    const options=offer(view,nodes.map(t=>t.state));
    let visited=0;
    for(const action of options){
      if(++visited>max.offers){cut('width');return}
      const k=encoded(action);
      if(commands.has(k))continue;
      commands.add(k);counts.offers++;
      const entries=[];
      for(const node of nodes){
        if(counts.predictions>=max.predictions){cut('predictions');return}
        counts.predictions++;
        const r=project(node.state,action);
        if(!r){entries.push({unknown:true});continue}
        if(r.stop){entries.push({stop:true});continue}
        const charge=expense(r.cost??1,action,r);
        if(!valid(charge))throw RangeError('All interventions have a positive price');
        if(r.goal===true){entries.push({goal:true,charge});continue}
        if(r.goal!==false||r.next==null||
          verify({predicted:r.signal,observed:r.signal})!==true){
          entries.push({unknown:true});continue;
        }
        entries.push({node:{state:r.next,id:node.id},charge,signal:r.signal});
      }
      const status=classify(entries);
      if(status==='unknown'||status==='blocked'){counts[status]++;continue}
      const groups=new Map();
      let cost=0,peak=0;
      for(const item of entries){
        cost+=item.charge;
        peak=Math.max(peak,item.charge);
        if(item.goal)continue;
        const token=read?tokenOf(item.signal):'*';
        if(!groups.has(token))groups.set(token,{view:read?canonical(item.signal):null,nodes:[],charge:0});
        const g=groups.get(token);
        g.charge=Math.max(g.charge,item.charge);
        g.nodes.push(item.node);
      }
      if(nodes.length>1&&groups.size===1)counts.indistinguishable++;
      if(groups.size>1)counts.divergent++;
      choice.push({command:action,groups,cost,peak,probe:Number(groups.size>1)});
    }
    if(prefer)choice.sort((a,b)=>prefer(a.command)-prefer(b.command));
    cache.set(key,choice);
    return choice;
  }
  function solve(nodes,view,left,depth){
    if(left<1)return;
    if(depth>=max.depth){cut('depth');return}
    const key=tokenOf([view,nodes.map(({id,state})=>[id,identify(state)])]);
    if(ancestors.has(key)){counts.cyclic++;return}
    const subproblem=encoded([key,left,depth]);
    if(memo.has(subproblem)){counts.shared++;return memo.get(subproblem)}
    if(counts.expanded>=max.nodes){cut('nodes');return}
    if(memo.size>=max.cacheEntries){cut('memory');return}
    counts.expanded++;counts.maxDepth=Math.max(counts.maxDepth,depth+1);
    const choices=generate(nodes,view,key);
    if(counts.cut)return;
    const cycles=counts.cyclic;
    ancestors.add(key);
    let best;
    for(const {command,groups,cost,peak,probe} of choices){
      if(peak>left){counts.over++;continue}
      const proposal={command,worst:peak,sum:cost,probes:probe,branches:new Map()};
      let accepted=true;
      for(const [signal,g] of groups){
        const branch=solve(g.nodes,g.view,left-g.charge,depth+1);
        if(!branch){accepted=false;break}
        proposal.worst=Math.max(proposal.worst,g.charge+branch.worst);
        proposal.sum+=branch.sum;
        proposal.probes+=branch.probes;
        proposal.branches.set(signal,branch);
      }
      if(counts.cut)break;
      if(depth===0)first.push({...receipt(proposal),complete:accepted});
      if(accepted&&better(proposal,best))best=proposal;
    }
    ancestors.delete(key);
    if(counts.cut)return;
    if(memo.size>=max.cacheEntries){cut('memory');return}
    // A cut through a currently active ancestor is path dependent.
    if(cycles===counts.cyclic)memo.set(subproblem,best);
    counts.peak=Math.max(counts.peak,memo.size);
    return best;
  }
  const tree=solve(cases.map((state,id)=>({id,state})),initial,remaining,0);
  return {tree,counts,first,verdict:tree?'projected':counts.cut?'budget':'open'};
}
