// A transition of the same displayed state can leave a trace. The state
// here predicts a change in *response identity*, not the next pixels.
const rules = {
  none: () => false,
  tick: () => true,
  repeat: (p, q) => p === q,
  switchInput: (p, q) => p !== q,
  pointBefore: (p) => p === 6,
  keyBefore: (p) => p !== 6,
  pointAfter: (_, q) => q === 6,
  keyAfter: (_, q) => q !== 6,
};
function consistent(rule, events) {
  return events.every((e) => rules[rule](e.p, e.q) === e.changed);
}
// A law must explain a witnessed change and all controls in a source
// game. Sources are in the development panel, never in the target family.
export function clockLibrary(sources, fold) {
  if (fold == null) throw Error('unknown family');
  const donors = {};
  for (const g of sources) {
    if (g.fold === fold || g.split !== 'development' || !g.events.some((e) => e.changed)) continue;
    for (const k of Object.keys(rules))
      if (consistent(k, g.events)) {
        (donors[k] ??= new Set()).add(g.fold);
      }
  }
  const ids = Object.keys(donors).sort((a, b) => donors[b].size - donors[a].size);
  return [{ id: 'none', families: [] }, ...ids.map((id) => ({ id, families: [...donors[id]] }))];
}
export function behindScreen(library, events, p, q) {
  const versions = library.filter((r) => consistent(r.id, events));
  const selected = versions[0];
  const predict = (r) => rules[r.id](p, q);
  return {
    state: selected?.id ?? null,
    prediction: selected ? predict(selected) : null,
    certain: !!selected && versions.every((r) => predict(r) === predict(selected)),
    alternatives: versions.length,
  };
}
