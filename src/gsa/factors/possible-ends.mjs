// A priori hypotheses of immediate sufficiency. Enumerate in the
// absence of a scene, action vocabulary, preferred outcome or reward.
// The compiler deals with two anonymous properties. All sensory
// bindings and their symmetry partners are considered after freezing.
import {imagine,obligations,namePossibility} from './possibilities.mjs';

export function jointCriteria(options={width:2,memory:2,weight:7}){
  const space=imagine(options);
  if(space.cut||space.width!==2)throw Error('Incomplete pair grammar');
  const seen=new Set(),rules=[];
  for(const {t,variable} of space.book){
    if(!variable)continue;
    const {options:choices}=obligations(t,space.width);
    if(choices.length!==1)continue;
    // This arm tests one sufficient clause at a time.
    // Purely retrospective properties cannot discriminate a new input.
    for(const row of choices){
      if(!row.some(r=>!r.ago)||!row.some(r=>r.letter===1)||!row.some(r=>r.letter===0))continue;
      const identity=flip=>row.map(({letter,ago,holds})=>[ago,letter^flip,+holds].join('/')).sort().join('|');
      const canonical=[identity(0),identity(1)].sort()[0];
      if(seen.has(canonical))continue;
      seen.add(canonical);
      rules.push({condition:namePossibility(t),letters:row,lag:Math.max(...row.map(r=>r.ago))});
    }
  }
  return rules;
}
const prior=jointCriteria();
// Evidence for rejection is local to the episode. An unobserved
// variable, including one outside the scope of a control, has no bit.
// A screen replacement after credit is never read as an intermediate
// effect. Undo is not licensed to duplicate a past trial.
const valid=x=>typeof x==='boolean';
const empty=()=>[0n,0n];
const token=(slot,lag)=>slot+'/'+lag;
function pastEntry(memory,k,v){
  if(!memory.has(k))memory.set(k,empty());
  return memory.get(k)[+v];
}
export class PossibleEnds{
  constructor(names,rules=prior){
    if(new Set(names).size!==names.length)throw Error('Duplicate property');
    this.names=names.slice();
    this.rules=rules;
    this.lag=Math.max(0,...rules.map(t=>t.lag));
    this.past=[];this.cases=[];this.masks=new Map();
  }
  interrupt(){this.past=[]}
  observe(facts,ref,proof,credit=false){
    const values=this.names.map(k=>facts?.[k]??null);
    let receipt;
    if(proof){
      const measured=proof.requirements.map(({feature,ago,holds})=>{
        const sample=ago?this.past[ago-1]?.values[this.names.indexOf(feature)]:facts?.[feature];
        return valid(sample)?sample===holds:null;
      });
      const realized=measured.includes(false)?false:measured.includes(null)?null:true;
      receipt={credit,realized,refuted:!credit&&realized===true};
    }
    if(!facts||credit){this.interrupt();return receipt}
    const now={values,ref};
    this.record([now,...this.past],ref);
    this.past.unshift(now);this.past.length=Math.min(this.lag,this.past.length);
    return receipt;
  }
  record(history,ref){
    const bit=1n<<BigInt(this.cases.length);
    this.cases.push(ref);
    for(const [ago,t] of history.entries()){
      for(const [i,v] of t.values.entries()){
        if(!valid(v))continue;
        const k=token(i,ago);
        if(!this.masks.has(k))this.masks.set(k,empty());
        this.masks.get(k)[+v]|=bit;
      }
    }
  }
  // Any observed non-credit with all literals true falsifies sufficiency.
  // Every one-literal relaxation must have failed at least once. Demand an
  // actual contrary value for the omitted literal, never a missing sensor.
  frontier(context=this.past){
    const applicable=[];
    const n=this.names.length;
    for(const r of this.rules){
      if(r.lag>context.length)continue;
      for(let a=0;a<n;a++)for(let b=0;b<n;b++){
        if(a===b)continue;
        const terms=r.letters.map(({letter,ago,holds})=>({i:letter?b:a,ago,holds}));
        if(terms.some(({i,ago,holds})=>ago&&context[ago-1].values[i]!==holds))continue;
        const masks=terms.map(({i,ago,holds})=>pastEntry(this.masks,token(i,ago),holds));
        if(masks.some(t=>!t)||masks.reduce((u,v)=>u&v))continue;
        const witnesses=[];
        for(const [j,{i,ago,holds}] of terms.entries()){
          let v=pastEntry(this.masks,token(i,ago),!holds);
          for(let k=0;k<masks.length&&v;k++)if(k!==j)v&=masks[k];
          if(!v)break;
          witnesses.push(this.cases[v.toString(2).length-1]);
        }
        if(witnesses.length!==terms.length)continue;
        applicable.push({terms,witnesses,condition:r.condition,variables:[this.names[a],this.names[b]]});
      }
    }
    return applicable;
  }
  question(frontier,probabilities,context=this.past){
    let best;
    for(const {terms,witnesses,condition,variables} of frontier){
      let risk=0;
      for(const t of terms){
        if(t.ago)continue;
        const p=probabilities[this.names[t.i]];
        if(!Number.isFinite(p)||p<0||p>1){risk=1;break}
        risk+=t.holds?1-p:p;
      }
      // Sum failure estimates conservatively. Do not multiply forecast
      // probabilities as though effects were independent or calibrated.
      if(risk>=.5)continue;
      const value=(1-risk)/terms.length;
      if(best&&best.value>=value)continue;
      best={condition,variables,requirements:terms.map(({i,ago,holds})=>({feature:this.names[i],ago,holds})),
        witnesses,history:context.map(t=>t.ref),risk,value};
    }
    return best;
  }
}

// Ask a question only at a repeated, uncommitted decision. A previously
// computed action remains a candidate. All alternatives are already
// licensed and scored by their own contributors.
export function discriminateChoice(ledger,ranked,usual,identify,tried,forecast){
  if(!usual||usual.route?.length||!tried(usual)||ledger.cases.length<2)return;
  const seen=new Set([identify(usual)]),others=[];
  for(const a of ranked){
    if(others.length>=12)break;
    if(seen.has(identify(a))||tried(a)||a.route?.length||a.utility<-.8||!Number.isFinite(a.utility))continue;
    others.push(a);seen.add(identify(a));
  }
  if(!others.length)return;
  const probes=ledger.frontier();
  if(!probes.length)return;
  const old=ledger.question(probes,forecast(usual));
  let answer;
  for(const choice of others){
    const trial=ledger.question(probes,forecast(choice));
    if(!trial||trial.value<=(old?.value??0)||trial.value<=(answer?.proof.value??0))continue;
    const proof={...trial,alternative:old?.value??0,offered:others.length,active:probes.length,
      rival:'these effects can co-occur without immediate progress'};
    answer={choice,proof};
  }
  return answer;
}
