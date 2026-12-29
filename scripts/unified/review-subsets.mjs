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
