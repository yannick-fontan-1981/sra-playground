// Convert a prediction only when it constrains the predicate which actually
// appears in Forecaster.consider. An altered image need not be a response
// to a click. A moving object need not move toward the chosen destination.
import {move} from './scene.mjs';
export const useCounts=()=>Object.fromEntries('forecasts distinct focus translated answered opposite right wrong changed unforeseen claimed novel novelRight rescued priorCorrect alternatives contrasted priced influenced sensitive selected higher lower revision'.split(' ').map(k=>[k,0]));

export function consequenceOf(quantity,n,focus,command){
  if(!Number.isSafeInteger(n)||n<0||!focus)return;
  if(quantity==='shifts'){
    if(focus==='shifted')return n>0;
    if(focus==='group')return n>1;
    if(n===0&&['ahead','arrival','towards','contrary','offAxis'].includes(focus))return false;
  }
  if(quantity==='spread'){
    if(focus==='shifted')return n>0;
    if(focus==='group'&&n!==1)return n>1;
  }
  if(quantity==='distances'&&n>0&&focus==='shifted')return true;
  if(quantity==='central'&&focus==='region'&&(n>0||!move(command?.d)))return n>0;
  if(quantity==='perimeter'&&focus==='periphery')return n>0;
  if(quantity==='appearing'&&focus==='newParts')return n>0;
  if(quantity==='disappearing'&&focus==='missingParts')return n>0;
}

// The alternate order changes only the ranking, never the population,
// resources, command, or focus. Record when no opposite sign is possible.
export function bearing(option){
  const focus=option?.choice.forecast?.focus;
  if(!focus)return;
  const {quantity,projections,support}=option.match;
  const read=p=>consequenceOf(quantity,p.value,focus,option.command);
  const first=projections[0],claim=read(first);
  const opposite=claim==null?undefined:projections.findLast(p=>read(p)===!claim);
  const weight=support/(1+support);
  return {focus,claim,weight,basic:read({value:option.match.simple}),...opposite&&{opposite:opposite.value}};
}

function favor(b,invert){
  if(b?.claim==null)return 0;
  const positive=invert&&b.opposite!=null?!b.claim:b.claim;
  return (positive?1:-1)*b.weight;
}

// The cost window is inherited from the original probe competition. Split
// its information allowance symmetrically between the two proposed commands.
export function weighOptions(initial,rivals,tolerance=.08,options={}){
  const stays=bearing(initial);
  const trials=rivals.map(t=>({...t,reason:bearing(t.option)}));
  const decide=(active,invert)=>{
    let winner={option:initial,gain:0,reason:stays};
    for(const {option,net,reason}of trials){
      const adjustment=active?tolerance/2*(favor(reason,invert)-favor(stays,invert)):0;
      const gain=net+adjustment;
      if(gain>winner.gain)winner={option,gain,reason,adjustment};
    }
    return winner;
  };
  const prior=decide(false,false),normal=decide(true,false),reverse=decide(true,true);
  const selected=options.live?normal:prior;
  return {selected,prior,normal,reverse,
    compared:trials.length>0,priced:trials.some(t=>t.reason?.claim!=null||stays?.claim!=null),
    contrasted:trials.some(t=>t.reason?.opposite!=null||stays?.opposite!=null)};
}
export function creditDecision(stats,result,live){
  if(result.compared)stats.alternatives++;
  if(result.contrasted)stats.contrasted++;
  if(result.priced)stats.priced++;
  if(result.normal.option!==result.reverse.option)stats.sensitive++;
  if(result.normal.option!==result.prior.option){
    stats.influenced++;
    if(live)stats.selected++;
  }
}
export function creditClaim(stats,selected){
  stats.forecasts++;
  const b=selected.reason;
  if(!b)return;
  stats.focus++;
  if(selected.option.match.projections.length>1)stats.distinct++;
  if(b.claim==null)return;
  stats.translated++;
  if(b.opposite!=null)stats.opposite++;
  stats[b.claim?'higher':'lower']++;
  return {...b,adjustment:selected.adjustment??0};
}
export function checkClaim(stats,proof,readings,value){
  const expected=proof.contribution;
  if(!expected||typeof readings[expected.focus]!=='boolean')return;
  const observed=readings[expected.focus],right=expected.claim===observed;
  const same=proof.projections[0].value===value,newValue=!proof.values.includes(value);
  const basic=expected.basic;
  stats.answered++;stats[right?'right':'wrong']++;
  if(basic!=null){
    stats.claimed++;
    if(basic===observed)stats.priorCorrect++;
    if(right&&basic!==observed)stats.changed++;
    if(!right&&basic===observed)stats.revision++;
  }
  if(same&&!right)stats.unforeseen++;
  if(!same&&right)stats.rescued++;
  if(newValue){stats.novel++;if(right)stats.novelRight++}
  return {focus:expected.focus,observed,right,same};
}
