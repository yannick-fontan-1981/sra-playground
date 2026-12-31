// Offline consistency checks and per-case ledger, never read by a player.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read} from './harness.mjs';
import {verifyRelations} from './relation-series.mjs';

const number=v=>v.toFixed(2).replace('.',',');
const archive=k=>read('docs/unified/evidence/U666'+k+'-relations.json.gz');

function merge(rows){
  const sums={};
  for(const r of rows)for(const [k,v]of Object.entries(r)){
    if(typeof v==='number')sums[k]=(sums[k]??0)+v;
    else{
      sums[k]??={};
      for(const [key,n]of Object.entries(v))sums[k][key]=(sums[k][key]??0)+n;
    }
  }
  return sums;
}
export function seriesData(k){
  const data=archive(k);
  const {measured,pair}=verifyRelations(data);
  const totals=Object.fromEntries(Object.entries(measured).map(([id,rows])=>[id,merge(rows)]));
  const contrasts=pair('minusFour','linkedFour');
  const identical=id=>data.arms[id].records.every((r,i)=>r.hash===data.arms.jointRanking.records[i].hash);
  const commands=Object.values(data.arms).reduce((a,t)=>a+t.metrics.actions,0);
  return {data,measured,totals,contrasts,identical,commands};
}
function entry(v){
  if(!v)return 'arrêt';
  return v.point?'('+v.point.x+','+v.point.y+')':String(v.action);
}
export function describe(native,variants){
  const text=[];
  const p=(s='')=>text.push(s);
  const row=(...items)=>p('| '+items.join(' | ')+' |');
  const table=(key,...columns)=>{row(key,...columns);row('---',...columns.map(()=>'---:'))};
  p('# U666 · Remplacer une comparaison manquante pendant une partie');
  p();
  p('Lecteur seul. Les dix départs et leurs variations sont des cas de développement. Les huit chemins n’ont pas été testés sur des jeux indépendants. [Critères et reproduction](U649-protocole.md) · [Code de la campagne](https://github.com/yannick-fontan-1981/sra-playground/commit/'+native.data.sources.jointRanking+') · [Contrôle des séries](../../scripts/unified/relation-report.mjs).');
  p();
  p('La table de propriétés a été induite hors jeu. La question portant sur deux lignes reste formulée par le lecteur, avec les attributs et les égalités à respecter. Les propriétés de ports servent à trouver une fonction ou trois opérations compatibles. Le choix des attributs et le déclencheur de la question restent programmés. La vérification indépendante réénumère toutes les paires et tous les premiers démentis des colonnes réellement mesurées.');
  p();
  p('Le retrait double enlève la réfutation et la discrimination des cas. Le retrait quadruple supprime aussi les deux autres réponses en un appel. Le contrôle plat interdit de composer. Les cas noEqual, noDifference et noJoin enlèvent respectivement les deux producteurs de chaque étape après le retrait quadruple. Les routes 0 à 7 laissent exactement un producteur par étape. La chaîne obtenue est lue dans les appels, pas dans le nom du contrôle.');
  p();
  for(const [label,study,file]of [['Natif ouvert',native,'b'],['Transformations',variants,'d']]){
    p('## '+label);
    p();
    p('['+study.commands+' commandes rejouées](evidence/U666'+file+'-relations.json.gz). La colonne Δ parcours indique les empreintes différentes de jointRanking. Les demandes non instrumentées sont indiquées par un tiret. Les groupes n’ont pas été alternés pour la performance. Une durée inférieure en exécution concurrente ne démontre pas une accélération.');
    p();
    table('Bras','Jeux','Niveaux','Gestes','Δ parcours','Réponses','Hors budget','Indisponibles','Branches max.','CPU (s)','Pic (Mio)');
    for(const [key,v]of Object.entries(study.data.arms)){
      const m=v.metrics;
      const d=v.records.filter((r,i)=>r.hash!==study.data.arms.jointRanking.records[i].hash).length;
      const c=study.totals[key];
      row(key,m.finished,m.won,m.actions,d,...['found','budget','missing'].map(k=>c?c.status[k]??0:'—'),
        m.maxBranches,number(m.cpuUs/1e6),number(m.memoryKiB.max/1024));
    }
    p();
    p('### Mesures et solutions retenues');
    p();
    table('Bras','Tours sollicités','Appels de branches','Vérifications','Dont accès aux ports','Opérations ayant fourni les réponses');
    for(const [key,t]of Object.entries(study.totals)){
      if(!t.commands)continue;
      row(key,t.commands,t.branches,t.checks,t.lookups,Object.entries(t.operations).map(([name,n])=>n+' × '+name).join(', ')||'aucune');
    }
    p();
    p('### Coûts des calculs en millisecondes par observation');
    p();
    p('Cellules en médiane / p95 / maximum. La consultation et la description peuvent être incluses dans d’autres mesures. Ne pas additionner les colonnes.');
    p();
    const fields=Object.keys(study.data.arms.jointRanking.metrics.clock);
    table('Bras','Développements','Transitions',...fields);
    for(const [id,v]of Object.entries(study.data.arms)){
      const m=v.metrics;
      row(id,m.expanded,m.transitions,...fields.map(k=>{const a=m.clock[k];return [a.median,a.p95,a.max].map(number).join(' / ')}));
    }
    p();
  }
  p('## Premier écart après privation et récupération');
  p();
  p('Rang depuis la première image. Le premier geste différent peut être un arrêt. Une absence de changement des pixels au geste suivant ne suffit pas à attribuer sa contribution à la résolution.');
  p();
  table('Départ','Moment','Sans lien','Avec lien','Δ niveaux','Réponses en trois appels','Budgets épuisés','Prédictions incompatibles');
  for(const [i,r]of native.data.arms.linkedFour.records.entries()){
    const gap=native.contrasts.differences.find(t=>t.code===r.code);
    const t=native.measured.linkedFour[i],f=gap?.first;
    row(r.code,f?.at??'·',f?entry(f.old):'·',f?entry(f.issued):'·',gap?.delta??0,
      t.status.found??0,t.status.budget??0,t.refutations);
  }
  p();
  p('## Vérification des données');
  p();
  p('Le nombre de prédictions incompatibles compte les lectures de lignes, avec répétition. Sept demandes natives manquent de budget avant la première consultation sur le même départ. Une paire non calculée n’est jamais interprétée comme une preuve négative. Recalculer par `node scripts/unified/relation-report.mjs`. Ajouter `--write` pour régénérer cette page.');
  return text.join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const file='docs/unified/relations.md';
  const doc=describe(seriesData('b'),seriesData('d'));
  if(process.argv[2]==='--write')writeFileSync(file,doc);
  else assert.equal(doc,readFileSync(file,'utf8').replaceAll('\r\n','\n'));
}
