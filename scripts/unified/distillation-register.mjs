// Examiner only. This register never supplies goals, tags, models, a
// list of candidate games or a policy to the pilot. Only A+B are open.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registry,openCode} from './discovery-roster.mjs';
import {read,digest} from './harness.mjs';

export const target='docs/unified/distillation/registre.md';
export const versions=[
  ['H','U722b-intact'],['R','U723b-coexistence','relay'],
  ['K','U761b-native','model'],['F','U761c-relay','model'],
  ['K2','U764b-native','model']
];
const particular={
  DIM6:{up:'Maintien permanent réfuté sur la source',down:'Confirmée sur la source, transfert à tester',
    method:'Changer le porteur avant un usage',next:'Opposer vacance et identité',page:'DIM6.md'}
};
function readVersion([mode,tag,arm]){
  const batch=read('docs/unified/evidence/'+tag+'.json.gz');
  const rows=mode==='H'?batch.run.records:batch.items.filter(v=>v.arm===arm).map(t=>{
    assert.equal(t.seal,digest(t.result));
    return t.result;
  });
  const map=new Map();
  for(const t of rows){
    const {levels,rights}=openCode(t.code);
    assert.equal(rights,'development-native');
    assert(!map.has(t.code)&&t.won<=levels);
    if(t.finished){
      assert.equal(t.won,levels);
      assert.equal(t.state,'WIN');
    }
    map.set(t.code,t);
  }
  assert.equal(map.size,registry.length);
  return map;
}
// A controller seal includes the policy. Compare the actual public
// commands and their returns, not that policy-specific identifier.
const trajectory=t=>digest(t.steps.map(s=>[s.level,s.action,s.point?.x??null,s.point?.y??null,s.changed,s.after]));
const pending='Absence de preuve';
export function rows(){
  const history=versions.map(readVersion);
  const entries=[];
  for(const origin of registry){
    const {code,levels}=origin;
    const [h,r,k,f]=history.map(m=>m.get(code));
    const card=particular[code];
    const readers=history.map(m=>m.get(code));
    const current=card??{up:pending,down:pending,method:'Attribution à instruire',
      next:k.finished?'Isoler le lien causal de K':r.finished?'Décomposer le projet R':'Identifier la compétence décisive de H'};
    for(const [i,t]of readers.entries()){
      assert(t.opening===h.opening&&t.seed===h.seed);
      if(!t.finished)continue;
      const [mode,tag]=versions[i];
      // Identical repetitions are covered by the prior entry except
      // where a new causal test on that capability calls for its own row.
      if(mode==='K2'&&code!=='DIM6'&&trajectory(k)===trajectory(t))continue;
      const solo=mode==='K'||mode==='K2',help=mode==='F';
      const sameAs=readers.findIndex(v=>trajectory(v)===trajectory(t));
      const agency=help?t.modelCredits+' K + '+t.delegatedCredits+' H':mode;
      const proof=help&&t.modelCredits===levels&&trajectory(k)===trajectory(t);
      const uses=solo||proof;
      entries.push({code,mode,tag,levels,agency,cost:t.steps.length,success:true,
        trajectory:sameAs<i?versions[sameAs][0]:null,
        up:current.up,down:uses?current.down:pending,
        method:current.method,next:current.next,page:current.page});
    }
  }
  return entries;
}
export function render(records){
  const ref=versions.map(([mode,t])=>'['+mode+'](../evidence/'+t+'.json.gz)').join(' · ');
  const lines=['# Distillation des réussites autorisées','',
    '[Consigne](../GSA-distillation-bidirectionnelle.md) · [Unification](../GSA-unification-modelisation-raisonnement-decision.md) · [Filiation](../GSA-filiation-specialisation-apprentissage-continu.md) · [Registre U](../README.md)','',
    'Les '+new Set(records.map(t=>t.code)).size+' jeux ouverts terminés apparaissent une fois par version de référence victorieuse. H désigne le pilote intact, R la coexistence, K la reconstruction isolée et F le relais. K2 reprend seulement les différences et la contre-épreuve de durée sur DIM6. Une même trajectoire peut avoir plusieurs auteurs. Le nombre de lignes ne mesure ni des jeux nouveaux ni la couverture des gestes HID. Les résultats du jury restent entièrement agrégés.','',
    'Preuves des versions relevées dans cette édition, '+ref+'. Une fiche liée détaille les hypothèses, les retraits, les coûts et les autres versions significatives. « Absence de preuve » concerne la vérification dans ce sens pour ce registre. Les essais historiques restent acquis.','',
    'Pour clore toute réussite, documenter la montée et la descente séparément, même quand une preuve manque. Conserver le spécialiste et comparer au parent antérieur, à un retrait et à un calcul simple. Un gain sur la source ne suffit pas à établir un transfert.','',
    '| Jeu | Version | Niveaux gagnés | Auteur | Gestes | Même suite | Mécanisme | Vers le parent | Vers le descendant | Test restant |',
    '|---|---|---:|---|---:|---|---|---|---|---|'];
  for(const t of records){
    const link=t.page?'['+t.code+']('+t.page+')':t.code;
    const run='['+t.mode+' '+t.tag.split('-')[0]+'](../evidence/'+t.tag+'.json.gz)';
    lines.push('| '+[link,run,t.levels,t.agency,t.cost,t.trajectory??'—',t.method,t.up,t.down,t.next].join(' | ')+' |');
  }
  return lines.join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const list=rows(),s=render(list);
  if(process.argv[2]==='--write')writeFileSync(target,s);
  assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'),s);
  for(const [mode]of versions)console.log(mode,list.filter(t=>t.mode===mode).length);
}
