import assert from 'node:assert/strict';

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
