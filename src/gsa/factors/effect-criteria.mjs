// A successful effect and an earlier, ordinary use can share almost
// every description. Learn only conjunctions that distinguish the two.
// No inventory of possible conjunctions and no decision by a game label.
export const criterionLimits=Object.freeze({literals:3,positiveTerms:64,hypotheses:32,
  refinements:1024,episodeUses:160,episodes:12,representatives:128});
export const sources=['role','delta','relation'];
export function tokens(description,axes=sources){
  if(!description||!axes.every(k=>Array.isArray(description[k])))return;
  return new Set(axes.flatMap(k=>description[k].map(value=>k+'/'+value)));
}

export function criteria(episodes,{axes=sources,literals=criterionLimits.literals}={}){
  if(!Number.isInteger(literals)||literals<1||literals>criterionLimits.literals)
    throw RangeError('Invalid clause length');
  const log={episodes:0,other:0,features:0,refinements:0,cut:false,ambiguous:false};
  const rules=[];
  const answer={axes,rules,log};
  const interrupted=()=>{log.cut=true;return answer};
  const history=episodes.slice(-criterionLimits.episodes);
  if(!history.length)return answer;
  const positive=[],other=[];
  for(const e of history){
    const yes=tokens(e.positive,axes);
    if(!yes)return answer;
    positive.push(yes);
    for(const row of e.other.slice(-criterionLimits.episodeUses)){
      const no=tokens(row,axes);
      if(no)other.push(no);
    }
  }
  log.episodes=positive.length;log.other=other.length;
  const common=[...positive[0]].filter(f=>positive.every(row=>row.has(f))).sort();
  log.features=common.length;
  if(!other.length||!common.length)return answer;
  if(common.length>criterionLimits.positiveTerms)return interrupted();
  // Every counterexample must lack at least one required feature. A row
  // lacking none refutes the entire monotone vocabulary for this effect.
  const contrasts=other.map(row=>common.filter(f=>!row.has(f)));
  contrasts.sort((a,b)=>a.length-b.length);
  if(!contrasts[0].length){log.ambiguous=true;return answer}
  minimalTerms(contrasts,literals,rules,log);
  return answer;
}
export function minimalTerms(contrasts,literals,rules,log,shortest=false){
  for(let width=1;width<=literals;width++){
    const visited=new Set();
    function refine(used,uncovered){
      if(log.cut||rules.some(rule=>rule.every(f=>used.includes(f))))return;
      const key=JSON.stringify(used);
      if(visited.has(key))return;
      if(log.refinements>=criterionLimits.refinements){log.cut=true;return}
      visited.add(key);log.refinements++;
      if(!uncovered.length){
        if(rules.length>=criterionLimits.hypotheses){log.cut=true;return}
        rules.push(used);return;
      }
      if(used.length===width)return;
      // Ask which feature would exclude the most constraining witness.
      // Branch only on the missing features in that witness.
      for(const f of uncovered[0]){
        if(log.cut)break;
        refine(used.concat(f).sort(),uncovered.filter(t=>!t.includes(f)));
      }
    }
    refine([],contrasts);
    if(log.cut||shortest&&rules.length)break;
  }
  return {rules,log};
}

export function matchCriteria(model,description){
  if(!model?.rules.length||model.log.cut)return;
  const query=tokens(description,model.axes);
  if(!query)return;
  const hits=[];
  for(const [i,rule] of model.rules.entries())if(rule.every(f=>query.has(f)))hits.push(i);
  return {hits,possible:hits.length>0,unanimous:hits.length===model.rules.length};
}

// Give an absent property the status of a question. A means has to
// produce all missing terms while keeping the terms already observed.
export function* unmetCriteria(model,description){
  if(!model?.rules.length||model.log.cut)return;
  const present=tokens(description,model.axes);
  if(!present)return;
  const parts=[];
  for(const [i,rule] of model.rules.entries()){
    const missing=rule.filter(f=>!present.has(f));
    if(missing.length)parts.push({i,missing,preserve:rule.filter(f=>present.has(f))});
  }
  yield* parts.sort((a,b)=>a.missing.length-b.missing.length);
}
