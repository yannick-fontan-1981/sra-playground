// CR01. A candidate in this lab can preserve one recalled role only.
// Nothing here selects a game action, interprets English or invents a value.
export function review(check) {
  if (!check || !check.recalled?.before || !check.recalled.after || !check.recalled.signature ||
      check.recalled.before===check.recalled.after || !check.before || !check.after ||
      check.before === check.after || !check.sameScope || !check.identity ||
      check.primary !== 'contradicted' || check.secondary !== 'confirmed') return null;
  const {recalled, before, after} = check;
  return {
    rule:'CR01', question:'extent-of-failure', support:[recalled.before, recalled.after, before, after],
    findings:[{claim:'measurement', status:check.primary}, {claim:'separation', status:check.secondary}],
    proposal:{signature:recalled.signature, before, after}
  };
}

function pair(scene) {
  if (!scene || scene.choices.length || scene.requests.length ||
      scene.links.length !== 2 || scene.sources.length !== 2 ||
      new Set(scene.sources).size !== 2 ||
      !scene.links.every(link => scene.sources.includes(link.source))) return null;
  const controls = new Set(scene.links.map(link => link.control));
  if (controls.size !== 2) return null;
  return {controls, sources:new Set(scene.sources), targets:new Set(scene.links.map(link => link.source))};
}
const same = (a,b) => a.size===b.size && [...a].every(x=>b.has(x));
export function assess(before,after) {
  const a=pair(before), b=pair(after);
  if (!a || !b || !same(a.controls,b.controls) || !same(a.sources,b.sources)) return 'unknown';
  if (a.targets.size !== 1) return 'not-tested';
  return b.targets.size === 2 ? 'confirmed' : 'contradicted';
}

// Pre-action questions use the same choice.facts that back the resolution text.
// 'prior' and facts have to refer to an earlier, recorded observation pair.
export function witness(history,from,to) {
  return history.find(t=>t.before===from && t.after===to);
}
export function ask(q,history,epoch,primaryEvidence) {
  const last=history.at(-1);
  if(q.prior) {
    const {before,after}=q.prior;
    const origin=witness(history,before,after);
    if(!origin || origin.separation!=='confirmed' || !primaryEvidence.includes(after) ||
       origin.signature!==q.prior.signature || q.kind!=='measure') return null;
    return {rule:'CR01', question:'two-effects', from:origin.n, recalled:q.prior};
  }
  if(q.kind==='reply') {
    const facts=q.known.filter(f=>f.source===q.source);
    if(facts.length!==1) return null;
    const f=facts[0], origin=witness(history,f.prior,f.returned);
    if(!origin || origin.epoch!==epoch || origin.status!=='confirmed' ||
       origin.source!==f.source || origin.value!==f.value || !primaryEvidence.includes(f.returned)) return null;
    return {rule:'CR02',question:'provenance',from:origin.n,
      equal:q.known.some(g=>g.source!==f.source && g.value===f.value)};
  }
  if(q.kind==='measure' && last?.kind==='measure' && last.epoch===epoch &&
     last.status==='confirmed' && last.source!==q.source &&
     q.known.some(f=>f.source===last.source && f.value===last.value &&
       f.prior===last.before && f.returned===last.after && primaryEvidence.includes(f.returned)) &&
     !q.known.some(f=>f.source===q.source) &&
     q.alternatives.some(a=>a.control===q.control && a.source===q.source && a.gain===1) &&
     q.alternatives.some(a=>a.control!==q.control && a.source===last.source && a.gain===0)) {
    return {rule:'CR03',question:'repeat',from:last.n,repeat:q.control===last.control};
  }
  return null;
}

// IV-02. Was the prior rule actually under test? Retain the contrary
// observation about the broader claim even when the narrower one survives.
export function scopeReview({tracked,existing,ordinary,identity,sameScope,primary,secondary,known,initialOnly}) {
  if(!tracked || !existing || existing.before!==tracked.before || existing.after!==tracked.after ||
     existing.signature!==tracked.signature || !identity || !sameScope) return null;
  // A separate, definite failure of the switch must retire the narrow preference,
  // even if the primary reading succeeded. Never discard a replacement role.
  if(secondary==='contradicted' && (!initialOnly || known===0)) {
    if(ordinary && (ordinary.before!==tracked.before || ordinary.after!==tracked.after ||
       ordinary.signature!==tracked.signature)) return null;
    return {rule:'CR01',question:'tested',broad:'contradicted',retain:false};
  }
  if(ordinary || primary!=='contradicted') return null;
  if(secondary==='not-tested') return {rule:'CR01',question:'already-apart',retain:true};
  if(secondary==='contradicted' && initialOnly && known>0)
    return {rule:'CR01',question:'narrower-rule',broad:'contradicted',retain:true};
  return null;
}
