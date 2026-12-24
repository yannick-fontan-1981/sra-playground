import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {bench,inspectBench} from './profile-bench.mjs';
import {domains,itinerary,offers,predict,shape,complete} from './profile-algebra.mjs';

const ops=['previous','next','shape','test'];
const evidenceTag=(m,d)=>d==='shape'?m.tools[m.s.focus]:d;
export function commandFor(m,d){
  if(Number.isInteger(d))return click(m.point(m.bands[d].center));
  return act(d==='grip'?5:d==='reset'?7:m.axes[ops.indexOf(d)]);
}
export function operationFor(m,c){
  const n=numberOf(c);
  if(n===5)return 'grip';
  if(n===7)return 'reset';
  if(n!==6)return ops[m.axes.indexOf(n)];
  let {x,y}=c.data;
  if(m.basis.swap)[x,y]=[y,x];
  if(m.basis.reverseX)x=m.width-1-x;
  if(m.basis.reverseY)y=m.height-1-y;
  const i=m.bands.findIndex(t=>y>=t.y-11&&y<=t.y+2);
  if(i<0)return;
  if(x>m.l&&x<m.r)return i;
  if(i!==m.s.focus)return;
  if(x<m.l)return 'shape';
  if(x>m.r)return 'test';
}
export class ProfileAllocation extends Investigation{
  constructor(k){super(k,'profile-allocation')}
  recognize(b){
    if(![1,2,3,4,5].every(i=>licensed(b,i)))return;
    const m=bench(b.rows);
    if(!m||!domains(m))return;
    m.width=m.basis.swap?b.rows.length:b.rows[0].length;
    m.height=m.basis.swap?b.rows[0].length:b.rows.length;
    return m;
  }
  decide(m,b){
    if(m.conflict)return;
    m.plan??=itinerary(m,m.s,b.left,licensed(b,6));
    if(!m.plan?.length)return;
    const d=m.plan[0],action=commandFor(m,d),op=predict(m,m.s,d);
    const relation=d==='test'?'credit':d==='shape'?'phase':typeof d==='number'?'alternative':'preparation';
    return {command:action,law:relation,strength:0.989,cost:m.plan.length,
      evidence:{tools:m.tools,parts:m.s.parts,candidates:offers(m,m.s),focus:m.s.focus,
        held:m.s.held,sealed:m.s.sealed,composition:m.plan},
      forecast:{kind:op.kind,parts:op.s.parts,focus:op.s.focus,sealed:op.s.sealed,credit:complete(m,op.s)}};
  }
  foresee(m,b,c){
    const d=operationFor(m,c),{kind,s}=predict(m,m.s,d),tag=evidenceTag(m,d);
    m.pending={d,s,kind,tag};
    const receipt=state=>state&&[state.sealed,state.submitted,state.last??null];
    return [
      {relation:'controlled-handle',expect:[s.focus,s.held],read:v=>v&&[v.focus,v.held],
        laws:['preparation','alternative'],coherences:['C06','C09','C10','C19','C20','C21','C28'],
        rival:'a change of focus automatically takes an object, or a click transports it while held'},
      {relation:'supplier-permutation',expect:s.parts,read:v=>v?.parts,
        prior:this.experience.get(tag),laws:['phase','preparation','alternative'],
        coherences:['C06','C09','C10','C11','C15','C17','C19','C20','C21','C28'],
        rival:'a swap overwrites the passive part, an operator has a different domain, order or axis'},
      {relation:'retained-contact',expect:receipt(s),read:receipt,
        prior:this.experience.get('receipt'),laws:['credit','phase','preparation'],
        coherences:['C01','C09','C10','C11','C14','C15','C17','C21','C23','C28'],
        rival:'alignment is self-executing, a test consumes its operand, or moving loses past seals'},
      {relation:'all-real-sites',expect:complete(m,s),onCredit:true,read:(_,n,credit)=>credit,
        laws:['credit','alternative'],coherences:['C01','C06','C14','C15','C19','C20','C23'],
        rival:'a blank is another requirement or a latched site must still match its current part'}
    ];
  }
  perceive(m,b,c,next,credit){
    if(!credit)return inspectBench(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    if(!v){m.conflict=true;return {learned:false,reason:'unreadable profile'}}
    const {kind,d,tag}=m.pending;
    if(checks.every(e=>e.matched)){
      if(d==='shape'||kind==='swap')this.experience.set(tag,checks[1].proof);
      if(kind==='accept')this.experience.set('receipt',checks[2].proof);
      m.plan=own&&d===m.plan?.[0]?m.plan.slice(1):undefined;
      m.s=v;
      return {learned:true,kind,last:v.last};
    }
    // Recover a surprising demand from the signed error at each pin.
    // Reassess shape before recomputing the inverse domains.
    const i=m.s.focus;
    if(v.last&&v.last.i===i){
      m.goals[i]=v.last.gap.map((e,j)=>Number(v.last.p[j])+e).join('');
    }
    if(d==='shape'&&m.s.held&&checks[1].matched===false){
      const alternatives=['lower','raise','invert','alternate','shift','reverse'].filter(op=>
        shape(m.s.parts[i].p,op,m.lo,m.hi)===v.parts[i].p);
      if(alternatives.length===1)m.tools[i]=alternatives[0];
      else m.conflict=true;
    }
    m.s=v;m.plan=undefined;
    if(!domains(m))m.conflict=true;
    return {learned:true,kind,adjusted:!m.conflict,last:v.last};
  }
  restore(m,b){
    const v=inspectBench(m,b.rows);
    if(!v)return false;
    m.s=v;m.plan=undefined;m.conflict=false;
    return domains(m);
  }
}
