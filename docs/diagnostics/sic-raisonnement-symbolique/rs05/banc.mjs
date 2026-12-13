// Node 24. Extension de la famille native pour ce banc uniquement.
import { registerHooks } from 'node:module';
import { writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { créer, journal } from './pilote.mjs';
const [mode, code, sortie, fin = '1', cap = '240'] = process.argv.slice(2);
assert.ok(['complet', 'sans-bca', 'sans-c06', 'sans-iv', 'témoin'].includes(mode));
assert.match(code, /^SS(1[2-9]|2[0-5])$/);
assert.ok(!existsSync(sortie) && !existsSync(sortie + '.rs05.json'));
assert.ok(+fin >= 1 && +fin <= 8 && +cap > 0 && +cap <= 240);
const trace = journal();
globalThis.activation = créer(mode, trace);
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function remplacer(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    const après = (a, b) => remplacer(a, a + b);
    if (url.endsWith('/transfert/banc.mjs'))
      remplacer(
        "    await import('../../../../../scripts/compare-source100.mjs')",
        "    process.argv.splice(-2,2,'" +
          fin +
          "','" +
          cap +
          "');await import('../../../../../scripts/compare-source100.mjs')",
      );
    if (mode !== 'témoin' && url.endsWith('/sic/observed-actor-composition.ts')) {
      après(
        '      let scene=decode(rows,shape,h);',
        `
      const rs=globalThis.activation;
      if(!rs.initialisé&&!h.transfer)rs.init(scene,shape,o,rows);
      const décision=rs.prochain(o,rows,remaining);
      if(décision){
       h.shape=shape;
       const {steps,refs,kind,actif}=décision;
       for(const step of steps){
         step.actor=step.acteur;
         step.rs05=true;
         step.action=step.cible?address(step.cible,shape):{action_ref:'ACTION'+(1+step.commande),data:{}};
         if(step.cible)step.point_binding=await ObservedInputDomain.makeLocusWitness(o,rows,[step.action.data.x,step.action.data.y],{reason:kind,evidence:refs});
       }
       return proposed(o,{kind,steps,ink:actif,score:220,evidence:refs},steps,refs,h,scene??décision.vue);
      }`,
      );
      après(
        '      const step=p.steps[index]!, scene=h.shape&&decode(packet.frame_rows,h.shape,h);',
        `
      if(step.rs05){
       const admitted=!h.rejectedLossChoices?.includes(materialChoice(o,step.action))&&globalThis.activation.garde(step,packet.frame_rows);
       return {admitted,reason:admitted?'measured_actor_and_cargo_pose':'changed_actor_or_cargo_pose'}
      }`,
      );
      après(
        '    after(p,index,b,a,first,second,frames=[]) {',
        `
      if(p.steps[index].rs05)return globalThis.activation.après(p.steps[index],second,a,b);`,
      );
      après(
        '    record(b,a,action,first,second,p,index,frames=[]) {',
        `
      if(p.steps[index].rs05)globalThis.activation.enregistrer(p.steps[index],second,a,b);`,
      );
    }
    return r;
  },
});
try {
  process.argv = [process.argv[0], 'banc.mjs', 'F', code, sortie];
  await import('../rs04/transferts-ss12-25/banc.mjs');
} finally {
  hook.deregister();
  delete globalThis.activation;
  writeFileSync(sortie + '.rs05.json', JSON.stringify({ mode, ...trace }));
  console.log('RS-05', trace.questions.length, trace.retours.length, trace.retours.at(-1)?.crédit);
}
