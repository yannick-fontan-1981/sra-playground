import {form,orient} from './orbits.mjs';

export function referenceSets(history){
  const last=history.at(-1);
  if(!last)return {phase:'prime',sets:{}};
  const selected=t=>t.chosen==null?[]:[t.chosen];
  const spared=t=>t.items.filter(x=>x!==t.chosen);
  return {phase:'update',sets:{recent:last.items,chosen:selected(last),residue:spared(last),
    cumulative:history.flatMap(spared),all:history.flatMap(t=>t.items)}};
}

export function referenceTest(history,items,view='identity'){
  const accepted=history.filter(Boolean);
  const {phase,sets}=referenceSets(accepted);
  const matches=(pool,x)=>x?.[view]!=null&&pool.some(t=>t[view]===x[view]);
  const laws=[];
  for(const [mode,pool]of Object.entries(sets)){
    let tests=0,failures=0;
    for(let j=1;j<accepted.length;j++){
      const y=accepted[j];
      if(y.chosen==null)continue;
      const prior=referenceSets(accepted.slice(0,j)).sets[mode];
      if(!y.items.some(item=>matches(prior,item)))continue;
      tests++;
      failures+=Number(!matches(prior,y.chosen));
    }
    const choices=items.flatMap((t,k)=>matches(pool,t)?[k]:[]);
    laws.push({mode,choices,tests,failures});
  }
  const supported=laws.filter(t=>t.tests>0&&!t.failures&&t.choices.length);
  const union=new Set(supported.flatMap(t=>t.choices));
  return {phase,laws,...union.size===1&&{unique:[...union][0]}};
}

// A shape with a gap is never identified by the dimensions alone.
export function maskOrbit(glyph){
  if(!glyph?.tokens||glyph.tokens.length!==glyph.a*glyph.b)return [];
  const mask={...glyph,tokens:glyph.tokens.map(x=>+(x>=0))};
  return [0,3,6,5,2,1,4,7].map(d=>form(orient(mask,d)));
}
export function countCounterparts(previous,options){
  const masks=previous.map(maskOrbit),forms=options.map(t=>maskOrbit(t)[0]);
  return [1,2,4,8].map(n=>{
    const set=new Set(masks.flatMap(t=>t.slice(0,n)));
    const matches=forms.flatMap((f,i)=>set.has(f)?[i]:[]);
    return {operations:n,matches,unique:matches.length===1?matches[0]:null};
  });
}

export function restoredSituation(proposal){
  const r=proposal?.restored;
  const scene=r?.field===true,reference=r?.prerequisite===true,action=r?.command===true;
  const budget=r?.available??null;
  const model=!!proposal?.forecast&&!proposal.conflicts&&proposal.tested>=2;
  return {scene,reference,action,budget,model,stable:scene&&reference&&action&&budget===true&&model};
}
export function reacquire(proposal,trace,remaining){
  const prior=restoredSituation(proposal);
  const extra=trace?.extra??0,price=trace?.outstanding??proposal.remaining;
  const cost=price==null?undefined:price+Number(!!trace?.rollback);
  const valid=prior.stable&&trace?.matches===true&&!trace.rollback&&cost!=null&&remaining!=null&&cost<=remaining;
  return {prior,extra,cost,reuse:valid,repeat:prior.scene&&prior.action&&!prior.model&&
    remaining!=null&&cost!=null&&remaining>cost};
}
