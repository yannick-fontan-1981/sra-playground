// Challenge an extrapolation by comparing a local rule with and without
// a restriction inherited from a wider scope. No named feature, action
// template or expected answer belongs to this operation.
import {deduce,retainRule} from './deposits.mjs';
import {canonical} from './knowledge.mjs';

const modes=['none','protected','withheld','first-dispute','all-safe'];
export function validChallenge(mode){
  if(!modes.includes(mode))throw Error('Invalid evidence policy');
  return mode;
}
const same=(a,b)=>canonical(a)===canonical(b);
export function disputed(packet,job){
  const p=packet.ancestor,extra=p?.refinements;
  if(!extra?.length)return;
  const local=packet.profiles.find(t=>t.domain===job.domain);
  const full=local?retainRule(local,p):p;
  const neutral=local??{...p,tests:p.tests.map(s=>s.filter(t=>!extra.some(e=>same(e,t))))};
  if(deduce(full,job.facts)!==false||deduce(neutral,job.facts)!==true)return;
  const terms=extra.filter(([k,v])=>job.facts[k]===!v);
  if(!terms.length)return;
  return {terms,scope:local?'inherited':'wider',now:false,rival:true};
}

// Resolve while there is still another obligation that can produce a
// public observation. Check that the lower of the two outcomes can pay
// the entire proposed suffix. This protects against the stated rival,
// not against every possible failure of the other predictions.
function secure(offer,remaining){
  const b=offer?.basis[0];
  if(!b||b.unconfirmed||b.at>remaining||b.settlements.length<=1)return false;
  let q=b.settlements[0].before;
  for(const [n,e]of b.settlements.entries()){
    if(q<1||q!==e.before||e.signal==null||e.due>remaining)return false;
    if(n===0&&e.signal!==false)return false;
    q-=Number(!e.signal);
    if(q!==e.optimistic)return false;
  }
  return true;
}
export function inquireBeforeClosure(mode,packet,item,v,offers,ctx){
  validChallenge(mode);
  const reports=[];
  if(mode==='none'||!packet?.ancestor?.refinements?.length)return reports;
  const {cost,remaining}=ctx;
  const order=item.obligations;
  if(order.length<2)return reports;
  const expected=offers.filter(o=>o.conditioned);
  for(const i of order){
    if(item.predicted[i]!==false||v.observed.some(t=>t.index===i))continue;
    const query=item.queries.find(q=>q.ids.includes(i));
    if(!query?.affects||!query.offers)continue;
    const checks=20+order.length*5+packet.profiles.length+
      2*(packet.ancestor.tests.length+query.terms)*12;
    if(cost.available<4||!cost.assess(0,checks)){
      reports.push({i,status:'limit'});break;
    }
    const rival=disputed(packet,v.jobs[i]);
    if(!rival)continue;
    const begins=o=>o.basis[0].sites[0]===i;
    const first=expected.find(begins);
    const late=expected.some(o=>o.basis[0].sites.at(-1)===i);
    const known=secure(first,remaining);
    const report={i,rival,late,known};
    if(!known&&mode!=='first-dispute'){
      reports.push({...report,status:'not-protected'});continue;
    }
    if(!late&&!['all-safe','first-dispute'].includes(mode)){
      reports.push({...report,status:'already-visible'});continue;
    }
    const selected=first??offers.find(begins);
    if(!selected||!cost.assess(1,4+order.length)){
      reports.push({...report,status:'no-test'});continue;
    }
    const b=selected.basis[0];
    const certificate={signal:rival.now,alternative:rival.rival,
      after:b.settlements[0].due,before:b.at,secure:known,defer:mode==='withheld'};
    selected.measurement=certificate;
    reports.push({...report,status:'offered',certificate});
  }
  return reports;
}
