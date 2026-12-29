// Execute with an explicit scope per occurrence. Stop at the production
// boundary. No claim about a return after the last requested emission.
export function scopes(problem,solution,skip,limit=18000){
  const {groups,supply,expected}=problem;
  const book=new Map(groups.map(g=>[g.name,g.body]));
  const owners=new Map(solution.bindings.map((h,i)=>[h,i]));
  const stack=[],calls=[],output=[],reads=[],resumed=[],cycles=[];
  function enter(name){
    const older=stack.findLast(t=>t.name===name);
    const start=output.length;
    if(older){
      cycles.push({from:older.start,period:start-older.start,at:start});
      if(older.start===start)return 'silent';
    }
    if(!book.has(name))return 'missing';
    const frame={name,start,id:calls.length,caller:stack.at(-1)?.id};
    calls.push(frame);stack.push({...frame,pc:0});
  }
  let stop=enter(solution.root);
  while(!stop&&stack.length&&output.length<expected.length){
    if(--limit<0){stop='limit';break}
    const frame=stack.at(-1),body=book.get(frame.name);
    if(frame.pc===body.length){
      stack.pop();
      const back=stack.at(-1);
      if(back)resumed.push({child:frame.id,parent:back.id,position:back.pc,at:output.length});
      continue;
    }
    const pos=frame.pc++,raw=body[pos],index=owners.get(raw.hole);
    if(skip?.id===frame.id&&skip.pos===pos)continue;
    const item=raw.hole===undefined?raw:supply[index];
    if(!item){stop='unbound';break}
    reads.push({id:frame.id,name:frame.name,pos,index,at:output.length,call:item.reference});
    if(item.reference!==undefined)stop=enter(item.reference);
    else output.push(item.value);
  }
  const difference=expected.findIndex((v,i)=>i>=output.length||v!==output[i]);
  const pending=stack.some(t=>t.pc<book.get(t.name).length);
  return {calls,output,reads,resumed,cycles,stop,difference,pending};
}
export function exchangeArguments(problem,solution,i,j){
  const bindings=solution.bindings.slice();
  if(i===j||bindings[i]==null||bindings[j]==null)return;
  [bindings[i],bindings[j]]=[bindings[j],bindings[i]];
  const {difference,resumed,stop}=scopes(problem,{...solution,bindings});
  return {i,j,difference,resumed,stop};
}
export function physical(program,trace){
  const used=program.supply.map(()=>0);
  for(const t of trace.reads)if(t.index!=null)used[t.index]++;
  const supports=program.groups.map(({name,body})=>({
    name,capacity:body.length,entered:trace.calls.filter(t=>t.name===name).length,
    literal:body.filter(t=>t.value!==undefined).length
  }));
  return {used,supports,stock:used.length,repeated:used.reduce((n,v)=>n+Math.max(0,v-1),0)};
}
export function compareReuse(problem,solution,trace,stock=physical(problem,trace)){
  const candidates=trace.reads.filter(t=>t.call!==undefined&&
    stock.supports.some(g=>g.name===t.call&&g.entered>1));
  const repeated=candidates.findLast(t=>t.id===0)??candidates.at(-1);
  const absent=repeated&&scopes(problem,solution,repeated);
  // Literal expansion in the root consumes one site per requested symbol.
  const root=stock.supports.find(g=>g.name===solution.root);
  const body=problem.groups.find(t=>t.name===solution.root).body;
  const conflicts=body.flatMap((t,i)=>t.hole===undefined&&
    (t.reference!==undefined||t.value!==problem.expected[i])?[i]:[]);
  // Existing literal positions on the root are not part of the portable supply.
  const need=problem.expected.filter((v,i)=>body[i]?.value!==v);
  const budget=problem.supply.filter(t=>t.value!==undefined).map(t=>t.value);
  const deficit=need.filter(v=>{const j=budget.indexOf(v);if(j<0)return true;budget.splice(j,1);return false});
  const overflow=Math.max(0,problem.expected.length-root.capacity);
  return {overflow,conflicts,deficit,flat:!deficit.length&&!overflow&&!conflicts.length&&root.capacity===problem.expected.length,
    absent:absent&&{at:repeated.at,difference:absent.difference,produced:absent.output.length,stop:absent.stop}};
}
export function production(trace){
  const loop=trace.cycles[0];
  if(trace.stop)return {status:trace.stop,loop};
  if(!loop)return {status:trace.pending?'truncated':'finite'};
  return {status:'recurrent',loop,unit:trace.output.slice(loop.from,loop.at)};
}
export function checkDemand(expected,trace,law=production(trace)){
  if(!expected.length||trace.output.length!==expected.length||!expected.every((v,i)=>trace.output[i]===v))return false;
  if(law.status==='finite')return true;
  if(law.status!=='recurrent')return false;
  const {from,period}=law.loop;
  return period>0&&expected.length>from+period&&
    expected.slice(from).every((v,i)=>v===law.unit[i%period]);
}
export function analyseCalls(problem,solution){
  const trace=scopes(problem,solution),stock=physical(problem,trace),form=production(trace);
  const base=trace.reads.find(t=>t.index!=null&&t.call===undefined);
  const other=base&&trace.reads.find(t=>t.index!=null&&t.call===undefined&&
    problem.supply[t.index].value!==problem.supply[base.index].value);
  return {resumed:trace.resumed,stock,form,verified:checkDemand(problem.expected,trace,form),
    exchange:other&&exchangeArguments(problem,solution,base.index,other.index),
    reuse:compareReuse(problem,solution,trace,stock)};
}
