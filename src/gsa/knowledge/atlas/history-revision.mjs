// The same short context can have opposite measured effects. Keep
// the irreversible observations, reopen the scope of their explanation.
// Strings here encode only relative roles, never coordinates or actions.
import {test,weigh} from './history-selection.mjs';

const unpack=w=>Array.from(w,Number);
const label=w=>parseInt('1'+w,3);
const fits=(word,trials)=>trials.endsWith(word)&&!trials.slice(0,-1).includes(word);

// A completed segment constrains its own possible triggers. We do not
// require a shortest suffix to be true. A longer rival can survive.
export function explanations(trials,limit){
  const out=[];
  for(let i=1;i<=Math.min(limit,trials.length);i++){
    const s=trials.slice(-i);
    if(s.includes('2')&&fits(s,trials))out.push(s);
  }
  return out;
}

function infer(times,values,cost){
  if(!cost.assess(1,times.length**2)||!cost.test(times.length))return;
  const term='reasoning.induction.period';
  if(cost.q)return cost.q.ask(term,{[term+'#moments']:times,[term+'#signal']:values},
    'repeating-conditions-of-motion').value;
  if(times.length>512||times.at(-1)-times[0]>2048)return;
  for(let p=1;p<=times.at(-1)-times[0];p++){
    let repeat=false,conflict=false;
    for(let i=0;i<times.length;i++)for(let j=0;j<i;j++){
      if((times[i]-times[j])%p)continue;
      if(values[i]!==values[j]){conflict=true;break}
      repeat=true;
    }
    if(repeat&&!conflict)return p;
  }
  return 0;
}

// A longer exploration before a movement can leave a different
// shortest explanation. Compare whole sets of supported triggers
// before deciding that these observations have different meanings.
function cover(prior,cost){
  const words=[...new Set(prior.flatMap(t=>t.candidates))].sort((a,b)=>a.length-b.length||a.localeCompare(b));
  const concepts=[];
  for(const word of words){
    const supported=prior.flatMap((p,i)=>p.candidates.includes(word)?[i]:[]);
    if(!concepts.some(c=>c.supported.join()===supported.join()))concepts.push({word,supported});
  }
  const objects=concepts.filter(a=>!concepts.some(b=>b!==a&&a.supported.every(k=>b.supported.includes(k))));
  const effects=objects.map(v=>v.supported),indices=prior.map((_,i)=>i);
  const n=2**effects.length;
  if(n+9>cost.available||effects.flat().length>500)return;
  if(!cost.assess(n,n*effects.flat().length)||!cost.test(n*indices.length))return;
  let covers;
  if(cost.q){
    const term='reasoning.abduction.parsimonious';
    covers=cost.q.ask(term,{[term+'#effects']:effects,
      [term+'#symptoms']:indices,[term+'#forbidden']:[]},'common-trigger').value;
  }else{
    covers=[];
    for(let mask=0;mask<n;mask++){
      const included=effects.flatMap((_,i)=>mask>>i&1?[i]:[]);
      if(indices.every(v=>included.some(i=>effects[i].includes(v))))covers.push(included);
    }
  }
  if(!covers?.length)return;
  const size=v=>v.reduce((a,i)=>a+objects[i].word.length,0);
  const best=covers.sort((a,b)=>a.length-b.length||size(a)-size(b)||a.join().localeCompare(b.join()))[0];
  const assignment=indices.map(i=>objects[best.find(j=>effects[j].includes(i))].word);
  return {assignment,offers:objects,used:best};
}

function intersect(group,current){
  if(!group.length)return [];
  return group[0].candidates.filter(word=>!current.includes(word)&&
    group.every(t=>t.candidates.includes(word)));
}

function unrestricted(words,current){
  return words.filter(word=>!current.includes(word));
}

// Charge every generated hypothesis before expanding the vocabulary.
// A missing fit alone never establishes that the history must be longer.
function advance(width,current,cost){
  const count=2**width;
  if(count+6>cost.available||!cost.assess(count,width*count)||!cost.test(count*width))return;
  const words=[];
  for(let j=1;j<count;j++){
    const word=j.toString(2).padStart(width,'0').replace(/[01]/g,c=>c==='0'?'1':'2');
    if(!current.includes(word))words.push(word);
  }
  return words;
}

