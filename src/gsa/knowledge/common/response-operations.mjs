// Provisional effects live on an observed population, independently of
// its placement, palette and number of members. Agreement of the remote
// readings is only one possible objective. A silent completion refutes it.
import {contrasts,repeatQuestion} from './conditional-influence.mjs';
import {coincide} from './effect-observation.mjs';
import {changedCells,populationReport} from './response-populations.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const toggle=(a,delta)=>a.map((v,i)=>delta.includes(i)?1-v:v);
const uniform=a=>a.every(t=>t===a[0]);
const signature=(input,output)=>input.join('')+'/'+output.join('');
const fields=m=>m.inputs.length+m.signals.length;

function read(view,repr,g){
  if(!g.spend('inspected',repr.at.length*5))return;
  const row=[];
  for(const [i,p]of repr.at.entries()){
    const t=view.label(p);
    if(!t||t.shape!==repr.shape||!coincide(t.p,repr.centers[i]))return;
    const k=repr.alphabet.indexOf(t.color);
    if(k<0)return;
    row.push(k);
  }
  return row;
}

export function inspectOperation(x,after,{command,prediction:a},cost,g){
  const m=x.law.matrix;
  const stop=reason=>({status:'unmeasured',stop:reason,revision:{formation:g.stats}});
  const input=read(after,m.controls,g),output=read(after,m.outputs,g);
  if(!input||!output)return stop('changed-population');
  if(!g.spend('comparisons',fields(m)*3))return stop('population-capacity');
  const delta=changedCells(m.signals,output),local=changedCells(m.inputs,input);
  const {index,changes}=a.operation;
  const updated=[];
  for(const alias of m.aliases){
    const other=read(after,alias,g);
    if(!other||!g.spend('comparisons',other.length*2)||
       !same(delta,changedCells(alias.signals,other)))return stop('readouts-separated');
    updated.push({...alias,signals:other});
  }
  const actual={input,output,delta,local};
  if(!same(local,[index]))return {status:'contradicted',actual,stop:'not-an-addressable-switch',
    revision:{formation:g.stats,expected:[index]}};
  const discovered=changes===null;
  const accepted=discovered||same(delta,changes);
  const revision={formation:g.stats,discovered,changes,received:delta,
    next:accepted?'reassess-reachable-alignments':'restrict-to-observed-context'};
  if(!accepted)m.failures++;
  const status=accepted?'confirmed':'contradicted';
  if(discovered&&a.continuation&&a.inquiry)m.test=a.continuation;
  delete m.repair;
  if(!accepted&&a.contrast&&x.options.repair){
    const risk=a.contrast.goal;
    const loss=delta.filter(i=>m.signals[i]===risk);
    if(loss.length){
      m.repair={index,input:m.inputs,output:m.signals,changes:delta,loss};
      revision.lost=loss;
    }
  }
  if(a.repair)revision.restored=accepted;
  if(!accepted&&x.options.withdrawAfterDenial)
    return {status,actual,revision,stop:'suspend-after-counterexample'};
  m.effects.push({index,changes:delta,input:m.inputs,output:m.signals,reply:output});
  m.inputs=input;m.signals=output;m.aliases=updated;
  if(uniform(output)&&!m.rejected.includes(output[0])){
    m.rejected.push(output[0]);
    revision.refuted=output[0];
  }
  populationReport(x,after,command);
  return {status,actual,revision};
}

// A single observed change can be transported as a defeasible hypothesis.
// Conflicting observations cancel transport, even if one was more recent.
function summarize(m,g){
  if(!g.spend('links',m.effects.length*(fields(m)+2)))return;
  const laws=m.addresses.map(()=>({local:new Map(),samples:0}));
  for(const e of m.effects){
    const h=laws[e.index],id=signature(e.input,e.output);
    const before=h.local.get(id);
    if(before&&!same(before,e.changes))return;
    h.local.set(id,e.changes);
    if(!h.samples)h.default=e.changes;
    else if(h.default&&!same(h.default,e.changes))delete h.default;
    h.samples++;
  }
  return laws;
}

