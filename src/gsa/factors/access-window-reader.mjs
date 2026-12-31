// Consume an independently formed access premise, never provide a goal,
// synthesize a command or infer failure from a missing prediction.
// All coordinates are public screen points. Actor indices are local.
import {agrees} from './public-learner.mjs';

export const accessLimit=Object.freeze({branches:32,checks:128});
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>integer(x)||typeof x==='string'&&x.length>0;
const point=p=>Array.isArray(p)&&p.length===2&&p.every(integer);
const equal=(p,q)=>point(p)&&point(q)&&p[0]===q[0]&&p[1]===q[1];
const action=(c,menu)=>integer(c?.d)&&menu.includes(c.d)&&(c.d===6?point(c.p):c.p==null);
const states=new Set(['maintain','establish','defer','insufficient']);
const progress=new Set(['approach','via','beyond','elsewhere','unknown']);
const charge=(t,n=1)=>{
  if(n>accessLimit.checks-t.comparisons)return false;
  t.comparisons+=n;return true;
};
const valid=(a,at)=>token(a?.id)&&states.has(a.state)&&token(a.actor)&&
  point(a.origin)&&point(a.via)&&point(a.beyond)&&!equal(a.via,a.beyond)&&
  integer(a.from)&&integer(a.until)&&a.from<=a.until&&a.until>=at&&a.expires==='observed-passage';

// A result only compares alternatives in the current live model.
// Incomplete projections, disagreement between live laws and a possible
// simultaneous crossing all preclude declaring that a command blocks it.
function effect(item,command,t){
  const readings=[];
  for(const r of item.predictions){
    if(!charge(t))return 'limit';
    if(agrees(r?.command,command))readings.push(r);
  }
  if(!readings.length)return 'absent';
  if(readings.some(r=>r.coverage!=='live'))return 'partial';
  if(readings.some(r=>!point(r.position)||!progress.has(r.progress)||
    r.progress==='unknown'||typeof r.open!=='boolean'))return 'unknown';
  if(readings.some(r=>r.progress==='beyond'||equal(r.position,item.beyond)))return 'possible passage';
  if(readings.some(r=>r.open!==readings[0].open))return 'dispute';
  return readings[0].open?'open':'closed';
}
function compare(item,input,at,t){
  const row={id:item?.id,state:item?.state};
  const finish=reason=>({...row,reason});
  if(!valid(item,at))return finish('invalid or expired');
  if(item.state==='defer'||item.state==='insufficient')return finish(item.state);
  if(item.contradictions?.length)return finish('contested premise');
  if(item.from>at+1)return finish('not due');
  if(item.state==='maintain'?item.open!==true:item.open!==false)return finish('unverified premise');
  if(!Array.isArray(item.supports)||!item.supports.length||!Array.isArray(item.predictions))
    return finish('missing basis');
  if(!charge(t,item.supports.length))return finish('limit');
  if(item.supports.some(s=>!point(s?.at)||typeof s.present!=='boolean'||!token(s.kind)))
    return finish('unmeasured support');
  row.incumbent=effect(item,input.ordinary.command,t);
  if(row.incumbent==='limit')return finish('limit');
  row.proposal=effect(item,input.candidate.command,t);
  if(row.proposal==='limit')return finish('limit');
  if(row.incumbent==='open'&&row.proposal==='closed')return finish('preserve incumbent');
  if(row.incumbent==='closed'&&row.proposal==='open')return finish('prefer proposal');
  if(row.incumbent===row.proposal&&['open','closed'].includes(row.incumbent))return finish('equal');
  return finish('incomparable');
}

