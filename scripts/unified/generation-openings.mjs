// G0, read-only examiner. A missing input in the public model is not a
// diagnosis of the missing *cause*. Do not impute any subsequent stage.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {dispatcher} from '../hid/native.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {digest,read,save,check} from './harness.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {compact} from './integrated-reference.mjs';

import {journal} from './generation-journal.mjs';

export const source='ef036a8997285e6f7fe34e3ee633a493c7d780bf';
const dir='docs/unified/',proof=dir+'evidence/';
export const asset=proof+'U834b-openings.json.gz';
const page=dir+'U834-matrice.md';

export async function opening(r,inspect){
  const o=openCode(r.code);
  check(r);
  assert.equal(r.view,'native');assert.equal(o.rights,'development-native');
  const raw=dispatcher(r.seed);
  try{
    const {frame,availableActionIds,level,levelsCompleted,state}=await raw.send({type:'load',code:r.code,level:1});
    assert.equal(level,1);assert.equal(levelsCompleted,0);
    assert.equal(digest({frame,level,levelsCompleted,state,availableActionIds}),r.opening);
    return await inspect({frame,menu:availableActionIds,remaining:r.events[0].proof.remaining});
  }finally{raw.close()}
}

function model(t){
  const b=read(proof+t+'.json.gz');
  const rows=b.items.filter(x=>x.arm==='model');
  assert.equal(rows.length,registry.length);
  const index=new Map(rows.map(x=>[x.origin.code,x]));
  assert.equal(index.size,registry.length);
  return {index,policy:digest(rows[0].policy),revision:rows[0].source};
}
export function firstLack(e,menu){
  const row=journal(e);
  if(row.stage!=='unpublished'||row.demands||row.candidates||row.command)
    return {why:'not-established'};
  const {missing:m}=row,reference=e.reference;
  if(!menu.includes(6)&&m.address==='no-public-address'&&m.mobility==='no-grounded-surface')
    return {why:'unsupported-frame'};
  if(reference?.log?.considered&&reference.log.qualified===0)
    return {why:'unconfirmed-binding',tested:reference.log.considered,aligned:reference.log.aligned};
  if(m.match==='no-explanatory-target')return {why:'no-expected-content'};
  if(m.match==='no-comparable-places')return {why:'no-comparable-sites'};
  return {why:'unpublished'};
}

export function verifyDecision(e){
  const {proof:p,review:r,applied:a,before}=e;
  const cost=(r??a??p).cost;
  assert(cost.branches>=0&&cost.branches<=32);
  for(const [key,limit]of Object.entries(initialEffort())){
    assert(before[key]<=limit&&before[key]>=0);
    assert(cost.spent[key]>=0&&before[key]-cost.spent[key]===cost.left[key]&&cost.left[key]>=0);
  }
  if(p.command){
    assert.deepEqual(a.actual,p.command);
    assert.deepEqual(r.actual,p.command);
  }else assert(!r&&!a);
  return journal(e);
}

export async function matrix(){
  assert.deepEqual(initialEffort(),{search:60000,walks:8,edges:300000,investigations:4,probes:12,tests:12288});
  const integrated=read(proof+'U828-integrated.json.gz'),gaps=read(proof+'U830-losses.json.gz');
  assert.equal(digest(integrated),gaps.source);
  const k=model('U814b-native'),latest=model('U832b-native');
  const rows=[];
  for(const {code,levels,population} of registry){
    const t=k.index.get(code),r=t.result,u=latest.index.get(code);
    const {record}=compact(r,t);
    assert.equal(r.code,code);
    const references={};
    for(const n of ['K','H','R','F']){
      const v=integrated.matrix[n].list.find(x=>x.code===code);
      if(n==='K')assert.deepEqual(record,v);
      for(const f of ['opening','seed','levels'])assert.equal(record[f],v[f]);
      references[n]={won:v.won,steps:v.steps,commands:v.commands,fromK:v.fromK};
    }
    const recent=compact(u.result,u).record;
    assert.equal(r.opening,recent.opening);assert.equal(r.seed,recent.seed);
    const group=r.finished?'complete':r.steps.length?'partial':'silent';
    const gap=gaps.rows.find(x=>x.code===code);
    if(group==='partial')assert(gap&&population==='A');
    const before=digest(r.events);
    const records=r.events.map(verifyDecision);
    assert.equal(digest(r.events),before);
    const row={code,levels,population,group,opening:r.opening,seed:r.seed,references,
      stable:{seal:t.seal,events:before,records},
      latest:{seal:u.seal,won:recent.won,steps:recent.steps,commands:recent.commands}};
    if(gap)row.breakpoint=gap.match;
    if(group==='silent'){
      assert.equal(population,'B');assert.equal(recent.steps,0);
      assert.equal(records.length,1);
      const e=r.events[0],j=records[0],other=verifyDecision(u.result.events[0]);
      assert.equal(j.stage,'unpublished');
      assert.equal(j.rights,'no-anchored-operator');
      assert.equal(j.paid.search,0);assert.equal(j.cuts,0);
      assert.equal(other.stage,j.stage);
      const witness=await opening(r,({frame,menu,remaining})=>({
        signature:digest([frame,menu,remaining]),menu,remaining,diagnostic:firstLack(e,menu)}));
      row.silence={...witness,reference:e.reference?.reason,later:other,
        status:{representation:'unpublished',effect:'unknown',goal:'unknown',method:'unknown',
          instrument:'unknown',evidence:'unknown',permission:'no-denial-observed',budget:'no-cap-observed'}};
    }
    rows.push(row);
  }
  const groups=['complete','partial','silent'].map(c=>rows.filter(x=>x.group===c));
  assert.deepEqual(groups.map(x=>x.length),[15,5,20]);
  assert.deepEqual(groups.map(x=>x.reduce((n,t)=>n+t.levels,0)),[104,40,126]);
  return {source,sources:{integrated:gaps.source,gaps:digest(gaps),k:k.revision,latest:latest.revision},
    policy:{k:k.policy,latest:latest.policy},budget:initialEffort(),rows};
}

