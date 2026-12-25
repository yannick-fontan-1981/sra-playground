// A common interface for competing explanations. Only simulated
// consequences are visible when a plan is chosen. An observation can
// eliminate a forecast even after the physical state has been restored.
function run(model,path){
  let state=model.state;
  const readings=[];
  for(const op of path){
    const next=model.advance(state,op);
    if(next==null)return {valid:false,readings};
    state=next;
    const seen=model.visible(state);
    readings.push(seen);
    if(model.complete(state))return {valid:true,success:true,readings};
  }
  return {valid:true,success:false,readings};
}
function distribution(tokens){
  const n=tokens.length;
  if(!n)return 0;
  let repeated=0;
  const counts=new Map();
  for(const token of tokens)counts.set(token,(counts.get(token)??0)+1);
  for(const count of counts.values())repeated+=count*count;
  return 1-repeated/(n*n);
}
// Competing explanations provide candidate routes. Evaluate each route
// under the other explanations, including the first separating moment.
export function deliberate(models,paths,{remaining=Infinity,paid=()=>false}={}){
  const options=[],indices=new Set();
  for(const path of paths){
    if(!path?.length||path.length>remaining||paid(path))continue;
    const key=JSON.stringify(path);
    if(indices.has(key))continue;
    indices.add(key);
    const reports=models.map(m=>run(m,path));
    const success=reports.filter(r=>r.success).length;
    const valid=reports.filter(r=>r.valid).length;
    const info=distribution(reports.map(r=>JSON.stringify(r.readings)));
    const immediate=distribution(reports.map(r=>JSON.stringify(r.readings[0])));
    const score=(success+.25*valid)/models.length+.2*info+.1*immediate-.05*Math.log2(1+path.length);
    if(success)options.push({path,key,score,success,valid,info,immediate,reports});
  }
  options.sort((a,b)=>b.score-a.score||a.path.length-b.path.length);
  return options;
}
export function adjudicate(options,actual){
  const value=JSON.stringify(actual);
  const kept=[],lost=[];
  for(const [i,s] of options.entries()){
    const seen=s.readings[0];
    if(JSON.stringify(seen)===value)kept.push(i);
    else lost.push(i);
  }
  return {kept,lost};
}
// A restoration is an action and changes neither the evidence already
// obtained nor the exclusions it justified. A reset can be less costly
// than undoing a series of irreversible or individually costly moves.
export function recover(entries,{undo,reset,left,informative,viable}){
  if(!informative||!entries.length||left<2)return;
  const candidates=[];
  if(undo)for(let cost=1;cost<=entries.length&&cost<left;cost++){
    const here=entries.at(-cost),plan=viable(here,left-cost);
    if(plan)candidates.push({action:'undo',cost,plan,entry:here});
  }
  if(reset){
    const plan=viable(entries[0],left-1);
    if(plan)candidates.push({action:'reset',cost:1,plan,entry:entries[0]});
  }
  return candidates.sort((a,b)=>a.cost+a.plan.path.length-b.cost-b.plan.path.length||b.plan.score-a.plan.score)[0];
}
