// Seules les observations d'une tentative déjà créditée peuvent fournir une preuve.
// L'export ne contient ni commandes, ni positions, ni identifiant de jeu.
import {explainSuccess} from '../../../../../src/sic/coherence-transfer.ts';

export const famille='impulse_holds_crossing';
export const prémisses=['C22','C08','C25','C28','C26'];
export const vue=r=>r?.split(':frame:')[1];
export function apprendre(run){
  const niveau=run.levels.at(-1);
  if(!niveau?.won||niveau.level!==run.finish||run.start!==1||run.levels.some(l=>!l.won))return;
  const ts=run.executedTickets.filter(t=>t.level===niveau.level);
  if(ts.length!==niveau.actions||!ts.length||ts.some(t=>t.outcome?.matched!==true))return;
  const source=ts[0].planId.replace(/^sic-plan:/,'');
  const acquisition=ts.map(t=>({claims:t.actorPlan?.coherences??[],receipt:t.outcome.observation_ref}));
  const crédit=acquisition.at(-1).receipt;
  if(!vue(source)||!vue(crédit)||!acquisition.at(-1).claims.some(c=>c.rule==='C14'))return;
  const session=source.split(':epoch:')[0];
  if(!acquisition.every((v,i)=>vue(v.receipt)&&v.receipt.startsWith(session+':epoch:')
    &&Number(v.receipt.split(':revision:')[1]?.split(':')[0])===ts[0].decisionRevision+i+1))return;
  const preuve=explainSuccess(source,acquisition,crédit).find(p=>p.relation===famille);
  if(!preuve||preuve.evidence.length!==2)return;
  const [début,fin]=preuve.evidence.map(r=>acquisition.findIndex(t=>t.receipt===r));
  if(début<0||fin<=début)return;
  // Une coupure entre les deux témoins empêche de déduire un maintien continu.
  const activation=acquisition[début].claims.find(c=>c.rule==='C08');
  const contact=activation.sites[0];
  const lien=acquisition[fin].claims.find(c=>c.rule==='C26'&&c.sites[0]===contact);
  if(!lien||!acquisition[début].claims.some(c=>c.rule==='C22'&&c.sites[1]===contact))return;
  if(acquisition.slice(début+1,fin).some(t=>t.claims.some(c=>c.rule==='C08'&&c.sites[0]===contact)))return;
  return preuve;
}