export function compareAccess(input,packet,at,{active=false,only}={}){
  const {ordinary,candidate,menu}=input;
  const rows=[],cost={comparisons:0,branches:0};
  const finish=(reason,change=false)=>({prefer:!ordinary&&!!candidate||!!(active&&change),
    change,reason,rows,cost});
  // Ordinary fallback remains the same with and without the consumer.
  if(!candidate||!ordinary)return finish('no contest');
  if(!action(candidate.command,menu)||!action(ordinary.command,menu))return finish('unsupported command');
  if(agrees(candidate.command,ordinary.command))return finish('same choice');
  if(!packet)return finish('not proposed');
  if(packet.version!==1||packet.at!==at||!integer(at)||!Array.isArray(packet.items)||
    !integer(packet.cost?.branches)||!integer(packet.cost?.checks))return finish('incompatible');
  if(packet.cost.truncated||packet.cost.branches>accessLimit.branches||
    packet.cost.checks>accessLimit.checks||packet.items.length>accessLimit.checks)
    return finish('limit');
  // Upstream branches are paid by the producer. No extra simulations
  // occur while comparing the two named commands.
  const used=new Set();
  for(const item of packet.items){
    if(!charge(cost))return finish('limit');
    if(!token(item?.id)||used.has(item.id))return finish('ambiguous identity');
    used.add(item.id);
    if(only&&item.state!==only)continue;
    const row=compare(item,input,at,cost);
    rows.push(row);
    if(row.reason==='limit')return finish('limit');
  }
  const forCandidate=rows.some(x=>x.reason==='prefer proposal');
  const forIncumbent=rows.some(x=>x.reason==='preserve incumbent');
  if(forCandidate&&forIncumbent)return finish('conflicting obligations');
  if(forIncumbent)return finish('preservation');
  if(!forCandidate)return finish('no contrast');
  return finish(active?'changed':'withheld',true);
}

// An observer checks the pair of receipts, independent of the decision.
// An absent, unmeasured or replaced obligation cannot transfer a previous
// visit. In particular, a credit without pixels is never a passage.
const anchor=item=>JSON.stringify([item.actor,item.via,item.beyond]);
export class PassageReceipts{
  constructor(){this.boundary()}
  boundary(){this.turn=0;this.live=new Map();this.pending=undefined}
  before(packet){
    if(this.pending)throw Error('Previous choice unresolved');
    const active=new Map(),ids=new Set();
    this.pending=active;
    if(packet?.version!==1||packet.at!==this.turn||!Array.isArray(packet.items)||
      packet.items.length>accessLimit.checks)return;
    for(const item of packet.items){
      if(!valid(item,this.turn))continue;
      if(ids.has(item.id)){active.delete(item.id);continue}
      ids.add(item.id);
      const prior=this.live.get(item.id),ref=anchor(item);
      const via=!!(prior?.ref===ref&&prior.via&&prior.until>=this.turn);
      // A body on the gate can hide the mark. Losing sight of the sign
      // suppresses authority but not an independently measured position.
      if(!via&&!['maintain','establish'].includes(item.state)&&!item.visited&&item.entry!==this.turn)continue;
      active.set(item.id,{ref,via,until:item.until,entry:item.via,exit:item.beyond});
    }
  }
  after(reply,credit=false){
    if(!this.pending)throw Error('No proposed observation');
    const current=this.pending,items=new Map(),result=[];
    this.pending=undefined;this.live.clear();
    if(!credit&&reply?.version===1&&reply.at===this.turn&&Array.isArray(reply.items)&&
      reply.items.length<=accessLimit.checks){
      for(const a of reply.items){
        if(token(a?.id))items.set(a.id,items.has(a.id)?undefined:a);
      }
    }
    for(const [id,p]of current){
      const r=items.get(id);
      let status='unmeasured';
      if(credit)status='credit only';
      else if(r?.status==='crossed')
        status=p.via&&r.progress==='beyond'&&(!r.position||equal(r.position,p.exit))?'crossed':'unverified crossing';
      else if(['lost','expired','revised','unmeasured'].includes(r?.status))status=r.status;
      else if(r?.status==='pending'&&progress.has(r.progress)&&r.progress!=='unknown'){
        if(p.until<=this.turn)status='expired';
        else{
          status=r.progress==='via'&&(!r.position||equal(r.position,p.entry))?'via':'pending';
          this.live.set(id,{ref:p.ref,until:p.until,via:status==='via'});
        }
      }
      result.push({id,status});
    }
    this.turn++;
    if(credit)this.boundary();
    return result;
  }
}