const line=a=>'| '+a.join(' | ')+' |';
const motives={
  'unsupported-frame':'Axe ou surface non établis sans clic',
  'no-comparable-sites':'Pas de positions comparables',
  'no-expected-content':'Contenu attendu non déduit',
  'unconfirmed-binding':'Correspondances sans preuve suffisante',
  'unpublished':'Aucune relation publiée'
};
const groupNames={complete:'K terminé',partial:'A en retrait',silent:'B silencieux'};
const costs=v=>[v.branches,v.paid.edges,v.paid.tests];
export function render(data){
  const {rows}=data,b=rows.filter(t=>t.group==='silent');
  const group=id=>b.filter(t=>t.silence.diagnostic.why===id).length;
  const cases=rows.filter(t=>t.breakpoint);
  const all=rows.flatMap(t=>t.stable.records);
  const lines=['# U834b · G0 — Où la première possibilité manque-t-elle ?', '',
    '[Mandat](GSA-generation-autonome-sous-budget.md) · [Reprise](U834-generation.md) · [Journal](evidence/U834b-openings.json.gz) · [Examinateur](../../scripts/unified/generation-openings.mjs)', '',
    'K10 agit sur 20 ouvertures, remporte un premier niveau sur 18 et termine 15 jeux. Ses groupes de 15 réussites, 5 retraits sur A et 20 silences sur B couvrent 104, 40 et 126 niveaux. Les retraits totalisent 5 niveaux sur 40 contre 23 avec la coexistence R. Les silences représentent 126 des 161 niveaux manquants.', '',
    '## Première matrice des 20 silences', '',
    'Sur les vingt premiers écrans publics revérifiés, zéro relation transmise à la décision, zéro besoin construit, zéro projet et zéro développement de trajet. Chaque ouverture a encore ses huit recherches et ses quatre enquêtes. Les vingt silences persistent dans U832. La cause observée est une absence de représentation publiée. Les étapes suivantes, effet, but, méthode, moyen et preuve de faisabilité, restent indéterminées. Aucun refus de droit ou épuisement de budget enregistré. Une limite interne au capteur peut rester invisible.', '',
    'Les sous-groupes indiquent un premier point à tester dans les lectures existantes. Une priorité descriptive les rend disjoints. Les limites peuvent se cumuler. Les coûts sont ceux du premier arrêt de K10. Les numéros de commandes reproduisent le menu public.', '',
    '| Jeu | Niveaux | Menu | Solde | Limite à éprouver | Branches | Arêtes | Vérifications |',
    '|---|---:|---|---:|---|---:|---:|---:|'];
  for(const r of b){
    const {menu,remaining,diagnostic:d}=r.silence;
    lines.push(line([r.code,r.levels,menu.join(' '),remaining,motives[d.why]+
      (d.tested?' ('+d.aligned+' alignements, '+d.tested+' examens)':''),...costs(r.stable.records[0])]));
  }
  lines.push('',
    '- '+group('unsupported-frame')+' sans clic. La lecture des positions adressables ne s’applique pas, la lecture de surface ne fournit pas de mobile situé. Tester un changement local sous déplacement sans présupposer une grille.',
    '- '+group('unconfirmed-binding')+' avec mises en correspondance examinées et non qualifiées. Conserver des hypothèses concurrentes jusqu’à une observation qui les départage.',
    '- '+group('no-expected-content')+' sans cible explicative dans le calcul de répétition. Essayer de prévoir un changement avant d’exiger un but terminal.',
    '- '+group('no-comparable-sites')+' sans positions comparables selon ce même calcul. Comparer des zones et leurs réponses avant de postuler une correspondance complète.', '',
    'Ces pistes restent des décisions de conception. G3 reçoit des pixels, un menu et un solde. Il ne reçoit ni ces catégories, ni un code de jeu, ni un geste historique. Une seconde matrice devra indiquer ce qu’une expérience a effectivement changé. Aucune aide n’a été fournie à ce stade.', '',
    '## Cinq ruptures sur A', '',
    'Alignement de [U830](U830-ouvertures.md) au premier niveau manqué. Les observations communes sont vérifiées jusqu’au premier écart sur ce niveau. Une histoire plus ancienne différente peut encore modifier le comportement. Les colonnes de calcul se rapportent à cet écart. La dernière colonne concerne l’arrêt ultérieur éventuel.', '',
    '| Jeu | Niveau | Gestes communs sur ce niveau | Décision K depuis le départ | Besoins | Possibilités | Branches | Arêtes | Cause finale |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---|');
  for(const r of cases){
    const {level,common,i}=r.breakpoint,records=r.stable.records,z=records[i+common];
    lines.push(line([r.code,level,common,i+common+1,z.demands,z.candidates,z.branches,z.paid.edges,
      records.at(-1).stopped.join(', ')||records.at(-1).rights]));
  }
  lines.push('','## Quarante ouvertures et trois groupes', '',
    'Crédits effectivement obtenus par politique. H est intact. R est la coexistence. F12 signale aussi les seuls crédits de K dans la relève. La dernière colonne compare les empreintes des commandes et retours publics entre K10 et U832. Les résultats de politiques distinctes ne sont jamais réunis en un score.', '',
    '| Jeu | Groupe | Niveaux | H | R | K10 | Gestes K10 | F12 | Dont K | U832 | Gestes U832 | Même suite |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|');
  for(const t of rows){
    const {K,H,F,R}=t.references;
    lines.push(line([t.code,groupNames[t.group],t.levels,H.won,R.won,K.won,K.steps,F.won,F.fromK,
      t.latest.won,t.latest.steps,t.latest.commands===K.commands?'oui':'non']));
  }
  lines.push('', '## Portée et reproduction', '',
    'Lecture passive après décision des '+all.length+' consultations publiées de K10. Les empreintes sont conservées avant et après extraction. Les parties et rejeux antérieurs sont réutilisés. Vingt écrans silencieux sont rechargés, sans y jouer. Ce contrôle ne mesure pas le temps d’un journal actif dans le moteur. Les preuves de configuration, politiques, graines, versions, coûts, motifs et prévisions sont liées par empreinte dans le journal. Le contenu des décisions originales reste dans les [preuves K10](evidence/U814b-native.json.gz) et [U832](evidence/U832b-native.json.gz).', '',
    'Les plafonds vérifiés dans le code sont de 32 branches par consultation. Par épisode, 60 000 développements, 300 000 unités du compteur d’arêtes, 8 recherches, 4 enquêtes, 12 sondes et 12 288 vérifications. Les arêtes incluent des travaux de préparation. Une absence de développement ne signifie pas une lecture gratuite. Aucun changement à H, U447z, D, aux confirmations, au site ni à la relève.', '',
    'Vérifier avec Node 24. Ajouter --write seulement pour la première création de l’archive absente.', '',
    '```sh','node --max-old-space-size=6144 scripts/unified/generation-openings.mjs',
    'node --test tests/unified/generation-openings.test.mjs','```');
  return lines.join('\n')+'\n';
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=await matrix(),text=render(data);
  if(process.argv[2]==='--write'){
    assert(!existsSync(asset)&&!existsSync(page));
    save(asset,data);writeFileSync(page,text);
  }
  assert.equal(digest(read(asset)),digest(data));
  assert.equal(readFileSync(page,'utf8').replaceAll('\r\n','\n'),text);
  console.log('verified',data.rows.length,data.rows.filter(t=>t.silence).length,digest(data));
}