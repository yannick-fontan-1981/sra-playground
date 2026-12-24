// In-process, temporary intervention for a single shared coordinate system.
// No presentation parameters, route, identity or selector enter a pilot.
import {registerHooks} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export function compose(pilot,control='all'){
  const real=ordinaryComposition(pilot,control);
  const basis=new VisualAxes();
  const local=async (b,m,act)=>{
    if(!m)return b;
    const mapped=m.board(b),rows=mapped.rows, packet={
      frame_rows: rows,frame_hash:await publicFrameHash(rows),level:b.o.level_epoch,
      levels_completed:b.o.levels_completed,state:b.o.state,
      available_action_refs:mapped.o.available_action_refs
    };
    const o=await measureNativeObservation(packet,b.o.revision,'isolated');
    return {rows,o,left:b.left,inputs:act?new ObservedInputDomain(250).candidates(o):[]};
  };
  let map;
  return {
    boundary(){map=undefined;basis.boundary();real.boundary()},
    async decide(b){
      basis.prepare(b);
      map=basis.ref?.splitOnly?undefined:basis.map;
      const v=await real.decide(await local(b,map,true));
      if(!map||!v)return v;
      const projected=map.project({command:v.action,induction:v.induction});
      const action=projected.command;
      return {...v,source:b.o.observation_ref,command:observedCommandKey(action),action,
        ...(v.induction?{induction:projected.induction}:{}),
        ...(v.simulation?{simulation:{...v.simulation,axisEvidence:basis.ref.evidence,
          origin:map.point([0,0]),directions:[1,2,3,4].map(d=>map.external(d))}}:{})};
    },
    async feedback(b){ return real.feedback(await local(b,map,false)); }
  };
}
// On an unseen board prefer a strictly more populated strip only if at
// least as dense, thick and near the edge. Never replace a tracked strip.
export function preferDense(source){
  source=source.replaceAll('\r\n','\n');
  assert.equal(createHash('sha256').update(source).digest('hex'),'1baf305641aaeca571577ce6d134bf716063bcffb730cf1a026614116318194a');
  return source.replace('function ruler(rows, prior) {','function ruler(rows, prior) { const markers = new Map();')
    .replace('const previous = prior?.shape === shape ? prior : undefined;', 'const previous = prior?.shape === shape ? prior : undefined; markers.set(shape, t);')
    .replace('  options.sort((a, b) => b.strength - a.strength);',`
  if (!options.some(o => o.shape === prior?.shape)) {
    const dominates = (b, a) => b.ticks.length > a.ticks.length
      && b.len * a.pitch >= a.len * b.pitch && b.height >= a.height && b.offset <= a.offset;
    const front = options.filter(a => !options.some(b => dominates(markers.get(b.shape), markers.get(a.shape))));
    options.splice(0,options.length,...front);
  }
  options.sort((a, b) => b.strength - a.strength);`);
}
if(process.send)registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  if(url.endsWith('/src/gsa/visual-axes.mjs'))return {...r,source:preferDense(String(r.source))};
  if(!url.endsWith('/src/gsa/composition.mjs'))return r;
  const source=String(r.source).replaceAll('\r\n','\n');
  assert.equal(createHash('sha256').update(source).digest('hex'),'c23d983d57d76cecb8038ead57cd7ec38aed06fdb8b3e0343ed98fdafd6ac792');
  const prelude="import {VisualAxes} from './visual-axes.mjs';\nimport {measureNativeObservation,publicFrameHash,ObservedInputDomain} from '../logos-engine/v6-native-observer.ts';\n";
  return {...r,source:prelude+source.replace('export function compose(', 'function ordinaryComposition(')+'\nexport '+compose.toString()+'\n'};
}});
