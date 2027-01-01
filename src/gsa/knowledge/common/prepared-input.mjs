// A destination may depend on another operation whose input is not
// reachable yet. Infer the missing input, price its own enabling work,
// then search in the original transition system without imposed phases.
import {repetition} from './repeated-service.mjs';
import {landing} from './crossing-realization.mjs';
import {advance} from './surface-facts.mjs';
import {specialize,range} from './material-roles.mjs';
import {reaches,ranker} from './motion-bounds.mjs';
import {explore} from './surface-search.mjs';

// Isolate the candidate transfer. The proposal may depend on moving
// obstacles first. Only the full physical route can discharge the goal.
export function probeInput(g,s,point,ledger){
  if(!ledger.pay(1))return;
  ledger.stats.transitions++;
  const {mirror,from,to,at}=point;
  const sample={turn:0,mirrors:s.mirrors.slice(),agents:[from],crates:[],
    threats:[],bridges:s.bridges.slice()};
  sample.mirrors[mirror]=at;
  const projected=advance(g,sample,5,[{}]);
  if(!projected?.agents.includes(to))return;
  return {vacates:!projected.agents.includes(from),stays:projected.mirrors[mirror]===at};
}

function obligations(witness,settings){
  const lose=[];
  if(!witness.stays)lose.push('aligned');
  if(witness.vacates&&!settings.retainInput)lose.push('present');
  return [
    {name:'connect',gain:['linked']},
    {name:'configure',gain:['aligned']},
    {name:'approach',need:settings.withoutInputLink?[]:['linked'],gain:['present']},
    {name:'serve',need:['aligned','present'],lose,delivers:true}
  ];
}

function rank(g,sites,point,model,live,ctx,settings){
  const {from,at,mirror,units}=point;
  const drivers=live.flatMap((t,i)=>t.some(r=>r.translation&&!r.area&&r.from[0]>0)?[i]:[]);
  const nearest=(group,p)=>Math.min(g.count,...group.map(q=>range(g,p,q)));
  function state(s){
    const facts=[];
    if(s.agents.includes(from))facts.push('present');
    if(s.mirrors[mirror]===at)facts.push('aligned');
    if(units.every(u=>s.bridges.includes(u)))facts.push('linked');
    const remaining=sites.filter(p=>!s.agents.includes(p)).length;
    return {facts,remaining,...model.query(remaining,facts)};
  }
  function price(z,name){
    if(name==='configure'){
      const p=z.mirrors[mirror],hands=drivers.map(i=>z.agents[i]);
      return 4*range(g,p,at)+2*nearest(hands.length?hands:z.agents,p);
    }
    if(name==='connect'){
      const missing=units.filter(u=>!z.bridges.includes(u));
      if(z.crates.length<missing.length)return g.count;
      return missing.reduce((a,u)=>a+2*nearest(z.crates,u)+g.w+g.h,
        nearest(z.crates,z.agents[z.turn]));
    }
    if(name==='approach')return 2*nearest(z.agents.filter(p=>!sites.includes(p)),from);
    return sites.reduce((a,p)=>a+nearest(z.agents,p),0);
  }
  const value=z=>{
    const {remaining,depth,available}=state(z);
    if(!remaining)return 0;
    if(settings.sumService){
      const missing=Number(!z.agents.includes(from))+Number(z.mirrors[mirror]!==at)+
        Number(!units.every(u=>z.bridges.includes(u)));
      return (remaining+missing)*(g.count+ctx.remaining)+
        (z.agents.includes(from)?0:price(z,'approach'))+
        (z.mirrors[mirror]===at?0:price(z,'configure'))+
        (units.every(u=>z.bridges.includes(u))?0:price(z,'connect'))+price(z,'serve');
    }
    if(!available.length)return g.count*(sites.length+4);
    const order=settings.serialService?available.slice(0,1):available;
    const effort=Math.min(...order.map(t=>price(z,t)));
    return (remaining+depth)*(g.count+ctx.remaining)+effort;
  };
  return {state,value};
}

export function prepareInput(g,x,need,ctx,ledger,settings){
  const {state:s}=x,{cost}=ctx;
  if(need.task.law.sample!=null||!need.demand.otherMechanism||settings.noExchange||
    !ctx.menu.includes(5)||!s.mirrors.length||!s.crates.length||
    need.sites.length>8||cost.budget.walks<3||cost.available<9||ledger.stats.cut)return;
  const point=landing(g,s,need.sites,ledger,settings,
    {walk:need.walk,limit:need.stock.available.length});
  if(!point?.units.length||ledger.stats.cut)return;
  const witness=probeInput(g,s,point,ledger);
  if(!witness)return;
  const operations=obligations(witness,settings);
  const report=ledger.stats.preparation={point,witness,operations};
  if(settings.immediateOnly||settings.certainOnly&&x.laws.some(t=>t.length!==1))return;
  const model=settings.sumService?{size:0,links:0,query:()=>({})}:
    repetition(['aligned','linked','present'],operations,need.sites.length,ledger);
  if(!model)return;
  report.states=model.size;
  report.links=model.links;
  const account={...ledger,stats:{}};
  const assignment=specialize(x,g,s,need.stock,point.units[0],cost,account,settings);
  if(account.stats.specialization)report.specialization=account.stats.specialization;
  const moves=!settings.freeAssignment&&assignment?.live||x.laws;
  const h=rank(g,need.sites,point,model,moves,ctx,settings);
  report.entry=h.state(s);
  report.domains=moves.map(r=>r.length);
  if(!ledger.open())return;
  const won=z=>reaches(z,need.sites);
  const guide=settings.flatService?ranker(g,x,need,ctx,ledger,settings):h.value;
  if(!guide||ledger.stats.cut)return;
  const proof=explore(g,x,moves,ctx,ledger,settings,guide,won);
  report.length=proof?.legs.length??0;
  if(!proof)return;
  return proof.legs;
}