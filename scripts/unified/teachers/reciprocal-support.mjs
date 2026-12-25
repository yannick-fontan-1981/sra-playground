import {Investigation} from '../../../src/gsa/law-program.mjs';
import {compatible,horizon,spans} from '../../../src/gsa/quantized-reserve.mjs';
import {relationship,readRoles,rendezvous,localInput,external,respond,locations,fits} from './paired-roles.mjs';

const motion={laws:['correspondence'],coherences:['C03','C11','C13'],onCredit:true};
const staging={laws:['preparation'],coherences:['C06','C09','C21','C27'],onCredit:true};
const timing={laws:['joint'],coherences:['C07','C08','C21','C25'],onCredit:true};
const review={laws:['conditional'],coherences:['C01','C13','C26'],onCredit:true};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function agreement(m,e){
  const s=e.state,q=[
    {...motion,relation:'distinct-admissions',expect:locations(s.p),read:o=>o?.p,
      rival:'the two controls translate together or a refusal immobilizes both'},
    {...motion,relation:'coincidence',expect:e.won,read:(_o,_n,w)=>w,
      rival:'adjacency or a crossing without coincidence suffices'}
  ];
  if(m.g.small.length){
    q.push({...staging,relation:'parked-obstacles',expect:locations(s.u),read:o=>o?.u,
      rival:'an inset is pushed automatically or enters the same surfaces as the pair'},
    {...staging,relation:'steering-role',expect:s.focus<0?[]:[s.u[s.focus]],
      read:o=>o&&(o.selected==null?[]:[o.selected]),rival:'an arbitrary click or a second selection resets control'});
  }
  if(m.g.gate.size)q.push({...timing,relation:'held-passages',expect:e.mask,read:o=>o?.mask,
    rival:'the service latches, only one segment opens, or a secondary object can supply it'});
  if(m.g.danger.size)q.push({...review,relation:'forced-restart',expect:e.hazard,
    read:(o,n)=>n.film?.length?n.film.length>2:o?false:undefined,
    rival:'a patterned cell blocks without erasing progress'});
  if(m.g.press.size&&m.g.small.length&&e.service.length)q.push({...review,relation:'served-crossing',
    expect:locations(e.service.map(t=>t.to)),read:o=>o&&o.p.filter(x=>m.g.gate.has(x)),
    rival:'release of the provider disallows a concurrent entry'});
  const r=spans(m.ns,m.g.w,m.elapsed+1,Math.round);
  if(r.length&&r.length<m.g.w/2)q.push({...timing,relation:'shared-expenditure',expect:r,
    read:o=>o?.left,compare:(a,b)=>b.includes(a),rival:'the number of moving bodies determines the charge'});
  return q;
}

export class ReciprocalSupport extends Investigation{
  constructor(k,options={}){super(k,'reciprocal-support');this.options=options}
  recognize(b){
    if(b.o.available_action_refs.slice().sort().join()!=='ACTION1,ACTION2,ACTION3,ACTION4,ACTION5,ACTION6')return;
    const m=relationship(b.rows);
    if(!m)return;
    const seen=readRoles(m,b.rows);
    if(!fits({won:false,state:m.state,mask:[]},seen,false))return;
    if(this.prior)m.signs=[this.prior,-this.prior];
    m.ns=this.duration?[this.duration]:m.ns;
    return m;
  }
  decide(m,b){
    if(m.stop)return;
    const left=Math.min(b.left,horizon(m.ns,m.elapsed,b.left));
    if(!m.plan?.path.length||m.plan.path.length>left){
      m.plan=rendezvous(m,left,this.options);
      m.cursor=0;
    }
    if(!m.plan?.path.length)return;
    const path=m.plan.path,t=path[0],command=external(m,t,m.signs[0]);
    const input=localInput(m,command),z=respond(m.g,m.state,input,m.signs[0],this.options);
    if(z.hazard||!same(z.state.p,t.p)||t.unit!=null&&z.state.u[z.state.focus]!==t.unit)return;
    const other=m.signs.length>1?respond(m.g,m.state,input,m.signs[1],this.options):undefined;
    const distinguish=other&&!same(locations(z.state.p),locations(other.state.p));
    const holds=m.plan.holds.filter(h=>h.end>=m.cursor);
    return {command,cost:path.length,strength:.996,law:distinguish?'conditional':
      t.select!=null||t.unit!=null?'preparation':m.g.press.size?'joint':'correspondence',
      evidence:{identity:m.state.p,focus:m.state.focus,aux:m.state.u,possible:m.signs,admission:z.blocked,
        other:distinguish?other.state.p:undefined,holding:holds,cursor:m.cursor,required:z.service,
        calibrated:m.ns.length,path:path.map(t=>t.d??[t.select])},
      forecast:{pair:z.state.p,secondary:z.state.u,service:z.mask,completion:z.won}};
  }
  foresee(m,b,c){
    const input=localInput(m,c);
    m.tests=m.signs.map(sign=>({sign,...respond(m.g,m.state,input,sign,this.options)}));
    return agreement(m,m.tests[0]).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return readRoles(m,w?n.film?.[0]??n.rows:n.rows)}
  revise(m,b,c,n,w,own,o,checks){
    m.history.push({hash:b.o.frame_hash,state:m.state,elapsed:m.elapsed});
    m.elapsed++;
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    if(o?.left!=null){
      m.ns=compatible(m.ns,m.g.w,m.elapsed,o.left,Math.round);
      if(m.ns.length===1)this.duration=m.ns[0];
    }
    const consistent=m.tests.filter(e=>fits(e,o,w));
    if(!consistent.length){
      m.stop=true;
      if(!w&&own&&n.canUndo)return {learned:true,blocked:true,back:1,reason:'the joint response disagrees with every surviving control assignment'};
      return;
    }
    const e=consistent[0],revised=m.signs[0]!==e.sign;
    m.state=e.state;
    if(!(this.options.fixed&&revised))m.signs=consistent.map(a=>a.sign);
    if(m.signs.length===1)this.prior=m.signs[0];
    if(!own||revised||e.hazard)m.plan=undefined;
    else if(m.plan){m.plan.path.shift();m.cursor++}
    if(this.options.fixed&&revised)m.stop=true;
    return {admitted:e.state.p,service:e.service,renewed:e.hazard,signs:m.signs,revised};
  }
  restore(m,b,op){
    const j=op.host==='reset'?0:m.history.length-1,s=m.history[j];
    if(!s||s.hash!==b.o.frame_hash)return false;
    m.history.length=j;m.state=s.state;m.elapsed=s.elapsed;
    m.plan=undefined;m.stop=false;
    return true;
  }
}