export function reinterpret(options,depth){
  if(!options.enumerateHistory||options.historyBank?.length)throw Error('A fresh role grammar is required');
  let active=false,failed,base,expanded,segment='',ordinal=0,tick=0,phaseStart=0;
  const prior=[];
  let cached;
  const onset=()=>options.countCommands?phaseStart:ordinal;

  function family(prefix,cost){
    const size=prior.length;
    if(!cost.assess(1,size*size+prefix.length)||!cost.test(size+prefix.length))
      return {lack:'scope-budget'};
    let available=unrestricted(base,prefix);
    const shared=intersect(prior,prefix);
    if(shared.length&&!options.forgetSuccess&&!options.lastOnly)
      return {words:shared,mode:'universal',peers:size};
    if(!options.noPhase&&size){
      if(!cached){
        const times=prior.map(e=>e.when);
        const fit=!options.separate&&size>2&&!options.lastOnly?cover(prior,cost):undefined;
        const signal=prior.map((e,i)=>label(fit?.assignment[i]??e.candidates[0]));
        const period=options.lastOnly?0:infer(times,signal,cost);
        if(period==null)return {lack:'no-clock-inference'};
        cached={times,signal,period,...fit&&{fit}};
      }
      const {times,signal,period}=cached;
      const when=onset();
      const trial=!period&&!options.onlyRepeated&&size>1;
      const cycle=period||(trial?when:0);
      const peers=options.lastOnly?prior.slice(-1):cycle?
        prior.filter(t=>(when-t.when)%cycle===0):[];
      const words=intersect(peers,prefix);
      if(words.length)return {words,period,when,cycle,peers:peers.length,signal,times,...cached.fit&&{fit:cached.fit},
        mode:options.lastOnly?'recent':period?'recurrent':'provisional'};
      // An unoccupied phase or a failed forecast requires another
      // measurement. A contradicted prediction is not an impossible move.
      if(available.length)return {words:available,mode:'reopen',period,cycle,when,signal,times};
    }
    if(options.forgetSuccess&&available.length)return {words:available,mode:'reopen'};
    if(options.noPhase&&size&&!options.forgetSuccess)return {lack:'no-stationary-trigger'};
    if(!options.noSpan){
      if(!expanded)expanded=advance(depth+1,prefix,cost);
      if(!expanded)return {lack:'growth-budget'};
      const words=unrestricted(expanded,prefix);
      if(words.length)return {words,mode:'longer',width:depth+1};
    }
    return {lack:'unexplained-response'};
  }

  function proposal(prefix,count,left,cost){
    if(failed)return {lack:failed};
    if(prefix.join('')!==segment)return {lack:'address-discontinuity'};
    const f=family(segment,cost);
    if(f.lack)return f;
    const {words,...scope}=f;
    const method=options.historyChoice??'protect';
    const p=weigh(words.map(unpack),prefix,count,left,cost,method==='protect'&&cost.available<17?'protectOne':method);
    if(p.lack)return p;
    return {...p,scope,rankedAsStationary:true,
      experiment:scope.mode==='provisional'&&p.forecast.some(Boolean)};
  }

  function measure(choice,role,effect,cost,verdict){
    if(failed)return;
    if(!base){
      if(!choice?.live?.length){failed='missing-start';return}
      base=choice.live.map(t=>t.join(''));
    }
    const first=!active&&verdict?.uncovered;
    if(first)active=true;
    let rejected;
    if(active&&!first){
      const r=test(choice.forecast,effect,cost);
      if(!r){failed='unmeasured-revision';return {lack:failed}}
      rejected=r.flatMap((t,i)=>t>=0?[i]:[]);
    }
    tick++;segment+=role;
    if(effect){
      const cap=depth+Number(!options.noSpan);
      if(!cost.test(Math.min(segment.length,cap))||!cost.assess(0,segment.length*cap)){
        failed='unpaid-history';return {lack:failed};
      }
      const candidates=explanations(segment,cap);
      if(!candidates.length){failed='no-local-response';return {lack:failed}}
      prior.push({when:onset(),candidates});
      cached=undefined;
      ordinal++;phaseStart=tick;segment='';
    }
    if(active)return {status:first?'reopened':'evaluated',ordinal,tick,rejected,
      ...effect&&{supported:prior.at(-1).candidates.slice()}};
  }
  return {proposal,measure,get active(){return active},interrupt(){failed='unmeasured-interval'}};
}
