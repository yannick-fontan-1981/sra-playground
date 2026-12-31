// A command can leave a role in the following observation even when
// its point has not changed colour. A cue, a selection and a successful
// transfer are three different claims.
import {contains,scan} from '../../factors/scene.mjs';
import {enclosed,ring} from './address-space.mjs';
import {measure,timed} from './address-effort.mjs';
import {directAccount} from './direct.mjs';
import {initialEffort} from './projects.mjs';

const at=(rows,[x,y])=>rows?.[y]?.[x];
const byTouch=(t,p)=>contains(t.bbox,p)&&t.a>=3&&t.b>=3&&!t.rectangular;
const same=(a,b)=>a.length===b.length&&a[0]?.length===b[0]?.length;
const profile=()=>({tested:0,applied:0,retained:0,exchanged:0,other:0,refused:0});

// Derive a local argument for a later operation. The candidate must
// acquire an enclosing boundary. Neither a fixed size, a colour nor an
// exact order of donors and recipients is part of the observation.
export function focus(previous,p,scene,cost,options={}){
  if(!p||!same(previous,scene.rows))return {lack:'missing-comparison'};
  const tone=at(scene.rows,p),old=at(previous,p);
  if(tone==null||old==null)return {lack:'lost-address'};
  if(!options.anyChange&&tone!==old)return {lack:'interior-changed'};
  if(options.pointOnly)return {holder:{p,tone}};
  if(!cost.assess(1,scene.objects.length))return {lack:'component-budget'};
  const objects=scene.objects.filter(t=>byTouch(t,p));
  const witnesses=[];
  for(const t of objects){
    if(!cost.assess(0,t.mask.length))return {lack:'comparison-budget'};
    const changed=t.mask.filter(([x,y])=>previous[t.y+y][t.x+x]!==t.color);
    if(!options.staticOnly&&!changed.length)continue;
    if(!options.allowMany&&t.copies!==1)continue;
    const whole=ring(t);
    if(options.rectangle&&!whole)continue;
    if(!options.rectangle&&!enclosed(t,p,cost,scene))continue;
    const frame=t.bbox.slice();
    witnesses.push({frame,tone,p,outline:t.color,copies:t.copies,area:t.area,whole,
      changed:changed.length,patch:changed.map(([x,y])=>[t.x+x,t.y+y,previous[t.y+y][t.x+x]])});
  }
  if(witnesses.length!==1)return {lack:witnesses.length?'ambiguous-enclosure':'no-enclosure'};
  const {patch,...holder}=witnesses[0];
  return {holder,patch};
}

export function projection(rows,h,p){
  if(!h||!p||at(rows,h.p)!==h.tone||at(rows,p)==null||at(rows,p)===h.tone)return;
  if(h.frame&&contains(h.frame,p))return;
  const before=at(rows,p);
  return {from:h.p,to:p,carried:h.tone,receiver:before,
    alternatives:{noDeposit:before,deposit:h.tone,retain:h.tone,exchange:before}};
}

function learn(preview,rows,cost,patch,prior){
  const {from,to,carried,receiver}=preview;
  const a=at(rows,from),b=at(rows,to);
  if(a==null||b==null||!cost.assess(1,4+(patch?.length??0)))return;
  const q=cost.q??directAccount({limit:1});
  const result=q.ask('evidence.counterexample',{
    'evidence.forecasts':[[carried,carried],[carried,receiver],[receiver,carried]],
    'evidence.return':[b,a],'evidence.measured':[0,1]
  },'retention-or-exchange').value;
  if(!result)return;
  const restored=patch?.filter(([x,y,c])=>rows[y]?.[x]===c).length;
  const applied=b===carried;
  prior.tested++;
  if(applied){
    prior.applied++;
    if(result[0]<0)prior.retained++;
    else if(result[1]<0)prior.exchanged++;
    else prior.other++;
  }else prior.refused++;
  return {from:a,to:b,restored,applied,
    rejected:result.flatMap((v,i)=>v>=0?[['retain','exchange','noDeposit'][i]]:[]),
    counts:{...prior}};
}

// U617 passive channel. Authorities and goals of the acting reader
// stay outside. Each forecast is conditional on a real second touch.
export function createBindingReader(options={}){
  let budget,counts,last,reading,actual,rows,cost,atStep;
  function boundary(change){
    if(!change||!budget)budget=initialEffort();
    counts=profile();atStep=0;
    last=reading=actual=rows=cost=undefined;
  }
  function consider({frame,menu,remaining}){
    cost=measure(budget,options);
    atStep++;
    rows=frame;
    reading=undefined;
    if(menu.includes(6)&&last?.holder&&last.budget===remaining+1&&
      last.observed.length===frame.length&&last.observed[0]?.length===frame[0]?.length&&
      cost.assess(0,frame.length*frame[0].length)&&
      frame.every((row,y)=>row.every((t,x)=>t===last.observed[y][x]))){
      const {holder}=last;
      const relation=!options.clearRelation&&counts.applied>0&&!counts.refused?
        counts.retained===counts.applied?'retain':
        counts.exchanged===counts.applied?'exchange':'deposit':'unresolved';
      reading={holder,relation,prior:{...counts}};
    }
    actual={remaining};
    options.trace?.({at:atStep,prepared:reading&&structuredClone(reading)});
  }
  function commit({command}){
    const forecast=projection(rows,reading?.holder,command.p);
    if(forecast){
      const {relation}=reading;
      if(relation==='retain')forecast.origin=forecast.carried;
      if(relation==='exchange')forecast.origin=forecast.receiver;
    }
    actual={...actual,command,forecast};
    return {at:atStep,cue:reading,forecast,cost:cost.report()};
  }
  function receive({frame,credit}){
    let result,next;
    const {forecast,command,remaining}=actual;
    if(!credit&&same(rows,frame)){
      if(forecast)result=learn(forecast,frame,cost,last?.patch,counts);
      if(command.p&&remaining>1){
        if(!options.anyChange&&at(rows,command.p)!==at(frame,command.p))
          next={lack:'interior-changed'};
        else{
          const scene=options.pointOnly?{rows:frame}:timed(options,'sensors',()=>scan(frame));
          next=focus(rows,command.p,scene,cost,options);
        }
      }
    }
    last=next?.holder?{...next,budget:remaining,observed:frame}:undefined;
    rows=actual=reading=undefined;
    return {at:atStep,credit,result,holder:next?.holder,lack:next?.lack,cost:cost.report()};
  }
  boundary();
  return {consider,commit,receive,boundary};
}
