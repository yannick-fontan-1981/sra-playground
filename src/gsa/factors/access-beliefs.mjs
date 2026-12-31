// Dated access beliefs. Neither of the two specialists can read a score,
// the examiner's replay or a desired operation. A disagreement concerns
// the current public picture, even when an older plan has been replaced.
import {address,relate,sameSupports,disagreement} from './access-facts.mjs';
import {agrees} from './public-learner.mjs';
import {compareAccess} from './access-window-reader.mjs';

const xy=p=>p?.join(',');
const track=x=>[x.actor,xy(x.via),xy(x.beyond)].join('/');
const allArrive=(ps,x)=>!!ps.length&&ps.every(t=>
  t.coverage==='live'&&t.progress==='via'&&xy(t.position)===xy(x.via));
const sameLaw=(a,b)=>a?.length&&b?.length&&disagreement(a,b)===false;
const factsFor=(x,packet)=>packet?.rows.find(t=>t.id===x.id);

// A static mark can be hidden by a predicted image of a participant.
// The test is conditional on unchanged inputs. A closed mark and a
// reflection are rival explanations until a real movement separates them.
export function distinguish(x,fact,old,at,options={}){
  const evidence=relate(x,fact);
  const state={id:x.id,evidence};
  if(evidence==='unbound'||evidence==='unmeasured')return state;
  if(evidence!=='confirmed'&&evidence!=='supplemented'){
    state.gap=evidence==='disputed-support'?'occupancy':'meaning of mark';
    state.rivals=['changed access','unreadable access'];
  }
  if(options.noRevision||options.noObligation||!old||old.at+1!==at||
    old.holder!==fact.actor||xy(old.position)!==xy(x.origin)||!old.open||
    !sameSupports(x.supports,old.supports)||!x.modeled||x.open!==false||
    !['disputed-law','disputed-mark'].includes(evidence))return state;
  if(!fact.shadow?.participant||xy(fact.shadow.source)!==xy(x.origin))return state;
  state.rivals=['closed','image on access'];
  state.revised='occlusion possible';
  if(x.entry!==at||!allArrive(x.predictions,x)||
    !allArrive(fact.predictions,x)||!sameLaw(x.predictions,fact.predictions))return state;
  state.probe={command:x.predictions[0].command,expected:x.via,against:x.origin,source:fact.shadow.source,
    axis:fact.shadow.axis,until:at,requires:x.supports};
  return state;
}

export class SharedAccess{
  constructor(options={}){
    this.options=options;
    this.boundary();
  }
  boundary(){
    this.at=0;this.records=new Map();this.pending=undefined;this.command=undefined;
  }
  before(input,provide){
    if(this.pending)throw Error('Access opportunity still pending');
    const {ordinary,candidate}=input;
    const source=candidate?.proof.access;
    const at=this.at;
    const packet=source?.version===1&&source.at===at?source:undefined;
    const facts=packet&&!this.options.noFacts?provide(packet.items.map(address)):undefined;
    const rows=[],items=[];
    const cost={checks:facts?.cost.checks??0,branches:0,transitions:0};
    if(facts?.cost.limited)cost.limited=true;
    const eligible=!!packet&&!packet.cost.truncated&&!facts?.cost.limited;
    for(const x of packet?.items??[]){
      const fact=factsFor(x,facts);
      const row=distinguish(x,fact,this.records.get(track(x)),at,this.options);
      if(fact){
        row.fact=fact;
        const other=fact.predictions;
        if(other.length&&x.predictions.length&&agrees(other[0].command,x.predictions[0].command))
          row.disjoint=disagreement(x.predictions,other);
      }
      if(!eligible)delete row.probe;
      rows.push(row);
      if(!eligible||this.options.noObligation||!fact||row.evidence!=='confirmed'||
         row.disjoint||!['maintain','establish'].includes(x.state))continue;
      // Two opinions on disjoint commands never constitute coverage
      // of the other action. Cross-checks may add to this set later.
      items.push(x);
    }
    const readable=items.length?{...packet,items}:undefined;
    const selection=compareAccess(input,readable,at);
    this.pending={packet,rows};
    return {prefer:!ordinary&&!!candidate,at,rows,reason:selection.reason,cost};
  }
  commit(command){
    if(!this.pending||this.command)throw Error('Unpaired shared command');
    this.command=command;
  }
  receive(review,credit){
    if(!this.pending||!this.command)throw Error('Unpaired shared access reading');
    const {packet,rows}=this.pending;
    const measured=!credit&&review?.version===1&&review.at===this.at?review.items:[];
    const results=[],next=new Map();
    for(const [i,row]of rows.entries()){
      const x=packet.items[i],r=measured.find(t=>t.id===row.id);
      const result={id:x.id};
      if(row.probe&&agrees(row.probe.command,this.command)){
        const position=r?.position;
        result.test=!position?'unmeasured':xy(position)===xy(row.probe.expected)?'entered':
          xy(position)===xy(row.probe.against)?'stayed':'other';
      }
      if(r?.position&&row.fact&&x.open===true&&row.evidence==='confirmed'&&
        !['crossed','expired','unmeasured'].includes(r.status)){
        next.set(track(x),{at:this.at,open:x.open,holder:row.fact.actor,
          position:r.position,supports:x.supports});
      }
      results.push(result);
    }
    this.records=next;
    this.at++;
    this.pending=this.command=undefined;
    if(credit)this.boundary();
    return results;
  }
}
