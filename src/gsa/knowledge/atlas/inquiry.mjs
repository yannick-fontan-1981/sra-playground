// A finite diagnostic problem. Rows are simulated hypotheses, never future
// observations. A leaf is a conditional conclusion, not a proposed command.
import {applyForm, normalize} from './contracts.mjs';
import {bounds} from './scenarios.mjs';

export function inquire(atlas,panels,decisions,options={}) {
  const {limit,withdrawn}=bounds(atlas,options,['horizon']);
  const {horizon=2}=options;
  const views=normalize('rows',panels),labels=normalize('seq',decisions);
  if (!Number.isInteger(horizon)||horizon<0||horizon>10||
      !views.length||views.length>32||views[0].length>14||
      views.length!==labels.length||views.some(r=>r.length!==views[0].length))
    throw Error('Invalid diagnostic task');
  const all=labels.map((_,i)=>i),tools=views[0].map((_,i)=>i);
  const proof=[],required=labels.map(()=>new Set()),witnesses=[];
  const cost={branches:0,kernels:0,splits:0,tests:0,pairs:0,shared:0,actions:0};
  const memo=new Map();
  const finished=(status,more={})=>({status,simulation:true,cost,proof,witnesses,...more});
  let error;
  const fail=(status,reason)=>{error={status,reason}};
  function charge() {
    if (cost.branches>=limit) return fail('budget','branches');
    cost.branches++;
    return true;
  }
  function ask(term,args) {
    const candidates=atlas.find('effect',term).filter(f=>!withdrawn.has(f.id));
    if (candidates.length!==1) return fail(candidates.length?'ambiguous':'missing',term);
    const f=candidates[0];
    if (f.guards.length) return fail('missing',f.guards[0]);
    if (!charge()) return;
    cost.kernels++;
    const r=applyForm(f,args);
    proof.push({id:f.id,args,...r});
    if (r.status!=='found') return fail(r.status,term);
    return r.value;
  }

  // Every pair with divergent conclusions must eventually be separated.
  // If only one question separates a pair, it is necessary along both paths.
  const pairs=[],locations=new Map();
  for (let i=0;i<all.length;i++) for (let j=i+1;j<all.length;j++)
    if (labels[i]!==labels[j]) locations.set(i+','+j,pairs.push([i,j])-1);
  if (!pairs.length) return finished('found',{tree:{value:labels[0]}});
  if (!horizon||!tools.length) return finished('incompatible',{reason:'no-reading'});
  const ways=pairs.map(()=>[]);
  for (const q of tools) {
    const edges=ask('inquiry.pairs',[views.map(row=>row[q]),labels]);
    if (error) return finished(error.status,{reason:error.reason});
    cost.pairs+=all.length*(all.length-1)/2;
    for (const edge of edges) ways[locations.get(edge.join())].push(q);
  }
  const impossible=ways.findIndex(xs=>xs.length===0);
  if (impossible!==-1) return finished('incompatible',{reason:'indistinguishable',pair:pairs[impossible]});
  const obligations=ask('mobilization.attention.bottleneck',[ways,tools]);
  if (error) return finished(error.status,{reason:error.reason});
  for (const i of obligations) {
    const [a,b]=pairs[i],q=ways[i][0];
    required[a].add(q);
    required[b].add(q);
    witnesses.push({pair:[a,b],only:q});
  }

  function solve(rows,available,left) {
    if (rows.every(i=>labels[i]===labels[rows[0]])) return {value:labels[rows[0]]};
    if (!left) return null;
    const key=JSON.stringify([rows,available,left]);
    if (memo.has(key)) {cost.shared++;return memo.get(key)}
    const tight=[];
    for (const i of rows) {
      const remaining=available.filter(q=>required[i].has(q));
      if (remaining.length>left) return null;
      if (remaining.length===left) tight.push(remaining);
    }
    // A path with as many indispensable questions as slots cannot afford
    // a different first read. This restriction must hold for every such path.
    let choices=available;
    if (tight.length) {
      choices=ask('reasoning.deduction.intersection',[[],tight]);
      if (error) return null;
    }
    for (const q of choices) {
      if (!charge()) return null;
      cost.splits++;
      const buckets=new Map();
      for (const i of rows) {
        cost.tests++;
        const x=views[i][q];
        if (!buckets.has(x)) buckets.set(x,[]);
        buckets.get(x).push(i);
      }
      if (buckets.size<2) continue;
      const outcomes=[],others=available.filter(k=>k!==q);
      let ok=true;
      for (const [value,group] of buckets) {
        const then=solve(group,others,left-1);
        if (error) return null;
        if (!then) {ok=false;break}
        outcomes.push({value,then});
      }
      if (ok) {
        const tree={read:q,outcomes};
        memo.set(key,tree);
        return tree;
      }
    }
    memo.set(key,null);
    return null;
  }
  const tree=solve(all,tools,horizon);
  if (error) return finished(error.status,{reason:error.reason});
  return tree?finished('found',{tree}):finished('incompatible',{reason:'horizon'});
}

// Use only the prefix the caller has actually supplied. An unexpected return
// requires a new hypothesis, never an arbitrary default branch.
export function follow(tree,readings) {
  const past=normalize('seq',readings);
  let node=tree;
  for (const v of past) {
    if (!node.outcomes) return {status:'incompatible',reason:'extra-reading'};
    node=node.outcomes.find(x=>x.value===v)?.then;
    if (!node) return {status:'incompatible',reason:'unexpected-reading'};
  }
  return 'value' in node?{status:'found',value:node.value}:{status:'missing',read:node.read};
}
