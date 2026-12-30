// Regenerate the current, human-facing section of the single briefing.
// Only completed aggregate trials are read. No rows from the masked
// population enter a training index or a progress report.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {read} from './harness.mjs';
import {verify} from './meaning-transfer.mjs';
import {review} from './admission-comparison.mjs';

const root='docs/unified/';
const record=name=>read(root+'evidence/'+name);
const b='<!-- unified-progress -->',end='<!-- /unified-progress -->';
const number=n=>new Intl.NumberFormat('fr-FR').format(n);
const signed=v=>v>0?'+'+number(v):number(v);
export function aggregate(v,anchor){
  const {baseline:c,qualification:q,totals:t,cost}=v;
  assert.equal(c.key,'U447z');
  assert.equal(c.base,anchor.footprint);
  assert.equal(c.baseSteps,anchor.trajectory);
  assert.equal(v.examined,138);
  assert.equal(t.games,v.examined);assert.equal(t.levels,931);
  assert.equal(t.won,anchor.totals.won+c.gains-c.losses);
  assert.equal(t.finished,anchor.totals.finished+c.additions.length-c.lost);
  assert.equal(c.better+c.worse+c.unchanged,v.examined);
  assert.equal(v.code.literalMatches.length,0);
  assert(v.replay.length&&v.replay.every(t=>/^[a-f0-9]{64}$/.test(t)));
  for(const n of [t.gestures,cost.cpuUs,cost.undo,cost.reset])assert(Number.isSafeInteger(n)&&n>=0);
  assert(q.eligible.length<=c.additions.length);
  return {finished:t.finished,won:t.won,steps:t.gestures,cpu:cost.cpuUs/1e6,undo:cost.undo,reset:cost.reset,
    games:[c.additions.length,c.lost],levels:[c.gains,c.losses],eligible:q.eligible.length,accepted:q.accepted};
}
export function render(tags){
  assert(tags.length>0&&new Set(tags).size===tags.length);
  for(const t of tags)assert(/^U\d+[a-z]+$/.test(t));
  const anchor=record('U447z-verdict.json');
  const rows=tags.map(tag=>({tag,...aggregate(record(tag+'-verdict.json'),anchor)}));
  const last=rows.at(-1);
  const lineage=record('U576a-lineage.json.gz');
  const {base,extensions}=lineage;
  const tests=record('U448e-questions.json.gz');
  assert.equal(tests.cards,base.M.links+extensions.M.links);
  assert.equal(tests.cards,base.P.links+extensions.P.links);
  const saved=record('U574c-reserved.json.gz').summary;
  const opened=record('U575g-comparison.json.gz').runs.active.find(x=>x.code==='M0R0').run;
  const control=record('U571a-native.json.gz').rows.find(x=>x.code==='M0R0').run;
  const transport=record('U587z-comparison.json');
  const unaltered=record('U594u-native.json.gz');
  review(unaltered);
  const ordinary=unaltered.trials.at(-1);
  const p=record('U592p-effects.json');
  const paid=mode=>p.totals.find(x=>x.mode===mode).paid;
  const diff=paid('anonymousIndependent')-paid('anonymousExclusive');
  const challenge=record('U593j-paired.json.gz');
  verify(challenge);
  const paired=challenge.results.totals.filter(t=>t.key==='retained');
  const measured=k=>[...new Set(challenge.results.totals.filter(t=>t.key===k).map(t=>t.won))].join(' puis ');
  const out=[
    b,
    '<a id="avancement"></a>',
    '## Avancement du chantier par archétypes',
    '',
    '**Dernière évaluation vérifiée '+last.tag+'** · '+last.finished+'/138 jeux, '+last.won+'/931 niveaux, '+
      number(last.steps)+' commandes dont '+last.undo+' annulations et '+last.reset+' réinitialisations. '+
      'Nouvelles réussites éligibles sur cette édition, **'+last.eligible+'/10**. La référence autonome reste [U447z](evidence/U447z-verdict.json).',
    '',
    '| Lot | Preuve acquise | Question encore ouverte |',
    '|---|---|---|',
    '| [1. Modèles et principes](#filiation-u576) | '+tests.cards+' modèles et '+tests.cards+' principes recensés, '+Object.keys(tests.angles).length+' questions. Sur les '+base.M.links+' couples historiques, les fonctions de '+base.M.observedElsewhere+' modèles et '+base.P.observedElsewhere+' principes sont aussi appelées ailleurs dans le groupe étudié. | Pour '+base.dedicatedAtSourceAndElsewhere+' des '+base.dedicated+' couples à fonctions distinctes et propres, les deux sont appelées sur le jeu source et ensemble dans un autre. Quelle décision dépend des deux ? |',
    '| [2. Sous-objectif et reprise](#comparaison-u575) | M0R0, diagnostic ouvert, finit '+opened.won+'/6 en '+opened.count+' gestes au lieu de '+control.count+'. Sur le panel, la reprise économise '+number(-transport.effects.gestures.resumption)+' gestes. | Réussir un univers inédit grâce au sous-objectif. |',
    '| [3. Anticipation](#controle-u574) | '+saved.active.solved+'/'+saved.active.situations+' situations construites réservées réussies, '+saved.noRead.solved+' sans lecture, '+saved.immediate.solved+' en imposant une utilité immédiate. | '+saved.active.open+' situations restent ouvertes. Le bénéfice indépendant en jeu reste à mesurer. |',
    '| [4. Enquête et décision](#affectations-u592) | À noms masqués pour un seul raisonnement, les affectations compatibles économisent '+diff+' gestes sur deux admissions. | Sur chacune des deux [palettes modifiées](#comparaison-u593), partir à la recherche de la cause donne '+measured('retained')+' niveaux sur 12, contre '+measured('retainedWait')+' en attendant un exemple. |',
    '| [5. Révision des méthodes](#signes-u593) | Sur les deux jeux transformés, garder les mesures vérifiées après retour exact rétablit '+(paired[0].won-challenge.results.totals.find(t=>t.key==='joint').won)+' niveaux sur la première palette. | Vérifier les changements de contexte et les interactions avec les autres compétences. |',
    '| [6. Extension et coopération](#interaction-ht-u587) | HT intégré, '+number(transport.replayed)+' gestes contrôlés sur quatre passages. Interaction sur les niveaux de '+signed(transport.effects.won.interaction)+'. | Dans [U594s](#questions-u595), '+ordinary.counts.guardedLearning.received+' observations partagées sur les '+ordinary.summary.games+' admissions intactes, '+ordinary.counts.guardedLearning.fromOther+' geste en faisant usage. Examiner si le plan demande le même effet que celui appris. |',
    '',
    '| Essai masqué | Jeux | Niveaux | Gains / pertes de jeux | Gains / pertes de niveaux | Gestes | CPU observé en s | Nouvelles réussites éligibles |',
    '|---|---:|---:|---:|---:|---:|---:|---:|'];
  for(const t of rows)out.push('| ['+t.tag+'](evidence/'+t.tag+'-verdict.json) | '+t.finished+' | '+t.won+' | '+t.games.join(' / ')+' | '+t.levels.join(' / ')+' | '+number(t.steps)+' | '+number(t.cpu)+' | '+t.eligible+' |');
  out.push('','Les écarts sont calculés face à U447z, sans cumuler plusieurs fois le même jeu. Les diagnostics ouverts et les transformations de jeux connus sont exclus de l’objectif de dix réussites indépendantes. Les temps CPU isolés restent sensibles à la charge. Les taux historiques qui suivent ont chacun leur propre périmètre.','',end);
  return out.join('\n');
}
export function insert(text,value){
  const a=text.indexOf(b),z=text.indexOf(end);
  if(a===-1&&z===-1){
    const location=text.indexOf('[Priorité U427');
    assert(location>0);
    return text.slice(0,location)+value+'\n\n'+text.slice(location);
  }
  assert(a>=0&&z>a&&a===text.lastIndexOf(b)&&z===text.lastIndexOf(end));
  return text.slice(0,a)+value+text.slice(z+end.length);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const path=root+'README.md',text=readFileSync(path,'utf8').replaceAll('\r\n','\n');
  const [mode,...tags]=process.argv.slice(2);
  const value=render(tags);
  if(mode==='--write')writeFileSync(path,insert(text,value));
  else if(mode==='--check')assert.equal(insert(text,value)===text,true);
  else throw Error('Use --check or --write followed by the approved verdict tags');
  console.log(value.split('\n')[4]);
}
