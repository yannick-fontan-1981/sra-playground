// En lecture seule. Étendre l'audit des tickets publics sans appeler le décideur une seconde fois.
import '../models/audit.mjs';
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  registerHooks({
    load(url, context, next) {
      const r = next(url, context);
      if (!url.endsWith('/sic/observed-actor-composition.ts')) return r;
      const anchor = 'const ordinary=trial??';
      const src = String(r.source);
      if (src.split(anchor).length !== 2) throw Error('Point de mesure déplacé');
      r.source = src.replace(
        anchor,
        `
        globalThis.recordTheoryAudit('belief', {
          revision:o.revision, epoch:o.level_epoch, remaining,
          proposals:trial?.length??0, actions:o.available_action_refs,
          roles:study.candidates,
          pose:study.position.state, goals:study.goals, water:study.water.length,
          flags:['phase','projectionInquiry','pending','corner','passage','assignment','reflection','mirrorProof','rebound','suspended'].filter(key=>study[key]),
          gates:(study.gates??[]).map(({cell,group})=>({cell,sites:group?.sites,live:group?.live,open:group?.open,last:group?.samples.at(-1)?.active})),
        });
      ` + anchor,
      );
      return r;
    },
  });
}
