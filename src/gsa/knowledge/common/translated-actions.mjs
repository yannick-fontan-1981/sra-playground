import {move,sameCommand} from '../../factors/scene.mjs';
import {examples,read} from './scaled-registrations.mjs';
import {sites,matches,middle} from './correlated-sites.mjs';
import {insideGoal,identifyEffect,stateKey,update} from './measured-transformations.mjs';
import {support,itinerary} from './extent-routing.mjs';
import {generation} from './generation.mjs';

const present=menu=>menu.includes(6)&&menu.some(move);
export function perceive(s,menu,g,store){
  if(!present(menu))return;
  const display=examples(s,g);
  if(!display)return;
  const observed=sites(s,display,g);
  if(!observed)return;
  const geometry=support(s,display,observed,g);
  if(!geometry)return;
  const {body}=observed.role;
  const state={...body,origin:[body.x,body.y],free:0};
  const terms=store?.load()??new Map();
  if(!g.spend('links',terms.size+body.a*body.b)||!matches(s,observed.role,state))return;
  return {...geometry,...observed,display,state,terms,mode:'scripts',tried:new Set(),
    carried:terms.size,acquired:[],observed:display.grid.ink,refused:false,
    features:['aligned-scales','writable-support','mobile-pair','opening'],
    report:{relation:'registration',readings:[0],requirements:[1],
      witnesses:[middle(body).map(Math.floor)],maintain:false}};
}
export function reanchor(x,s,menu,cost){
  const g=generation(cost,'verify-representation');
  if(!present(menu)||!g.spend('comparisons',x.state.a*x.state.b+x.observed.length)||
    !matches(s,x.role,x.state)||String(read(s,x.display.grid))!==String(x.observed))
    x.failed='inconsistent-representation';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}
function project(x,plan,g,options){
  const chain=[];
  for(const v of plan.path){
    const {step,after,leg}=v;
    if(!g.spend('formed',1+(step.sign?.positions.length??0)))return;
    if(step.d)chain.push({command:{d:step.d},kind:step.kind,after});
    else{
      const {sign,kind}=step;
      const seq=options.reverseInscription?sign.positions.toReversed():sign.positions;
      for(const [i,slot]of seq.entries()){
        const command={d:6,p:x.display.grid.points[slot]};
        chain.push({command,slot,sign,law:kind,kind:i+1===seq.length?kind:'register',
          after:i+1===seq.length?after:undefined,leg});
      }
    }
  }
  return chain;
}
export function construct(x,r,ctx,allows,g,options,why){
  const {remaining,cost}=ctx;
  if(x.failed||cost.available<3){why.stop=x.failed??'insufficient-comparison';return}
  if(!allows('equivalence','quotient')||!allows('transcription','submit')){
    why.stop='no-transcription';return;
  }
  const settings={...options,uncoupledActions:options.uncoupledActions||!allows('transformation','recompose')};
  if(!x.chain?.length){
    const plan=itinerary(x,ctx,g,settings);
    why.program={stats:plan?.stats??null,kind:plan?.kind??null,carried:x.carried,acquired:x.acquired.slice(),
      forms:x.display.signs.map(t=>[t.signature,x.terms.get(t.signature)??null]),
      anticipated:plan?.path?.map(t=>[t.step.kind,t.step.d??t.step.sign.signature,t.leg??null])??null};
    if(!plan?.path?.length){why.stop=plan?.stop??'no-usable-script';return}
    x.chain=project(x,plan,g,options);
  }
  if(!x.chain?.length||x.chain.length>remaining||!g.spend('links',x.chain.length,1))return;
  const step=x.chain[0];
  if(step.kind==='experiment'&&(!cost.budget.investigations||!cost.budget.probes)){
    why.stop='no-remaining-experiment';return;
  }
  const steps=x.chain.map(v=>v.command);
  const finish=!!step.after&&insideGoal(step.after,x.role.destination);
  const expected={kind:step.kind,at:step.slot??null,form:step.sign?.signature??null,effect:step.law??null,
    next:step.after??null,leg:step.leg??null,remaining:steps.length,completion:finish};
  why.realized=expected;
  x.projection={step,expected,finish};
  return {ref:r.ref,scope:[r.id],steps,earliest:steps.length,effect:r.law.effect,
    ...options.privateScope&&{shared:1},
    basis:[{id:r.id,operation:'realize-conditional-change',remaining:r.law.missing,expected}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['unbound-symbol','incompatible-unit','blocked-approach'],
    terminal:finish,revalidated:!why.program};
}
export function anticipate(x,s,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(p.step.command,command)||!cost.assess(0,2+x.observed.length))return;
  const test=p.step.kind==='experiment';
  return {owned:true,command,test,inquiry:test,view:{change:p.finish?'credit':p.step.kind,
    expected:p.expected,rival:test?['extent','displacement','release','unidentified']:'no-corresponding-effect'}};
}

export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'measure-effect');
  function fail(stop){x.failed=stop;return {status:'contradicted',stop,work:g.stats}}
  const {step,finish}=x.projection;
  if(finish||!after||!g.spend('inspected',x.observed.length*2+x.state.a*x.state.b))return fail('missing-outcome');
  const now=read(after,x.display.grid);
  const delta=now.flatMap((v,i)=>v===x.observed[i]?[]:[i]);
  const still=matches(after,x.role,x.state);
  let receipt,replan=false;
  if(step.kind==='register'){
    if(!still)return fail('premature-change');
    if(!delta.length&&!x.refused&&!options.noRetry){
      x.refused=true;
      return {status:'contradicted',revision:'retry-once-after-silence',work:g.stats};
    }
    if(delta.length!==1||delta[0]!==step.slot)return fail('no-addressed-change');
  }else if(step.kind==='move'){
    if(delta.length||!g.spend('comparisons',step.after.a*step.after.b)||
       !matches(after,x.role,step.after))return fail('unexpected-displacement');
    x.state=step.after;
  }else{
    if(now.some(v=>v!==x.display.base))return fail('unfinished-registration');
    const found=identifyEffect(after,x,step.sign,g);
    if(!found)return fail('unidentified-effect');
    x.tried.add(step.sign.signature);
    receipt=update(x,step.sign,found,g);
    if(!receipt)return fail('unfunded-revision');
    replan=!step.after||stateKey(step.after)!==stateKey(found.state)||receipt.withdrawn!=null;
    x.state=found.state;
  }
  x.observed=now;
  x.refused=false;
  if(replan)x.chain=undefined;
  else x.chain.shift();
  return {status:replan&&step.after?'contradicted':step.kind==='experiment'?'measured':'confirmed',
    actual:{changed:delta,pose:x.state,...receipt&&{receipt}},replan,work:g.stats};
}
