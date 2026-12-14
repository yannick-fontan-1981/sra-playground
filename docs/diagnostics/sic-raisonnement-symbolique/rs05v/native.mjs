import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { supposer } from '../rs04/supposer.mjs';
globalThis.transferInterface = (roles, marks) => {
  const shared = roles.jointMotion.flatMap((r, i) => (r ? [i] : []));
  if (!marks.length || !shared.length) return;
  const proofs = [];
  for (const i of shared) {
    const peer = roles.evidence.find((e) => e.role === 'carry/actor/' + i);
    const load = roles.evidence.find((e) => e.role === 'carry/load/' + i);
    if (!peer || !load) continue;
    const role = 'carried/' + i;
    const entries = [
      ['forme', 'other', 'actor'],
      ['forme', 'object', 'load'],
      ['interface', 'other', role],
      ['interface', 'object', role],
    ];
    const links = supposer(
      entries.map((fait, j) => ({ fait, ref: j % 2 ? load.after : peer.after, contexte: role, instant: 0 })),
      { contexte: role, instant: 0 },
    );
    const link = links.find((l) => l.id === 'C20' && l.roles.A === 'other' && l.roles.B === 'object');
    if (link) proofs.push(link);
  }
  if (!proofs.length) return;
  const ids = [];
  roles.exchanges = roles.exchanges.map((r, i) => {
    if (!r?.actor || r.cargo) return r;
    ids.push(i);
    return { ...r, bent: true, cargo: { hypothesis: proofs[0].cle, source: r.actor } };
  });
  if (ids.length) return { ids, proofs, observed: [] };
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function patch(token, body) {
      const s = String(r.source).replaceAll('\r', '');
      assert.equal(s.split(token).length, 2, token);
      r.source = s.replace(token, body);
    }
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      r.source = String(r.source) + '\nglobalThis.apertureReader=diagonalAperture;';
    if (url.endsWith('/rs05o/observe.mjs')) {
      patch('const controls = [];', 'const controls = [], reflectors=[], arms=[], unbound=[];');
      patch(
        '    return;\n  }\n  if (goals.length',
        `
    const diagonal=globalThis.apertureReader(cells,p,floor);
    if(diagonal){
      ground.add(n);reflectors.push(n);arms.push(diagonal.map(([x,y])=>x+64*y));continue;
    }
    if(mask.every(i=>cells[i]===center)&&cells[0]!==center&&cells.every((x,i)=>mask.includes(i)||x===cells[0])){
      unbound.push(n);
      if(cells[0]===floor)ground.add(n);else water.add(n);
      continue;
    }
    return;
  }
  if (goals.length`,
      );
      patch(
        'const start = { actors: initial.actors, loads: initial.loads, reflectors: [], supports: [] };',
        `
    const extension=globalThis.transferInterface(roles,reflectors);
    if((unbound.length||reflectors.length)&&!extension)return;
    const start={actors:initial.actors,loads:initial.loads,reflectors,supports:[]};`,
      );
      patch('      arms: [],', '      arms,extension,unbound,');
    }
    if (url.endsWith('/rs05o/controller.mjs')) {
      patch(
        '  const seen = [...map.values()]',
        `  if(view.model.extension){
    for(const [i,n] of expected.reflectors.entries()){
      const glyph=globalThis.apertureReader(map.get(n).cells,shape.pitch,shape.floor);
      if(!glyph||glyph.map(([x,y])=>x+64*y).join()!==view.model.arms[i].join())return 'aperture';
    }
  }
  const seen = [...map.values()]`,
      );
      patch(
        '    trace.cost = chosen.cost;',
        `    if(model.extension){
      trace.extension=model.extension;
      trace.extension.expected=[];
      for(const s of steps){
       if(s.select!==undefined||!model.extension.ids.includes(s.index))continue;
       const dest=s.next.actors[s.index];
       if(s.prior.loads.includes(dest)&&s.next.loads.includes(s.prior.actors[s.index])){
        s.compareRole=true;trace.extension.expected.push(s.ordinal);
       }
      }
    }
    trace.cost = chosen.cost;`,
      );
      patch('step.trial || step.reuse', 'step.trial || step.reuse || step.compareRole');
      patch(
        'step.select !== undefined || step.trial) break;',
        'step.select !== undefined || step.trial || step.compareRole) break;',
      );
      patch(
        '      current.cursor++;',
        `      if(step.compareRole)trace.extension.observed.push({before,after,result,ordinal:step.ordinal});
      current.cursor++;`,
      );
      patch(
        '        ...(next.reuse ?',
        `        ...(trace.extension?.observed??[]).filter(t=>t.result==='match').flatMap(t=>[t.before,t.after]),
        ...(next.reuse ?`,
      );
    }
    return r;
  },
});
await import('../rs05o/native.mjs');
