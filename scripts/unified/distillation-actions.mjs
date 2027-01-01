// Offline inspection only. All predictions are read from the archived
// pre-choice packet. No native episode or hidden image is imported here.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {asset,credits} from './distillation-verdict.mjs';
const target='docs/unified/distillation/gestes.md';
const need={
  'arrival-alone':'arrivée','leave-no-gap':'couverture','all-associated-or-less':'libération',
  'orientation/1':'sens +','orientation/-1':'sens −','agent-marks':'acteurs',
  'cargo-marks':'charges','concurrent-marks':'ensemble','supported-pattern/0':'conformité'
};
const updates={
  'no-lasting-mark':'sol rétabli','distinguishing-mark':'trace durable',
  'affected-subset':'portée mesurée','measured-transfer':'échange mesuré',
  'no-end-measured':'extrémités muettes','disputed-underlay':'sol contesté','local-refusal':'refus local'
};
const pos=p=>'('+p.join(', ')+')';
const token=x=>x.d===6?pos(x.p):'A'+x.d;
const state=s=>'a'+s.turn+' ['+s.agents.join(',')+']'+(s.boxes.length?' / '+s.boxes.map(v=>v.join(',')).join(' · '):'');
function predicted(f){
  switch(f.change){
    case 'relative-position':return state(f.ways.find(t=>t.effect==='expected').state);
    case 'local-repair':return 'correction '+f.where;
    case 'delivery':return 'dépôt '+f.pair.join(' → ');
    case 'enclosure':return 'sélection '+pos(f.at);
    case 'distinguish-end':return 'départager '+f.ends.map(pos).join(' et ');
    case 'credit':return 'validation';
    case 'arrival':return 'site '+(f.parallel?.expected??f.target);
    default:throw Error(f.change);
  }
}
function outcome(t){
  if(t.terminal)return 'niveau franchi';
  let x;
  switch(t.relation){
    case 'contact':
      x=(t.at!=null?'site '+t.at:'position incertaine')+
        (t.condition?' · '+t.condition.count+' lié(s)'+(t.condition.released?', libéré':''):'');
      break;
    case 'mobility':x=t.actual?state(t.actual):'position incertaine';break;
    case 'match':x='sites '+t.changed.join(', ')+' · '+t.remaining+' effet(s) possible(s)';break;
    case 'exchange':
      x=t.selected?'sélection '+t.selected.join(','):t.delivered?'dépôt '+t.delivered.join(' → '):'test';
      break;
    default:throw Error(t.relation);
  }
  if(t.revision)assert(Object.hasOwn(updates,t.revision));
  return x+(t.revision?' · '+updates[t.revision]:'');
}
export function row(e,j){
  const p=e.proof;
  const sources=p.requests.filter(x=>p.project.scope.includes(x.id));
  const [k]=new Set(sources.map(x=>x.rel));
  const f=p.forecasts.find(x=>({mobility:['relative-position'],contact:['arrival'],
    exchange:['delivery','enclosure','credit','distinguish-end'],match:['local-repair']})[k].includes(x.change));
  const r=e.review.reads.find(t=>t.relation===k);
  const assessment=e.review.credit?'crédit':({confirmed:'accord',contradicted:'démenti',unmeasured:'inconnu'})[r.status];
  assert(f&&assessment&&sources.length);
  const intents=sources.map(v=>{assert(Object.hasOwn(need,v.end));return need[v.end]});
  const rivals=[...new Set(p.decision.rows.filter(x=>x.index!==p.decision.chosen)
    .map(x=>token(p.candidates.find(c=>c.index===x.index).first)))];
  return '| '+[j+1,intents.join(' et '),p.decision.rows.length,p.project.steps.length,token(p.command),
    rivals.join(' / ')||'—',
    predicted(f),outcome(r),assessment,e.review.cost.branches].join(' | ')+' |';
}
export function render(data){
  const records=data.items.filter(x=>x.arm==='model'&&x.result.finished);
  const pages=[];
  let count=0;
  for(const {origin,result:r}of records){
    assert.equal(r.seal,digest(r.events));
    const {levels}=data.report.register[origin.code];
    assert.equal(digest(levels),digest(credits(r)));
    const entries=[];
    for(const x of levels){
      entries.push('### '+origin.code+' · niveau '+x.level,'',
        '| Geste | Projet retenu | Choix | Horizon | Commande | Autres débuts | Prévision | Retour | Verdict | Branches |',
        '|---:|---|---:|---:|---|---|---|---|---|---:|');
      for(let j=x.start-1;j<x.at;j++){entries.push(row(r.events[j],j));count++}
      for(const z of x.parallel){
        entries.push('','Au geste '+z.at+', la lecture supplémentaire du contact est '+
          (z.status==='contradicted'?'contredite':'sans mesure')+'. Elle est distincte de la projection de mobilité.');
      }
      entries.push('');
    }
    pages.push('## '+origin.code,'','[Fiche de distillation]('+origin.code+'.md)','',...entries);
  }
  return ['# Propositions et retours consignés avant et après les gestes','',
    '[Bilan U768](../U768-distillation.md) · [Données intégrales](../evidence/U768b-native.json.gz) · [Registre](registre.md)','',
    'Sur les '+records.length+' jeux terminés par K, ces '+count+' lignes associent la prévision précédant chaque commande à son retour. Un accord concerne cet effet local. Un crédit confirme le passage du niveau, sans observation du dernier effet intermédiaire. Cette lecture ne remplace ni une proposition HID indépendante ni sa validation sémantique.','',
    'Le projet regroupe les hypothèses compatibles avec la suite choisie. Choix compte les lignes de comparaison et horizon les commandes projetées, geste courant compris. Les autres débuts sont les premières commandes distinctes des projets concurrents, qui peuvent partager le même début. Une coordonnée désigne un clic, A une commande du menu. Les sites sont locaux à la représentation. Pour la mobilité, a désigne le participant actif, les crochets les positions des acteurs et la suite les positions des charges par classe. Les branches incluent le retour.','',
    records.map(t=>'['+t.origin.code+'](#'+t.origin.code.toLowerCase()+')').join(' · '),'',...pages].join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const text=render(read(asset));
  if(process.argv[2]==='--write')writeFileSync(target,text);
  assert.equal(readFileSync(target,'utf8').replaceAll('\r\n','\n'),text);
  console.log(text.split('\n').filter(s=>/^\| [0-9]/.test(s)).length,'gestures');
}
