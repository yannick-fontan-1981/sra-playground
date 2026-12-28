import {encoded,distinct,modulo,sorted} from './collections.mjs';
import {separation} from './opportunity.mjs';

function observed(value,labeled){
  if(!value||value.some(x=>!Number.isInteger(x)))return;
  if(value.length===1||value[0]===value[1])return encoded([value[0]]);
  return encoded(labeled?value:sorted(value));
}

// Predict first from two resolved observations and the contact alone.
// Later samples are consulted only after the diagnostic time is selected.
export function crossingLaws(a,b,at,{size,labeled=true}={}){
  if(!a||!b||a.length!==2||b.length!==2||a[0]===a[1]||b[0]===b[1]||
    ![...a,...b,at].every(Number.isSafeInteger))return;
  const step=x=>size?modulo(x,size):x;
  const velocity=b.map((x,i)=>x-a[i]);
  if(b.some((x,i)=>step(x+velocity[i])!==at))return;
  const predict=(law,t)=>{
    if(law==='fusion')return [at];
    if(law==='rideA'||law==='rideB')return [step(at+t*velocity[law==='rideA'?0:1])];
    const points=velocity.map(v=>step(at+(law==='reverse'?-1:1)*t*v));
    if(law==='exchange')points.reverse();
    return points[0]===points[1]?[points[0]]:points;
  };
  const signatures=new Set();
  const laws=['pass','exchange','fusion','reverse','rideA','rideB'].filter(h=>{
    const k=encoded(predict(h,1));
    if(signatures.has(k))return false;
    signatures.add(k);return true;
  });
  const key=(law,t)=>observed(predict(law,t),labeled);
  function select(ticks,live=laws){
    let best;
    for(const t of ticks){
      if(!Number.isSafeInteger(t)||t<=0)continue;
      const split=separation(live.map(h=>key(h,t)));
      if(split&&(!best||split>best.split||split===best.split&&t<best.t))
        best={t,split,alternatives:live.map(law=>({law,value:predict(law,t)}))};
    }
    return best;
  }
  function test(times,read,query){
    let live=laws.slice();
    const tested=[],unseen=new Set(times);
    for(;;){
      const experiment=select(unseen,live);
      if(!experiment)break;
      const {t}=experiment;unseen.delete(t);
      const actual=observed(read(t),labeled);
      if(!actual)continue;
      live=live.filter(h=>key(h,t)===actual);
      tested.push({...experiment,actual,live});
    }
    // Audit the remaining visible trajectory including times when all
    // hypotheses agreed. Agreement does not protect against refutation.
    const controls=[];
    for(const t of unseen){
      const actual=observed(read(t),labeled);
      if(!actual)continue;
      live=live.filter(h=>key(h,t)===actual);
      controls.push({t,actual,live});
    }
    const possible=distinct(live.map(h=>key(h,query)));
    return {tested,controls,live,contradiction:!live.length,
      answers:laws.map(law=>({law,value:predict(law,query)})),
      wanted:possible.length===1?JSON.parse(possible[0]):null};
  }
  return {predict,select,test,laws};
}

// A stable populated ring supplies an ordered support, not a clock.
// Learn the two labels and the mixed mark using only the preceding views.
export function crossingClaim(rows,choices,gap){
  if(!rows.length||rows.length>128)return [];
  const out=[];
  for(let i=2;i<gap;i++){
    const left=rows[i-2],right=rows[i-1],contact=rows[i];
    if(!left||!right||!contact)continue;
    const unique=(r,c)=>r.indexOf(c)>=0&&r.indexOf(c)===r.lastIndexOf(c);
    const ids=left.filter(c=>unique(left,c)&&unique(right,c)&&!contact.includes(c));
    for(let j=1;j<ids.length;j++)for(let k=0;k<j;k++){
      const labels=[ids[k],ids[j]];
      const points=r=>r&&labels.map(c=>r.indexOf(c));
      const a=points(left),b=points(right),size=left.length;
      const at=modulo(2*b[0]-a[0],size),mix=contact[at];
      if(mix==null||mix===-1||rows.slice(0,i).some(r=>r?.includes(mix)))continue;
      const model=crossingLaws(a,b,at,{size});
      if(!model)continue;
      const read=r=>{
        if(!r)return;
        if(labels.every(c=>unique(r,c)))return points(r);
        if(unique(r,mix)&&labels.every(c=>!r.includes(c)))return [r.indexOf(mix)];
      };
      const times=rows.flatMap((v,j)=>v&&j>i&&j!==gap?[j-i]:[]);
      const result=model.test(times,t=>read(rows[i+t]),gap-i);
      const options=result.answers.map(t=>({...t,choices:choices.flatMap((r,j)=>
        observed(read(r),true)===observed(t.value,true)?[j]:[])}));
      out.push({labels,at,mix,contact:i,size,a,b,...result,options});
    }
  }
  return out;
}
