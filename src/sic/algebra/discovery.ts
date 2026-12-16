import { add, diff, same, type XY } from '../access-terrain.ts';
import { shortestContinuation } from '../shortest-continuation.ts';
import { predictExperiment } from '../inner-voice-experiment-comparison.ts';
import { episodes } from './episodes.ts';
import { induce, predict, type Condition } from './conditions.ts';
import { chooseExperiment, reviewExperiment, type Experiment } from './experiment.ts';
import { contingentPlan } from './contingent.ts';
import { compose, type Transformation } from './transitions.ts';
import type { Fields } from './terms.ts';

type Control = { id:string; features:Fields };
type Observation = { id:string; from:XY; to:XY; source:string };
type Laboratory = { controls:Control[]; observations:Observation[] };
type Challenge = { start:XY; goal:XY; map:string[]; controls:Control[]; law:Condition };
const domain={scope:'lab',command:'activate',role:'cursor'};
const limits={nodes:256,pairs:66,maxColumns:8,maxFeatures:4};

export function infer({controls,observations}:Laboratory) {
  const memory=episodes(observations.map(({id,source,from,to},i)=>{
    const control=controls.find(c=>c.id===id);
    if(!control)throw Error('Unobserved control');
    return {...domain,source,revision:i+1,before:control.features,outcome:JSON.stringify(diff(to,from))};
  }));
  const fit=induce(memory,{...domain,asOf:observations.length},limits);
  if(fit.status!=='complete')return [];
  const width=Math.min(...fit.models.map(m=>m.keys.length));
  return fit.models.filter(m=>m.keys.length===width);
}

function forecast(models:Condition[],control:Control) {
  return predict(models,control.features).answers.map(a=>
    a.outcome===undefined?null:JSON.parse(String(a.outcome)) as XY);
}

export function verifiedTrial(plan:Experiment,after:string,from:XY,to:XY) {
  return reviewExperiment(plan,{source:plan.source,subject:plan.subject,input:plan.input,
    after,reading:diff(to,from)});
}

export function investigate(lab:Laboratory) {
  const {controls,observations}=lab;
  const used=controls.filter(c=>observations.some(o=>o.id===c.id));
  const free=controls.filter(c=>!used.includes(c));
  if (!free.length || observations.length>=12)return {kind:'stop'} as const;
  // Maximise the minimum Hamming distance, then the total. No target labels.
  const diversity=(c:Control)=>{
    const keys=Object.keys(c.features);
    const d=used.map(u=>keys.filter(k=>u.features[k]!==c.features[k]).length);
    return d.length ? Math.min(...d)*(1+d.length*keys.length)+d.reduce((a,b)=>a+b,0) : 0;
  };
  free.sort((a,b)=>diversity(b)-diversity(a));
  const models=infer(lab);
  const possible=free.map(c=>({id:c.id,answers:forecast(models,c)}));
  const keys=models.map(m=>m.keys);
  if(used.length<4)return {kind:'survey',id:free[0]!.id,keys} as const;
  if(!models.length)return {kind:'stop'} as const;
  if(models.length>1){
    const ids=models.map((_,i)=>i);
    const q={source:observations.at(-1)!.source,goal:'identify',models:ids,available:free.map(c=>c.id)};
    // One unconditional guess identifies one hypothesis. A one-step probe
    // identifies every hypothesis only if all its readings are distinct.
    const offers=possible.map(({id,answers})=>{
      const rows=answers.every(a=>a!==null)?answers:null;
      const projection=predictExperiment({...q,horizon:1},{action:id,effects:rows,readings:rows});
      return {projection,wins:projection?.groups?.length??0,cost:ids.length};
    });
    const plan=chooseExperiment({...q,remaining:1,common:{wins:1,cost:0}},offers);
    if(plan)return {kind:'experiment',id:plan.input,keys,plan} as const;
    // A partial split can be sufficient if every outcome admits another
    // affordable test. Refit from actual returns before taking a second step.
    if(possible.every(p=>p.answers.every(a=>a!==null))){
      const tree=contingentPlan({
        source:q.source, subject:q.goal, models:ids.map(String), start:0,
        key:String, available:()=>q.available,
        project:(_,model,input)=>{
          const delta=possible.find(p=>p.id===input)!.answers[Number(model)];
          if(delta)return {state:0,value:JSON.stringify(delta)};
        },
        achieved:(_,live)=>live.length===1,remaining:Math.min(12-observations.length,models.length-1),limit:4096,
      });
      if(tree?.status==='plan')return {kind:'contingent',id:tree.choice.input,keys,plan:tree.choice} as const;
    }
  }
  // Collect missing measurements instead of interpreting a missing value as a refutation.
  const gaps=possible.filter(p=>p.answers.includes(null));
  if(gaps.length)return {kind:'measure',id:gaps[0]!.id,keys} as const;
  if(models.length!==1)return {kind:'stop'} as const;
  // Lock the hypothesis before testing it on two withheld inputs. Prefer
  // different effects and retain at least one unused instance of each.
  const checks=possible.filter(p=>possible.some(other=>other!==p && same(p.answers[0]!,other.answers[0]!)));
  const first=checks[0], second=first && checks.find(c=>!same(c.answers[0]!,first.answers[0]!));
  if(!first || !second)return {kind:'stop'} as const;
  return {kind:'freeze',law:models[0]!,checks:[first,second].map(c=>({id:c.id,delta:c.answers[0]!}))} as const;
}

export function solveChallenge({start,goal,map,controls,law}:Challenge) {
  const moves=controls.flatMap(c=>{
    const a=predict([law],c.features).answers[0];
    if(!a?.sources || a.outcome===undefined)return [];
    const delta:XY=JSON.parse(String(a.outcome));
    return [{id:c.id,delta,sources:a.sources}];
  });
  const search=shortestContinuation<XY,typeof moves[number]>(start,{
    key:p=>p.join(),choices:()=>moves,project:(p,m)=>add(p,m.delta),
    assess:p=>map[p[1]]?.[p[0]]!=='.'?'reject':same(p,goal)?'goal':'continue',
  },{states:4096});
  if(!search.path)return {status:search.status};
  const ops=search.path.map<Transformation>(m=>({
    input:m.id,evidence:m.sources,when:{},preserve:[],
    effects:s=>[{x:Number(s.x)+m.delta[0],y:Number(s.y)+m.delta[1]}],
  }));
  return compose('challenge',{x:start[0],y:start[1]},ops,128);
}
