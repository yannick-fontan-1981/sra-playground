// Prototype hors décision SIC. Il ne reçoit ni solution, ni trajectoire, ni crédit futur.
import {readFileSync} from 'node:fs';
export const catalogue=JSON.parse(readFileSync(new URL('catalogue.json', import.meta.url),'utf8'));
const parts=s=>s.split(' ');
const bind=(term,vars)=>parts(term).map((x,i)=>i?vars[x]:x);

function* relier(rule,index,i=0,vars={},preuves=[]){
  if(i===rule.si.length){yield {vars,preuves};return}
  const [pred,...args]=parts(rule.si[i]);
  for(const {fait,ref} of index.get(pred)??[]){
    if(fait.length!==args.length+1)continue;
    const next={...vars};
    if(!args.every((v,k)=>{
      if(Object.hasOwn(next,v))return next[v]===fait[k+1];
      next[v]=fait[k+1];return true;
    }))continue;
    if(rule.distinct.some(([a,b])=>Object.hasOwn(next,a)&&next[a]===next[b]))continue;
    yield* relier(rule,index,i+1,next,[...preuves,ref]);
  }
}

// Le contexte désigne l'interface et les conditions physiques comparables.
// Les faits fournis doivent être valides au moment de la décision.
export function supposer(faits,{contexte,instant,memoire=[]}){
  if(!contexte||!Number.isInteger(instant))throw Error('Contexte ou instant absent');
  const index=new Map(),out=new Map();
  for(const f of faits){
    if(f.contexte!==contexte||!Number.isInteger(f.instant)||f.instant>instant||!f.ref||
       (f.fin!==undefined&&instant>=f.fin))continue;
    if(!Array.isArray(f.fait)||!f.fait.length||f.fait.some(x=>typeof x!=='string'||!x))continue;
    const k=f.fait[0];
    if(!index.has(k))index.set(k,[]);
    index.get(k).push(f);
  }
  for(const r of catalogue)for(const {vars,preuves} of relier(r,index)){
    const essai=bind(r.essai,vars);
    for(const prediction of [r.attente,...r.alternatives??[]]){
      const attendu=bind(prediction,vars);
      const cle=JSON.stringify([contexte,r.id,vars,essai,attendu]);
      const connu=out.get(cle);
      if(connu){connu.sources.push(preuves);continue}
      const objections=memoire.filter(m=>m.cle===cle&&m.ref&&Number.isInteger(m.instant)&&m.instant<=instant);
      out.set(cle,{id:r.id,contexte,instant,cle,roles:vars,sources:[preuves],essai,attendu,
        statut:objections.length?'contestée':'possible',objections:objections.map(m=>m.ref),
        concurrent:prediction===r.attente?r.concurrent:r.attente,verification:r.verification});
    }
  }
  return [...out.values()];
}

// Le lecteur d'effets doit attester une observation comparable et lisible.
// Une contradiction garde la prédiction d'origine et son témoin.
export function objection(h,retour){
  if(retour.cle!==h.cle||retour.contexte!==h.contexte||!retour.ref||
     !Number.isInteger(retour.instant)||retour.instant<=h.instant||
     retour.verdict!=='contredit'||retour.comparable!==true)return;
  return {cle:h.cle,instant:retour.instant,ref:retour.ref,sources:h.sources};
}
