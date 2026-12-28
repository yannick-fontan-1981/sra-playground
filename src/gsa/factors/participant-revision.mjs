// Compare a change of response, a local refusal and a variation in
// the activation rule. Check the whole previously verified prefix
// including changes of recipient before keeping a new explanation.
import {reviewModels} from './widen.mjs';
import {unit} from './scene.mjs';
import {compileField} from './role-field.mjs';
import {sameSequence} from './collections.mjs';

const equal=(a,b)=>a.mode===b.mode&&sameSequence(a.places,b.places);
function revised(ctx,patch,input){
  const {field,state}=ctx,axis=Number(unit[input][1]!==0);
  const signs=ctx.signs.map(p=>p.slice()),forbidden=new Set(ctx.forbidden);
  const laws=(ctx.laws??[]).slice();
  for(const [name,choice] of Object.entries(patch)){
    const i=Number(name.slice(1));
    if(name[0]==='g')laws[i]=choice;
    if(name[0]==='r'){
      if(choice==='reverse')signs[i][axis]*=-1;
      else forbidden.add(i+'/'+state.places[i]+'/'+input);
    }
    if(name==='frame')for(const k of field.groups[state.mode])signs[k][axis]*=-1;
  }
  const domain=compileField(field,signs,ctx.goals,{...ctx,forbidden,laws});
  return {domain,signs,forbidden,laws};
}
export function repairMotion(ctx,input,read){
  const {field,state}=ctx,prior=ctx.history??[],members=field.groups[state.mode];
  const seed=revised(ctx,{},input).domain;
  const projected=members.map(i=>seed.steps[i][input][state.places[i]]);
  const axes=members.map(i=>({key:'r'+i,values:['reverse','refused']}));
  if(members.length>1)axes.push({key:'frame',values:['reverse']});
  for(const [i,t] of field.linked.entries()){
    if(!t.targets.some(k=>projected.includes(k.site)))continue;
    axes.push({key:'g'+i,values:[
      ...['some','all','once','odd','constant'].map(op=>({op})),
      {op:'some',targets:t.targets.map(q=>({...q,when:false}))},
      ...field.groups.map(participants=>({op:'some',participants}))]});
  }
  const record={from:state,op:{input}};
  const history=[record,...prior];
  const {accepted,stats}=reviewModels({seeds:[{}],alternatives:()=>axes,
    history:history.map(input=>({input})),initial:patch=>revised(ctx,patch,input),
    transition:(m,event)=>{
      const next=m.domain.shift(event.from,event.op)??event.from;
      return {...m,next,...event===record&&{corrected:next}};
    },
    compare:(m,{input:event})=>event===record?read(m.next):equal(m.next,event.to),
    // A failed partial check must never certify a model.
    work:4096,limit:64,keep:12,depth:3});
  const price=({patch})=>Object.entries(patch).reduce((n,[k,v])=>n+
    (k==='frame'?members.length:k[0]==='g'?1.5:v==='refused'?1.25:1),0);
  const selected=accepted.sort((a,b)=>price(a)-price(b))[0];
  if(!selected)return;
  const {corrected:to,signs,laws,forbidden}=selected.state;
  return {state:to,signs,laws,forbidden,revision:{assignments:selected.patch,
    alternatives:accepted.length,replayed:prior.length,tested:stats.tested,cut:stats.cut}};
}
