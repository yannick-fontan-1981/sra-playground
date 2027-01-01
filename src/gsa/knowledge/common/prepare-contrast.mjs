// Two operators can produce the same reading. Their empirical promise
// is not the evidence needed to execute them. The latter comes from a
// search over facts available in the current observation.
import {resolveEffects} from './effect-methods.mjs';
import {generation} from './generation.mjs';

const fact=(role,subject)=>({type:'opportunity',role,subject});
const clause=(effect,where,inputs,observation,estimate=0)=>({
  output:'opportunity',roles:[effect],*offer(t,g){
    if(!g.spend('comparisons')||t.role!==effect||t.subject!==where)return;
    yield {requires:inputs.map(v=>fact(v,where)),estimate,observation:observation??null};
  }
});

function possibility(index,command,conditions,rate,present,future,price){
  const value=future*rate-price-present;
  // One geometric localization more for a contact in a tie.
  const estimate=Math.round((1-value)*1e6)*2+Number(command.d===6);
  return {index,command,conditions,rate,value,estimate};
}

export function prepareReading(e,menu,remaining,contact,means,cost,options){
  const g=generation(cost,'value-of-evidence');
  const subject=e.role;
  const room=remaining>=2&&cost.budget.investigations>0&&cost.budget.probes>0;
  const incomplete=e.absent.some(Boolean);
  const price=options.free?0:1/(remaining+1)**2;
  const prior=options.value!==false;
  const now=prior?contact.immediate:0;
  const after=prior?contact.after:1;
  const need=prior?incomplete&&contact.changed>0&&after>now:incomplete;
  const answer={work:g.stats,need,room,incomplete,now,after,price,options:[]};
  if(!incomplete||!room)return answer;
  const known=new Set();
  if(need)known.add('changeable');
  if(e.from.length===2&&e.now.length===2)known.add('paired');
  if(remaining>=2)known.add('spare-turn');
  if(cost.budget.investigations&&cost.budget.probes)known.add('available');
  const choices=answer.options;
  const priceOf=i=>options.method===false?1:means.rates[i].value;
  if(!g.spend('comparisons',e.markers.length+menu.length*2+8))return answer;
  const focus=e.markers.filter(Boolean);
  if(focus.length===1&&menu.includes(6)){
    known.add('reference');known.add('contact');
    choices.push(possibility(0,{d:6,p:focus[0]},['reference','contact'],priceOf(0),now,after,price));
  }
  if(menu.includes(5)){
    known.add('advance');known.add('interval');
    choices.push(possibility(1,{d:5},['advance','interval'],priceOf(1),now,after,price));
  }
  if(!g.spend('formed',choices.length,choices.length))return answer;
  const providers=[
    clause('distinguish',subject,['changeable','comparable','subsequent']),
    clause('subsequent',subject,['available','spare-turn']),
    clause('comparable',subject,['paired','new-observation']),
    clause('comparable',subject,['independent-witness','fixed-reference']),
    clause('new-observation',subject,['remote-report','trusted'])
  ];
  for(const method of choices)
    providers.push(clause('new-observation',subject,method.conditions,method.index,method.estimate));
  const eligible=choices.filter(v=>v.value>0);
  g.held(known.size+choices.length+providers.length);
  if(!need||!eligible.length)return answer;
  let selected;
  if(options.direct||options.method===false){
    if(!g.spend('comparisons',2*known.size+choices.length*4))return answer;
    if(known.has('changeable')&&known.has('available')&&known.has('spare-turn')&&known.has('paired')){
      const possible=eligible.filter(t=>t.conditions.every(k=>known.has(k)));
      if(options.firstTouch)possible.reverse();
      selected=possible.sort((a,b)=>a.estimate-b.estimate)[0];
      if(options.firstTouch)selected=possible.find(t=>!t.index)??selected;
    }
    answer.direct=true;
  }else{
    const {proof,selected:plan}=resolveEffects({goal:fact('distinguish',subject),providers,
      capacity:1,remaining,cost,keep:18,reverse:options.reverse,loose:options.flat,
      evident:t=>t.subject===subject&&known.has(t.role)});
    answer.composition={path:plan?.map(t=>t.effect.role)??[],tried:proof.queries.length,
      considered:proof.queries.find(q=>q.fact.role==='new-observation')?.feasible??0,
      work:proof.work,reason:proof.stop??null};
    const op=plan?.find(t=>t.effect.role==='new-observation')?.observation;
    selected=eligible.find(c=>c.index===op);
  }
  if(selected)answer.prepared=selected;
  return answer;
}
