// Research entry point on the existing native observer. Keep both inherited
// adapters as fallbacks. There is one solver session per process.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { raccorderF } from '../rs04/hypotheses/sondes.mjs';
import { créer, journal } from '../rs05/pilote.mjs';
import { terrain } from '../rs05/terrain.mjs';
const arm = process.env.RS_EXPERIMENT ?? 'complete',
  early = process.env.RS_START ?? 'complet';
assert.ok(['complete', 'direct', 'withoutC13', 'withoutVoice', 'ratio'].includes(arm));
assert.ok(['off', 'complet', 'sans-iv', 'sans-bca', 'sans-c06'].includes(early));
const log = { arm, early, episodes: [], interrupted: [], start: journal(), cues: [], decisions: [] };
const first = créer(early, log.start);
globalThis.firstRoles = first;
let inspected = false;
// A failed decode at the start must not let an unfamiliar scene displace
// a controller that already acted. This latch spans resets and transfers.
globalThis.closeRoleDiscovery = () => { inspected = true; };
globalThis.tryFirstRoles = (scene, shape, o, rows) => {
  if (inspected || !scene || early === 'off') return;
  inspected = true;
  const ground = terrain(scene, shape, o);
  // First-scene projections require visible water or the independent
  // outline prediction. Gates whose state has no model veto the trial.
  if (
    !ground ||
    (!ground.eau.size && ground.contour === undefined) ||
    [...scene.tiles.values()].some((t) => t.gate)
  )
    return;
  log.cues.push({
    source: o.observation_ref,
    water: ground.eau.size,
    outline: ground.contour !== undefined,
    actors: ground.encres.length,
  });
  first.init(scene, shape, o, rows);
};
globalThis.experimentAudit = () => log;
globalThis.captureProgress = (ticket, plan, action, board, previous, level) => {
  let changed = 0;
  for (let y = 0; y < previous.length; y++)
    for (let x = 0; x < previous[y].length; x++) if (previous[y][x] !== board.frame[y][x]) changed++;
  log.decisions.push({
    ref: ticket.observationRef,
    digest: ticket.nativeExecutionDigest,
    plan: plan.id,
    index: ticket.actionIndex,
    family: plan.family,
    strategy: plan.strategy,
    action,
    level,
    changed,
    frames: board.frames.length,
    credit: board.levelsCompleted >= level,
  });
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      const s = String(r.source);
      assert.equal(s.split(a).length, 2, a);
      r.source = s.replace(a, b);
    }
    const append = (a, b) => edit(a, a + b);
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      raccorderF(edit);
      append(
        '      let scene=decode(rows,shape,h);',
        `
   const entry=globalThis.firstRoles;
   if(!entry.initialisé&&!h.transfer)globalThis.tryFirstRoles(scene,shape,o,rows);
   const trial=entry.prochain(o,rows,remaining);
   if(trial){
     h.shape=shape;
     const {steps,refs,kind,actif}=trial;
     for(const step of steps){
       step.actor=step.acteur;
       step.rs05=true;
       step.action=step.cible?address(step.cible,shape):{action_ref:'ACTION'+(1+step.commande),data:{}};
       if(step.cible)step.point_binding=await ObservedInputDomain.makeLocusWitness(o,rows,[step.action.data.x,step.action.data.y],{reason:kind,evidence:refs});
     }
     return proposed(o,{kind,steps,ink:actif,score:220,evidence:refs},steps,refs,h,scene??trial.vue);
   }`,
      );
      append(
        '      const step=p.steps[index]!, scene=h.shape&&decode(packet.frame_rows,h.shape,h);',
        `
   if(step.rs05){
    const admitted=!h.rejectedLossChoices?.includes(materialChoice(o,step.action))&&globalThis.firstRoles.garde(step,packet.frame_rows);
    return {admitted,reason:admitted?'measured_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};
   }`,
      );
      append(
        '    after(p,index,b,a,first,second,frames=[]) {',
        'if(p.steps[index].rs05)return globalThis.firstRoles.après(p.steps[index],second,a,b);',
      );
      append(
        '    record(b,a,action,first,second,p,index,frames=[]) {',
        'if(p.steps[index].rs05)globalThis.firstRoles.enregistrer(p.steps[index],second,a,b);',
      );
    }
    if (url.endsWith('/runtime/v6-agent-service.ts')) {
      const issue = 'this.pending = { ticket, command:';
      edit(issue, 'globalThis.closeRoleDiscovery();' + issue);
    }
    if (url.endsWith('/rs05k3/levels.mjs')) {
      edit(
        "board=await host.dispatch({type:'action',",
        "const priorFrame=board.frame;board=await host.dispatch({type:'action',",
      );
      append(
        'const executionMs=performance.now()-t;',
        'globalThis.captureProgress(ticket,plan,action,board,priorFrame,level);',
      );
      edit(
        'relations:runtime.inspectRelations()',
        'experiment:globalThis.experimentAudit(),relations:runtime.inspectRelations()',
      );
    }
    if (url.endsWith('/scripts/check-sic-chronological.mjs')) {
      edit(
        'relations:solver.inspectRelations()',
        'experiment:globalThis.experimentAudit(),relations:solver.inspectRelations()',
      );
    }
    return r;
  },
});
await import('../rs05l/native.mjs');
const { research } = await import('./choice.mjs');
const controller = research(arm, log);
const fallback = globalThis.arbitre;
globalThis.arbitre = (input) => controller.propose(input) ?? fallback(input);
globalThis.suiteF = controller.resume;
globalThis.lireF = controller.observe;
