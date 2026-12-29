import assert from 'node:assert/strict';

// Only a complete run on exactly the same source, cohort and admission
// history measures the marginal effect of a single registered switch.
export const experiments=Object.freeze({
  latticeviews:'Repères du réseau',consumers:'Besoins du destinataire',needstudy:'Prévisions utiles',
  needchoice:'Choix selon le besoin',visibleprofiles:'Mesures conjointes',serviceconditions:'Conditions de service',
  episodetests:'Mémoire des épisodes',timeconditions:'Délais et ressources',scopedprograms:'Portée des programmes',
  sequencetrials:'Séries et continuations',mobilitytrials:'Mobilité et contact',tapetrials:'Registres et exécution',
  tabletrials:'Réécritures typées',coupledchecks:'Ordres et permutations de rôles'
});

export function contrasts(rows){
  const base='counted-factoredcoupledchecks';
  const prefix=base+'without';
  return rows.flatMap(off=>{
    if(!off.policy?.startsWith(prefix)||off.families)return [];
    const key=off.policy.slice(prefix.length);
    if(!Object.hasOwn(experiments,key))return [];
    const matches=rows.filter(on=>!on.families&&on.policy===base&&on.source===off.source&&
      ['source','manifest','history','cohort'].every(k=>off[k]&&off[k]===on[k])&&
      on.totals.games===off.totals.games&&on.totals.levels===off.totals.levels);
    if(!matches.length)return [];
    const [on]=matches;
    for(const m of matches){
      for(const k of ['footprint','trajectory']){
        assert.match(off[k],/^[0-9a-f]{64}$/);
        assert.match(m[k],/^[0-9a-f]{64}$/);
        assert.equal(m[k],on[k],'Non-reproducible full control');
      }
    }
    const change=k=>on.totals[k]-off.totals[k];
    const scores=on.footprint===off.footprint,moves=on.trajectory===off.trajectory;
    if(scores)assert(!change('finished')&&!change('won'));
    if(moves)assert.equal(change('gestures'),0);
    return [{on:on.tag,off:off.tag,key,label:experiments[key],scores,moves,
      games:change('finished'),levels:change('won'),actions:change('gestures')}];
  });
}


// Count explicit links only. An experiment with two declared axes
// contributes once to each, and can have a different axis on each side.
export function questionGroups(rows,dimensions){
  const classify=sample=>{
    const results=dimensions.map(axis=>{
      const linked=(r,side)=>!!r.paths[side]?.axes.includes(axis);
      const model=sample.filter(r=>linked(r,'M'));
      const principle=sample.filter(r=>linked(r,'P'));
      return {axis,model:model.length,principle:principle.length,both:model.filter(r=>linked(r,'P')).length};
    });
    const total=side=>results.reduce((n,t)=>n+t[side],0);
    return {size:sample.length,possible:sample.length*dimensions.length,
      model:total('model'),principle:total('principle'),both:total('both'),results};
  };
  assert(new Set(dimensions).size===dimensions.length);
  assert(new Set(rows.map(t=>t.id)).size===rows.length);
  for(const row of rows){
    assert.equal(typeof row.initial,'boolean');
    for(const {axes}of Object.values(row.paths)){
      assert(axes.length&&new Set(axes).size===axes.length);
      assert(axes.every(k=>dimensions.includes(k)));
    }
  }
  return {initial:classify(rows.filter(t=>t.initial)),extra:classify(rows.filter(t=>!t.initial))};
}

// Same SHA and source manifest. Never replace a missing arm by a score
// from an earlier checkpoint, even if its command digest looks identical.
export function interactions(rows){
  const policy='counted-factoredcoupledchecks';
  const arms={base:policy+'withouttapetrialstabletrials',a:policy+'withouttabletrials',
    b:policy+'withouttapetrials',both:policy};
  const labels=Object.keys(arms);
  const group=(x,y)=>['source','history','cohort','manifest'].every(k=>x[k]&&x[k]===y[k])&&
    x.totals.games===y.totals.games&&x.totals.levels===y.totals.levels;
  const plain=rows.filter(v=>!v.families);
  return plain.filter(v=>v.policy===arms.base).flatMap(base=>{
    const matched=labels.map(key=>plain.filter(t=>t.policy===arms[key]&&group(base,t)));
    if(matched.some(set=>!set.length))return [];
    for(const set of matched)for(const run of set){
      assert.match(run.footprint,/^[0-9a-f]{64}$/);
      assert.match(run.trajectory,/^[0-9a-f]{64}$/);
      assert.equal(run.footprint,set[0].footprint);
      assert.equal(run.trajectory,set[0].trajectory);
    }
    const sample=matched.map(set=>set[0]);
    const tags=sample.map(v=>v.tag);
    assert.equal(new Set(tags).size,4);
    const scores=sample.map(v=>v.footprint===base.footprint);
    const moves=sample.map(v=>v.trajectory===base.trajectory);
    const measure=get=>{
      const values=sample.map(get),[z,a,b,ab]=values;
      assert(values.every(x=>Number.isSafeInteger(x)&&x>=0));
      return {values,a:a-z,b:b-z,aGivenB:ab-b,bGivenA:ab-a,interaction:ab-a-b+z};
    };
    const games=measure(t=>t.totals.finished),levels=measure(t=>t.totals.won);
    const gestures=measure(t=>t.totals.gestures);
    const undo=measure(t=>t.cost.undo),reset=measure(t=>t.cost.reset);
    for(let i=0;i<sample.length;i++)for(let j=0;j<i;j++){
      if(sample[i].footprint===sample[j].footprint)for(const t of [games,levels])assert.equal(t.values[i],t.values[j]);
      if(sample[i].trajectory===sample[j].trajectory)for(const t of [gestures,undo,reset])assert.equal(t.values[i],t.values[j]);
    }
    return [{source:base.source,tags,scores,moves,games,levels,gestures,undo,reset}];
  });
}
