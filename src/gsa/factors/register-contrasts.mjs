import {play,copy,stamp,success,tick,impressions} from './instructions.mjs';
import {editWord,permutations} from './programs.mjs';
import {cards} from './actor-registers.mjs';
import {varySequence,orderWitnesses} from './ordered-interventions.mjs';

export const conclusion=s=>success(s)?'credit':s.p[0]<0?'loss':stamp(s);
export function* turnVariants(field,state){
  const actors=state.p.flatMap((p,i)=>i&&p>=0?[i]:[]);
  for(const order of permutations(actors))yield tick(field,state,order);
}
// Branch on possible execution orders. Keep states only until the
// next observation. A resource limit cannot turn a tie into certainty.
export function forecastTurns(field,start,horizon,limit=2048){
  let states=[start];
  const path=[];
  for(let turn=0;turn<horizon;turn++){
    const next=new Map();
    for(const s of states){
      for(const n of turnVariants(field,s)){
        if(--limit<0)return {path,truncated:true};
        next.set(conclusion(n),n);
      }
    }
    path.push([...next.keys()].sort());
    states=[...next.values()].filter(s=>s.p[0]>=0&&!success(s));
    if(!states.length)break;
  }
  return {path,truncated:false};
}
export const programState=(s,word)=>{
  const n=copy(s);n.word=word;n.h[0]=word.length;return n;
};
export function programmeControls(field,state,horizon){
  const old=state.word.slice(0,state.h[0]);
  const reference=forecastTurns(field,state,horizon);
  const trials=[];
  // Keep physical omissions at their own address. Editing to the
  // same final string through another address would lose this test.
  for(const {kind,at,to,values:word}of varySequence(old)){
    const edits=kind==='omit'?[{remove:at}]:editWord(old,word);
    if(edits.some(t=>t.add!=null&&!field.alphabet.includes(t.add)))continue;
    const variant=programState(state,word);
    const experiment=forecastTurns(field,variant,horizon);
    const a=copy(state),b=copy(variant);
    play(field,a,0);play(field,b,0);
    const travel=a.p.join()!==b.p.join(),contact=a.h.slice(1).join()!==b.h.slice(1).join();
    trials.push({kind,at,to,word,edits,travel,contact,...experiment});
  }
  return {horizon,reference,trials};
}
export function announcedMotion(field,state,scene){
  const events=[];
  play(field,copy(state),0,t=>events.push(t));
  const entries=cards(scene,field);
  return {events,points:entries.map(t=>t.p)};
}
export function readMotion(field,trace,film,credit){
  const samples=new Map();
  const compatible=(state,rows)=>{
    if(!samples.has(state))samples.set(state,impressions(field,state));
    let visible=0;
    for(const {point:[x,y],c}of samples.get(state)){
      const actual=rows[y]?.[x];
      if(actual==null)continue;
      if(actual!==c)return false;
      visible++;
    }
    return visible?true:undefined;
  };
  const frames=credit?film?.slice(0,-1):film;
  return orderWitnesses(trace.events,frames??[],compatible,(a,b)=>stamp(a)===stamp(b));
}

// Change the programme at a known editable site, never during
// execution. Share this constructor across distinct investigations.
export function plannedWord(field,state,word,horizon){
  const edits=editWord(state.word.slice(0,state.h[0]),word);
  if(!word.length||word.length>field.capacity||edits.some(t=>t.add!=null&&!field.alphabet.includes(t.add)))return;
  return {edits,word,...forecastTurns(field,programState(state,word),horizon)};
}
export function landingTests(field,state,{word,contacts}){
  const tests=[];
  for(const end of contacts){
    if(!end.absorbed)continue;
    const first=contacts.find(t=>t.i===end.i&&t.index<end.index&&!t.absorbed&&
      word[t.index]===word[end.index]&&t.landing===end.p);
    if(!first)continue;
    const prefix=plannedWord(field,state,word.slice(0,first.index+1),1);
    const unchanged=word.map((c,j)=>j>first.index&&j<end.index?word[first.index]:c);
    const repeated=plannedWord(field,state,unchanged,1);
    if(!prefix||!repeated||prefix.truncated||repeated.truncated)continue;
    const without=forecastTurns({...field,risks:new Set()},state,1);
    tests.push({first,end,prefix,repeated,without});
  }
  return tests;
}
