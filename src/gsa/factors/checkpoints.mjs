import {sameEncoding} from './collections.mjs';

// Compare validation after each sub-event with validation at handover
// or only at the end of the episode. Absence of a new image, a tie in
// timing, or a transition to another task is not a negative observation.
export function checkpoints(events,{end,observed,complete=true}={}){
  const known=events.filter(t=>typeof t.holds==='boolean');
  const early=known.find(t=>!t.holds),last=events.at(-1);
  const immediate=early?false:complete&&events.length&&known.length===events.length?true:undefined;
  const close=complete&&typeof last?.holds==='boolean'?last.holds:undefined;
  const final=end===false?true:end===true?close:undefined;
  const forecasts={immediate,close,final},supports=[],refutes=[];
  if(typeof observed==='boolean')for(const [k,v]of Object.entries(forecasts))
    if(v!=null)(v===observed?supports:refutes).push(k);
  const restored=early&&known.find(t=>t.at>early.at&&t.holds);
  return {forecasts,firstViolation:early?.at,recovery:restored?.at,
    last:last?.at,observed,supports,refutes};
}

// A repeated local indicator may be a test result, a focus mark or a
// shared clock. Check changed and unchanged groups separately. All
// tests are conditioned on what was actually observable.
export function isolateGroup(before,after,focus,credit){
  if(!after||before.length!==after.length||before.length<2||!Number.isInteger(focus)||
     !before[focus]||before.some((t,j)=>!after[j]||t.id!==after[j].id))return;
  const changed=[],indicators=[],stable=[],opened=[],lost=[],unknown=[];
  for(const [i,x] of before.entries()){
    const y=after[i];
    if(x.holds==null||y.holds==null||x.value==null||y.value==null){unknown.push(i);continue}
    const different=!sameEncoding(x.value,y.value);
    const signal=x.indicator!=null&&y.indicator!=null&&!sameEncoding(x.indicator,y.indicator);
    if(different)changed.push(i);
    if(signal)indicators.push(i);
    if(!signal&&!different&&x.holds===y.holds)stable.push(i);
    if(!x.holds&&y.holds)opened.push(i);
    if(x.holds&&!y.holds)lost.push(i);
  }
  const isolated=changed.includes(focus)&&stable.length===before.length-1;
  const complete=!unknown.length&&after.every(t=>t.holds);
  const local=isolated&&opened.includes(focus)&&indicators.includes(focus);
  return {focus,changed,indicators,stable,unknown,opened,lost,isolated,local,complete,
    ...!unknown.length&&typeof credit==='boolean'&&{consistent:complete===credit}};
}

// Only a visible sequence of two separate changes supports precedence.
// The first complete successor is kept apart from a subsequent reaction.
export function handover(states,valid){
  const accepted=states.filter(t=>t.arrived);
  if(!accepted.length)return;
  const first=accepted[0],last=accepted.at(-1);
  const reply=accepted.find(t=>t.consequence);
  const indicator=accepted.find(t=>t.indicator);
  const order=!reply?'no visible reply':reply.at===first.at?'simultaneous':'successive';
  return {arrival:first.at,response:reply?.at,indicator:indicator?.at,last:last.at,order,
    ...typeof valid==='boolean'&&{beforeReply:valid&&order==='no visible reply'}};
}

// Keep contrary observations instead of promoting the first rule that
// fits a successful turn. Only claims with a known, divergent outcome
// can discriminate timing. The caller scopes the record to a domain.
export class TimingStudy{
  constructor(){this.tests=[]}
  observe(events,settings){
    const r=checkpoints(events,settings);
    if(r.refutes.length||r.supports.length){
      this.tests.push(r);
      if(this.tests.length>128)this.tests.shift();
    }
    return r;
  }
  assessment(){
    const alternatives=['immediate','close','final'].map(when=>({
      when,confirmed:this.tests.filter(q=>q.supports.includes(when)).length,
      contradicted:this.tests.filter(q=>q.refutes.includes(when)).length
    }));
    const surviving=alternatives.filter(t=>!t.contradicted);
    return {alternatives,...surviving.length===1&&surviving[0].confirmed&&{supported:surviving[0].when}};
  }
}

// For a rectangular set of acceptable values, each contribution can
// occur once, but the event order need not be
// known. Extreme prefixes bound every permutation, even with opposite
// effects on multiple quantities. Crossing this bound is a possibility,
// not evidence that the excursion has actually occurred.
export function envelope(initial,changes,accept){
  const bounds=initial.map(x=>[x,x]),end=initial.slice();
  for(const delta of changes){
    if(delta.length!==initial.length||!delta.every(Number.isFinite))return;
    for(const [j,x]of delta.entries()){
      end[j]+=x;
      bounds[j][Number(x>0)]+=x;
    }
  }
  const close=accept(end);
  const all=accept(bounds.map(t=>t[0]))&&accept(bounds.map(t=>t[1]));
  return {end,bounds,close,all};
}

// Each local relation and the aggregate outcome have different evidence.
// A positive outcome may end the sequence before the last group is visible.
export function groupChecks(samples){
  const possible=new Set(['all','some','odd','once','persistent']);
  let stored=new Set(),checked=0,last;
  const events=[];
  for(const {groups,credit,focus} of samples){
    if(!groups||!groups.length||groups.some(g=>typeof g.holds!=='boolean'))continue;
    for(const g of groups)if(g.holds)stored.add(g.id);
    const k=groups.filter(g=>g.holds).length;
    const predictions={all:k===groups.length,some:k>0,odd:k%2===1,once:k===1,
      persistent:groups.every(g=>stored.has(g.id))};
    if(typeof credit==='boolean'){
      for(const op of possible)if(predictions[op]!==credit)possible.delete(op);
      checked++;
    }
    const comparison=last&&isolateGroup(last,groups,focus,credit);
    events.push({k,predictions,comparison,credit});
    last=groups;
  }
  return {possible:[...possible],checked,events};
}