function simulate(m,g,laws,cost,remaining,trace){
  if(!cost.budget.walks){g.cut('search-limit');return}
  cost.budget.walks--;
  const agenda=[{input:m.inputs,output:m.signals,path:[]}],seen=new Set();
  seen.add(signature(m.inputs,m.signals));
  const past=new Set(m.effects.map(v=>signature(v.input,v.output)));
  const goals=[];
  for(let j=0;j<agenda.length;j++){
    const {input,output,path}=agenda[j];
    if(path.length>=remaining||goals.length&&path.length>=goals[0].path.length)break;
    if(!cost.budget.search){g.cut('search-limit');break}
    cost.budget.search--;trace.expanded++;
    const here=signature(input,output);
    for(const [index,h]of laws.entries()){
      if(!g.spend('links',2+fields(m)*3))return;
      const mask=h.local.get(here)??h.default;
      if(!mask)continue;
      const left=toggle(input,[index]),right=toggle(output,mask);
      const key=signature(left,right);
      if(seen.has(key))continue;
      seen.add(key);
      const next={input:left,output:right,path:[...path,index]};
      if(uniform(right)&&!m.rejected.includes(right[0])&&!past.has(key)){
        if(!goals.some(t=>t.output[0]===right[0]))goals.push(next);
      }else agenda.push(next);
      g.held(agenda.length+seen.size+goals.length);
    }
  }
  trace.states=seen.size;
  return goals;
}

export function operations(x,r,menu,remaining,cost,result,g,trace){
  const m=x.law.matrix;
  const reject=reason=>{result.refusals.push({reason});return result};
  const laws=summarize(m,g);
  if(!laws||!menu.includes(6)||m.rejected.length===2)return reject('no-supported-influence');
  const here=signature(m.inputs,m.signals);
  const unseen=laws.flatMap((h,i)=>!h.samples?[i]:[]);
  trace.effectSet={observed:laws.map(h=>h.samples),unseen,rejected:m.rejected.slice()};
  const repair=m.repair;
  const plans=repair||x.options.noAlignment?[]:
    simulate(m,g,laws,cost,x.options.myopic?1:remaining,trace);
  if(!plans||g.stats.cuts.length)return reject('incalculable-influence');
  const uncertain=!plans.length;
  if(repair&&cost.budget.probes&&remaining&&g.spend('comparisons',fields(m)*2))
    plans.push({path:[repair.index]});
  else if(uncertain&&!unseen.length&&x.options.context)
    plans.push(...contrasts(m,laws,cost,x.options,g,trace,remaining));
  if(uncertain&&x.options.independentTrials&&!cost.budget.investigations)
    return reject('independent-trial-unfunded');
  if(uncertain&&!plans.length){
    if(!cost.budget.probes||!cost.budget.investigations)return reject('measurement-limit');
    if(x.options.noPopulationProbe||!unseen.length)return reject('no-new-intervention');
    for(const index of unseen)plans.push({path:[index]});
  }
  for(const {path,output,contrast}of plans){
    if(cost.available<=1||!g.spend('formed',path.length+fields(m)*2,1))break;
    const index=path[0],h=laws[index],changes=repair?.changes??h.local.get(here)??h.default??null;
    const steps=path.map(i=>({d:6,p:m.addresses[i]}));
    const operation={index,changes,input:toggle(m.inputs,[index]),output:changes?toggle(m.signals,changes):null,
      intended:output?.[0]??null,path};
    const continuation=uncertain&&!contrast&&!repair&&x.options.context&&m.rejected.length===1&&
      repeatQuestion(m.rejected,m.outputs.centers.length);
    const a={mode:'operation',operation,probe:uncertain,inquiry:uncertain&&(!contrast&&!repair||!!x.options.independentTrials),
      ...repair&&{repair},
      ...contrast&&{contrast},...continuation&&{continuation},
      from:m.addresses[index],destination:m.outputs.centers,after:1,
      alternative:['address-only','context-dependent','changed-representation']};
    const signal=repair?'restore-measured-context':contrast?'retest-in-other-context':uncertain?'measure-other-control':'apply-influence';
    result.offers.push({ref:r.ref,scope:[r.id],effect:r.law.effect,steps,
      basis:[{id:r.id,observed:m.effects.length,signal,from:a.from,to:a.destination,
        suppliedBy:'paired-interventions'}],done:[[]],earliest:1,exposure:contrast&&!x.options.noNovelty?
        2*m.inputs.length+1-contrast.novelty-contrast.context:uncertain?1:0,
      sideEffects:['nonlinear-response','goal-hypothetical'],info:[],uses:a});
    x.projections.push({command:steps[0],prediction:a,signal});
    g.held(laws.length+m.effects.length+x.projections.length+plans.length);
  }
  g.stats.frontier=result.offers.length;
  return result;
}

