// A score belongs to a method, not to the physical state. Test whether
// the old ordering hides a change in what can be done from the same
// participant positions. These are projected alternatives, not observations.
import {closed,images,identify} from '../../factors/processes.mjs';
import {projection} from '../../factors/role-dynamics.mjs';
import {rankRoutes} from '../../factors/routes.mjs';

export const sampleLimit=16;
const factLimit=32,entryLimit=262144,comparisonLimit=4000000;

function relations(g,s,canProject){
  return {
    installed:s.bridges,
    transfer:canProject?images(g,s,true).map(({from,to})=>[from,to]):[],
    closed:g.gates.filter(t=>closed(s,t)).map(t=>t.i)
  };
}
const key=x=>JSON.stringify(x);
function dictionary(){
  const ids=new Map();
  return x=>{
    const label=key(x);
    if(!ids.has(label))ids.set(label,ids.size);
    return ids.get(label);
  };
}

export function contrastScore(g,samples,menu,q,budget,record){
  const n=samples.length,tests=n+n*(n-1)/2;
  if(n<2||n>sampleLimit||budget.tests<tests)return;
  const index=dictionary(),effect=dictionary();
  const canProject=menu.includes(5);
  const rows=samples.map(({state:t,score})=>({
    at:t.agents,turn:t.turn,score,stock:t.crates.length,...relations(g,t,canProject)
  }));
  budget.tests-=tests;
  const cases=rows.map(t=>[index([t.at,t.turn,t.score])]);
  const readings=rows.map(t=>[effect([t.installed,t.transfer,t.closed])]);
  let contrasts;
  if(q.distinguish){
    const actors=rows.map(t=>index([t.at,t.turn])),ranks=rows.map(t=>index(t.score));
    const proof=q.distinguish([actors,ranks],[readings.map(([id])=>id)]);
    Object.assign(record,{sample:n,tests,scope:'projected-equal-rank',comparison:proof.report});
    if(proof.status!=='found'){record.status=proof.status;return}
    contrasts=proof.pairs;
  }else{
    const form=q.lookup('blindSpots:edges',['cases:sets','interpretations:sets']);
    Object.assign(record,{sample:n,tests,form:form?.output,scope:'projected-equal-rank'});
    if(!form){record.status='absent';return}
    const answer=q.ask(form.output,{[form.inputs[0]]:cases,[form.inputs[1]]:readings},'lost-distinction');
    if(answer.status!=='found'){record.status=answer.status;return}
    contrasts=answer.value;
  }
  if(!contrasts.length){record.status='no-contrast';return}
  const affected=['installed','transfer','closed'].filter(k=>
    contrasts.some(([i,j])=>key(rows[i][k])!==key(rows[j][k])));
  const partition=contrasts.some(([i,j])=>rows[i].stock!==rows[j].stock);
  const witness=contrasts.find(([i,j])=>affected.every(k=>key(rows[i][k])!==key(rows[j][k])))??contrasts[0];
  Object.assign(record,{count:contrasts.length,affected,partition,
    contrast:witness.map(i=>({sample:i,...rows[i]})),status:'aliased'});
  return {affected,partition};
}

// Order by the smallest fact or pair new at this stock. The lookup is
// scoped to one search. Every physical state, including ones which add
// no facts or exceed the indexing limit, stays eligible in the queue.
export function noveltyIndex(meter,radix,unary=false){
  if(!Number.isSafeInteger(radix)||radix<1||!Number.isSafeInteger(radix*(radix+1)))
    throw Error('Invalid fact vocabulary');
  const partitions=new Map(),order=unary?1:2;
  Object.assign(meter,{entries:0,checks:0,partitions:0,orders:[0,0,0]});
  return (stock,facts)=>{
    if(meter.closed)return order;
    const size=facts.length,work=unary?size:size*(size+1)/2;
    if(size>factLimit||meter.checks+work>comparisonLimit||meter.entries+work>entryLimit){
      meter.closed=true;
      return order;
    }
    let seen=partitions.get(stock);
    if(!seen){
      seen=new Set();partitions.set(stock,seen);
      meter.partitions++;
    }
    let first=order+1;
    const add=(id,width)=>{
      if(seen.has(id))return;
      seen.add(id);
      meter.entries++;
      if(width<first)first=width;
    };
    for(let i=0;i<size;i++){
      const a=facts[i];
      if(!Number.isInteger(a)||a<0||a>=radix)throw Error('Fact outside vocabulary');
      add(a,1);
      if(!unary)for(let j=0;j<i;j++){
        const b=facts[j];
        if(a!==b)add((1+Math.min(a,b))*radix+Math.max(a,b),2);
      }
    }
    meter.checks+=work;
    meter.orders[first-1]++;
    return first-1;
  };
}

function positions(g,t,canProject,held){
  const {agents,turn,crates,mirrors,threats}=t;
  const span=g.count+1,facts=[turn];
  let category=1;
  for(const at of agents)facts.push(category++*span+at);
  for(const at of mirrors)facts.push(category++*span+at);
  const each=sites=>{
    for(const at of sites)facts.push(category*span+at);
    category++;
  };
  each(crates);each(threats);each(t.covered??[]);
  if(held.has('installed'))each(t.bridges);
  if(held.has('closed'))each(g.gates.flatMap(v=>closed(t,v)?[v.i]:[]));
  if(canProject&&held.has('transfer')){
    const pairs=images(g,t,true);
    each(pairs.map(h=>h.from));each(pairs.map(h=>h.to));
  }
  return facts;
}

export function reviseOrdering(g,s,menu,remaining,contrast,options,trace){
  const {ranked}=rankRoutes(g,s);
  const held=new Set(contrast.affected);
  if(options.noOutlets)held.delete('transfer');
  if(options.noInstallation)held.delete('installed');
  const partition=contrast.partition&&!options.mixStocks;
  const canProject=menu.includes(5);
  const radix=(8+s.agents.length+s.mirrors.length)*(1+g.count);
  Object.assign(trace,{preserve:'same-terminal-and-live-laws',change:'queue-and-fact-index',
    refute:'unexplained-step-or-no-credit',held:[...held],partition,window:remaining});
  if(options.sameDistance)return ranked;
  const rank=noveltyIndex(trace,radix,options.singleFacts);
  return state=>{
    const base=options.noDirection?0:ranked(state);
    const facts=positions(g,state,canProject,held);
    return base+(remaining+1)*rank(partition?state.crates.length:0,facts);
  };
}

// A visible operation can admit both independent and simultaneous
// consequences. Preserve the latent alternative only during this trial.
// It acquires no authority over the real model or future observations.
// There is at most one dispatch of the joint control per expansion.
export function sharedEffect(g,affected,menu,report){
  if(g.simultaneous||!menu.includes(5)||!affected.includes('transfer'))return;
  const rival={...g,simultaneous:true};
  const meter=report.temporal={control:5,checks:0,diverged:0};
  return {
    meter,
    test(s,d,op,base){
      if(d!==meter.control)return base;
      meter.checks++;
      const other=projection(rival,s,d,op);
      if(!!other.risk===!!base.risk&&identify(other.state)===identify(base.state))return base;
      meter.diverged++;
      meter.first??={participants:s.agents,control:s.turn,possibilities:images(g,s,true),
        separated:base.state,joint:other.state};
      return undefined;
    }
  };
}
