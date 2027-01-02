// Laboratory C. Price a potential loss of evidence, not a result.
// A reader offers a public range, a necessary lease and the resources
// its use consumes. The order of use is not part of the input.
import {assessDuty,consult} from './duration-of-need.mjs';
import {generation} from './generation.mjs';

export function supplies(record,sample,live){
  const amount=sample.authority.length;
  return live[record.requires]&&record.minimum<=amount&&record.maximum>=amount;
}

export function availableAfter(bench,record,live,borrowed=true){
  return live.map((value,i)=>value&&!record.consumes.includes(i)&&
    (!borrowed||!bench.temporary.includes(i)));
}

function classify(bank,demand,g){
  const pairs=[];
  if(!g.spend('comparisons',demand.length**2*(1+bank.length)))return;
  for(let i=0;i<demand.length;i++)for(let j=0;j<i;j++){
    const services=bank.flatMap((e,k)=>e.forecast[i]!==e.forecast[j]?[k]:[]);
    if(services.length)pairs.push({i,j,services,urgent:demand[i]!==demand[j]});
  }
  return pairs;
}

function order(a,b){
  return a.blocked-b.blocked||a.risk-b.risk||b.current-a.current||b.gain-a.gain||
    a.measurement-b.measurement||a.instrument-b.instrument;
}

export function deliberate(bank,demand,bench,live,cost,policy={}){
  const g=generation(cost,'distinguish-outcomes');
  const pairs=classify(bank,demand,g);
  if(!pairs)return;
  const candidates=[];
  const trace={pairs,work:g.stats,candidates};
  for(const [i,e]of bank.entries()){
    if(!e.gain)continue;
    for(const [j,device]of bench.readers.entries()){
      if(!g.spend('inspected',3))return;
      if(!supplies(device,e.sample,live))continue;
      if(!g.spend('formed',live.length*(3+device.consumes.length+bench.temporary.length),1))return;
      const after=availableAfter(bench,device,live,false),surviving=availableAfter(bench,device,live);
      const holds=(pair,inventory)=>pair.services.some(k=>
        bench.readers.some(d=>supplies(d,bank[k].sample,inventory)));
      const reviews=[];
      let current=0;
      for(const pair of pairs){
        if(!g.spend('links',pair.services.length*(1+6*bench.readers.length)))return;
        const due=Number(!pair.services.includes(i));
        if(pair.urgent&&!due)current++;
        reviews.push({due,available:holds(pair,after),survives:holds(pair,surviving)});
      }
      candidates.push({at:i,instrument:j,measurement:e.sample.authority.length,current,gain:e.gain,
        surviving,reviews,blocked:0,risk:0});
    }
  }
  if(!candidates.length)return {trace,reason:'no-live-instrument'};
  const changes=candidates.some(t=>t.reviews.some(r=>!r.available||!r.survives));
  const urgent=pairs.some(p=>p.urgent);
  if(!urgent&&policy.stopAtAnswer)return {trace,reason:'agreed'};
  if(changes&&candidates.length>1){
    // Determine whether evidence is owed to a particular distinction.
    // No name of an operation, partner or preferred measurement is sent.
    const named=new Set(pairs.map(q=>q.i+'/'+q.j)).size===pairs.length;
    const service=consult({'conditional-service':changes,'release-permitted':true,
      'distinct-receivers':named,interchangeable:false,named,
      'identities-established':bank.every(q=>q.forecast.length===demand.length),
      'bearer-needed-elsewhere':bench.temporary.length>0,
      instantaneous:bench.temporary.length===0,'polarity-known':true,
      'joint-projection':true,'isolatable-bearers':true,'earlier-use':false},cost,policy);
    if(!service)return;
    trace.selection={selected:service.selected,withheld:service.suppressed??[],
      supported:service.supported,direct:!!service.direct,work:service.work,index:service.indexWork,
      offers:service.queries?.map(t=>t.offers.map(v=>[v.source,v.state]))??[]};
    const active=service.supported&&!policy.noEffect;
    const earlier=!service.selected.includes('withdraw');
    for(const t of candidates){
      if(!g.spend('constraints',7*t.reviews.length))return;
      for(const [i,r]of t.reviews.entries()){
        if(active){
          const price=assessDuty(r.due,false,r.available,r.survives,
            {keepExpired:policy.keepExpired,noRemaining:policy.ignoreQuantity,
              ignoreClosed:policy.ignoreClosed,ignoreAbsent:earlier||policy.ignoreAbsent});
          // A pair still tied after the proposed measurement has a
          // common possible reply. Do not lose the only opportunity
          // that separates its two current consequences for that reply.
          const survives=earlier||policy.ignoreAbsent?r.available:r.survives;
          if(pairs[i].urgent&&r.due&&!survives&&!policy.trade)t.blocked++;
          if(!policy.urgentOnly||pairs[i].urgent)t.risk+=price;
        }
      }
    }
  }
  if(!g.spend('comparisons',candidates.length**2*6))return;
  for(const t of candidates){
    if(policy.fewest||policy.staticOrder)t.blocked=0;
    if(policy.fewest)t.risk=t.surviving.filter(b=>!b).length;
    if(policy.staticOrder)t.risk=policy.staticOrder*t.measurement;
  }
  const pick=candidates.slice().sort(order)[0];
  return {trace,pick};
}