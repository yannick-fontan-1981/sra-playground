import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { supposer } from '../rs04/supposer.mjs';
import { supportedFrame, readableAperture } from './layers.mjs';
globalThis.readableAperture = readableAperture;
globalThis.supportedFrame = supportedFrame;
globalThis.transferInterface = (roles, marks, frames) => {
  if (marks.length && frames.length && roles.exchanges.some((t) => t?.actor && t?.cargo)) {
    roles.exchanges = roles.exchanges.map((t) => (t?.actor && t?.cargo ? { ...t, bent: true } : t));
    return { ids: [], proofs: [], observed: [], frames };
  }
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
      patch('const controls = [];', 'const controls = [], reflectors=[], arms=[], unbound=[], frames=[];');
      patch(
        '    return;\n  }\n  if (goals.length',
        `
    const support=globalThis.supportedFrame(n,center,cells,map,shape);
    if(support){frames.push(support);ground.add(n);continue;}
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
    const extension=globalThis.transferInterface(roles,reflectors,frames);
    if(extension)extension.glyphs=reflectors.map(n=>map.get(n).cells);
    if((frames.length||unbound.length||reflectors.length)&&!extension)return;
    const start={actors:initial.actors,loads:initial.loads,reflectors,supports:[]};`,
      );
      patch('      arms: [],', '      arms,extension,unbound,');
    }
    if (url.endsWith('/rs05o/controller.mjs')) {
      patch(
        '  const seen = [...map.values()]',
        `  if(view.model.extension){
    for(const [i,n] of expected.reflectors.entries()){
      const range=view.model.jointMotion[active]?.pieceReach;
      if(!globalThis.readableAperture(view.model.extension.glyphs[i],map.get(n)?.cells,shape.floor,shape.inks[active],expected.actors[active],n,range))return 'aperture';
    }
    for(const f of view.model.extension.frames??[]){
      if(!expected.actors.includes(f.control)&&!expected.loads.includes(f.control))return 'missing support';
      const mark=map.get(f.cell).cells;
      if(expected.actors.includes(f.cell)){
        if(mark.some((x,i)=>!shape.mask.includes(i)&&x!==f.rim))return 'frame';
      }else if(!mark.every((x,i)=>x===(i===(mark.length-1)/2?f.center:f.rim)))return 'frame';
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
       if(s.select!==undefined)continue;
       if(model.extension.frames?.some(f=>s.next.actors[s.index]===f.cell)){
        s.compareRole=true;trace.extension.expected.push(s.ordinal);continue;
       }
       if(!model.extension.ids.includes(s.index))continue;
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
