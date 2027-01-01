// A joint motion is an experimental subject when the model does not
// know which effect the active body will have on its surroundings.
// This query takes place before committing to an expensive trajectory.
import {directAccount} from '../atlas/direct.mjs';
import {advance,key} from './surface-facts.mjs';
import {surfaceGraph} from './surface-program.mjs';
import {meter} from './surface-search.mjs';
import {canonical} from './knowledge.mjs';
import {satisfied} from './means.mjs';

export function contacts(x,cost){
  const {pool:{w},state:s,laws}=x;
  delete x.neighbours;
  if(!laws.some(t=>t.length>1))return;
  const objects=[...s.agents,...s.crates,...s.mirrors,...s.threats];
  if(!cost.assess(0,s.agents.length*objects.length))return;
  x.neighbours=s.agents.map(p=>objects.filter(q=>Math.abs(p%w-q%w)+
    Math.abs(Math.floor(p/w)-Math.floor(q/w))===1).sort((a,b)=>a-b));
}

const codes=rows=>rows.map(canonical).sort();
const signature=values=>JSON.stringify(values);
const same=(a,b)=>signature(a)===signature(b);

function avoidLoss(x,s,v){
  if(s.crates.length!==v.crates.length||s.bridges.length!==v.bridges.length||
    !same(s.threats,v.threats)||!same(s.mirrors,v.mirrors))return false;
  const held=satisfied(s,x.marks),heldAfter=satisfied(v,x.marks);
  return held.every(i=>heldAfter.includes(i));
}

// The table concerns the same hypotheses for every admissible command.
// A blocked movement is an observable outcome, including no displacement.
function branches(g,x,s,laws,menu,ledger,settings){
  const rows=[];
  if(!ledger.expand())return rows;
  for(const op of menu.filter(d=>d>0&&d<=4)){
    const groups=new Map(),image=[];
    let safe=true;
    for(const law of laws){
      if(!ledger.pay(1))return [];
      ledger.stats.transitions++;
      const rules=[];rules[s.turn]=law;
      const risk={};
      const after=advance(g,s,op,rules,risk)??s;
      if(risk.risk||!avoidLoss(x,s,after))safe=false;
      const outcome=key(after);
      image.push(outcome);
      if(!groups.has(outcome))groups.set(outcome,{state:after,laws:[]});
      groups.get(outcome).laws.push(law);
    }
    if(groups.size>1&&(safe||settings.ignoreResources)){
      const views=[...groups.values()];
      rows.push({op,image,views,safe});
    }
  }
  return rows;
}

function preliminary(x,items,previous,settings){
  if(previous?.experiment)return 'remaining-contrast';
  if(previous?.legs?.length)return;
  if(settings.broadContrast)return 'adjacent';
  if(settings.openContrast&&items.some(t=>t.law.sample!=null))return 'unassigned-effect';
  const site=x.state.agents[x.state.turn];
  if(x.appearance?.readings.some(t=>t.active===t.site&&t.site===site))return 'observed-transfer';
}

export function testEffects(items,ctx,settings){
  const {previous,cost,remaining,menu,memo}=ctx;
  const task=items.find(t=>t.law.discriminate);
  if(!task||!cost.budget.probes||remaining<2||cost.available<10)return;
  const x=task.relation,s=x.state,laws=x.laws[s.turn];
  const why=preliminary(x,items,previous,settings);
  if(!why||laws.length<2||laws.length>8)return;
  const extension=previous?.experiment;
  if(extension){
    if(!cost.assess(0,laws.length+1)||key(s)!==extension.observation||
      !same(codes(laws),extension.laws))return;
  }else if(!cost.budget.investigations)return;
  const ledger=meter(cost,true),{stats}=ledger;
  const g=surfaceGraph(x,memo,ledger,settings);
  if(!g)return;
  const possible=branches(g,x,s,laws,menu,ledger,settings);
  if(!possible.length||stats.cut)return;
  const live=possible.filter(t=>!extension||extension.tests.some(u=>
    u.op===t.op&&same(u.image,t.image)));
  if(!live.length||!cost.assess(1,live.length*laws.length))return;
  const labels=new Map();
  const index=s=>{if(!labels.has(s))labels.set(s,labels.size);return labels.get(s)};
  const probes=live.map(t=>t.image.map(index));
  const worst=(cost.q??directAccount({limit:32})).ask('inquiry.worst',{
    'inquiry.probes':probes,'inquiry.remaining':laws.map((_,i)=>i)
  },'disagree-on-contact').value;
  if(!worst)return;
  const permits=!extension&&remaining>2&&cost.budget.probes>1;
  const offers=[];
  for(const [j,{op,views,safe,image}]of live.entries()){
    if(worst[j]>=laws.length||cost.available<8||!cost.open())continue;
    const experiment=[];
    if(permits)for(const v of views){
      if(v.laws.length<2)continue;
      const tests=branches(g,x,v.state,v.laws,menu,ledger,settings)
        .map(({op,image})=>({op,image}));
      if(tests.length&&!stats.cut)experiment.push({
        observation:key(v.state),laws:codes(v.laws),tests});
    }
    if(stats.cut)return;
    const site=task.law.discriminate.holder;
    const basis=[{id:task.id,remaining:[site],sites:[site],image}];
    const measurement={signal:site,alternative:null,before:laws.length,after:worst[j],
      ...!settings.ignoreReduction&&{separated:laws.length-worst[j]}};
    offers.push({scope:[task.id],steps:[{d:op}],legs:[],basis,done:[[]],earliest:1,exposure:Number(!safe),
      sideEffects:['state-change'],measurement,exercise:!extension,...extension&&{furtherTest:true},
      info:[{test:task.law.test,in:1,site}],constraint:'discriminate-motion',
      premise:{relation:'mobility',exact:{reduced:true},contains:{}},
      ...experiment.length&&!settings.myopic&&{experiment}});
  }
  if(!offers.length)return;
  stats.effectQuery={why,alternatives:laws.length,operations:live.map(t=>t.op),worst,
    resumed:!!extension,followups:offers.reduce((n,t)=>n+(t.experiment?.length??0),0)};
  return {offers,attempts:[stats]};
}

export function experimentalAccess(items,ctx,settings,physical){
  const main=items.filter(t=>!t.law.discriminate);
  if(main.length===items.length)return physical(main,ctx,settings);
  const query=testEffects(items,ctx,settings);
  if(query&&!settings.observeContrast)return query;
  const out=physical(main,ctx,settings);
  if(query)out.attempts.push(...query.attempts);
  return out;
}