export function verifyOperation(p,w){
  const a=p.uses,v=a.operation;
  if(!v||w?.mode!=='operation'||!Array.isArray(v.path)||v.path.length!==p.steps.length||
     v.path[0]!==v.index||!v.path.every((i,k)=>Number.isInteger(i)&&i>=0&&i<w.addresses.length&&
     p.steps[k].d===6&&coincide(p.steps[k].p,w.addresses[i])))return false;
  if(!coincide(a.from,w.addresses[v.index])||!same(v.input,toggle(w.inputs,[v.index]))||
     a.destination.length!==w.readouts.length||!w.readouts.every((t,i)=>coincide(a.destination[i],t)))return false;
  if(a.repair){
    const t=w.history.at(-1);
    return a.probe&&v.path.length===1&&v.index===t.index&&v.intended===null&&
      same(t.reply,w.states)&&same(v.changes,t.changes)&&same(v.input,t.input)&&same(v.output,t.output)&&
      w.rejected.length===1&&t.changes.some(j=>t.output[j]!==w.rejected[0]);
  }
  if(a.contrast){
    const prior=w.history.filter(e=>e.index===v.index);
    if(!a.probe||!prior.length||!Array.isArray(v.changes)||!Array.isArray(v.output)||
       !prior.every(e=>same(e.changes,v.changes))||!same(v.output,toggle(w.states,v.changes)))return false;
    const {goal,open}=a.contrast;
    return v.path.length===1&&v.intended===null&&w.rejected.length===1&&goal===1-w.rejected[0]&&
      same(open,w.states.flatMap((v,i)=>v===goal?[]:[i]))&&open.length>0&&open.length<w.states.length&&
      !w.history.some(e=>same(e.input,v.input))&&v.changes.every(j=>w.states[j]!==goal);
  }
  if(a.probe)return a.inquiry&&v.changes===null&&v.output===null&&v.path.length===1&&
    v.intended===null&&!w.history.some(e=>e.index===v.index);
  if(a.inquiry||!Array.isArray(v.changes)||!Array.isArray(v.output)||
     ![0,1].includes(v.intended)||w.rejected.includes(v.intended))return false;
  // Rebuild the prediction independently from the observed effects. Never
  // accept a well-formed sequence merely because the control points agree.
  let left=w.inputs,right=w.states;
  for(const [j,index]of v.path.entries()){
    const prior=w.history.filter(e=>e.index===index);
    const exact=prior.filter(e=>same(e.input,left)&&same(e.output,right));
    const scope=exact.length?exact:prior;
    if(!scope.length||scope.some(e=>!same(e.changes,scope[0].changes)))return false;
    left=toggle(left,[index]);
    right=toggle(right,scope[0].changes);
    if(j===0&&(!same(v.changes,scope[0].changes)||!same(v.output,right)))return false;
  }
  return uniform(right)&&right[0]===v.intended;
}
