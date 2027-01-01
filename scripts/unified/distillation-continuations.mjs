// Examiner on the authorized native archive. A verdict on an observed
// consequence gives no authority to the model and is not a causal gain.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {asset,source} from './service-order-verdict.mjs';
import {read,digest} from './harness.mjs';
import {propose,judge,snapshot} from './distillation-interpretations.mjs';
const dir='docs/unified/distillation/';
const total=(items,fn)=>items.reduce((n,t)=>n+Number(fn(t)??0),0);
const words=array=>array.join(' / ')||'—';
const list=array=>array.join(', ')||'—';
const line=cells=>'| '+cells.join(' | ')+' |';

export function audit(r){
  assert(r.finished&&r.levels===r.won);
  assert.equal(r.steps.length,r.events.length);
  const rows=[],episodes=[];
  let previous,level=1,local=0;
  for(const [i,e]of r.events.entries()){
    const {proof:p,review:v}=e;
    assert.equal(r.steps[i].level,level);
    const c=propose(p);
    const y=judge(c,v);
    assert.deepEqual(p.command,v.actual);
    if(previous?.review.continued){
      assert.deepEqual(p.project.steps,previous.proof.project.steps.slice(1));
      if(c.kind==='movement')assert(p.project.revalidated);
    }
    if(local&&c.kind==='movement'){
      const observed=previous.review.reads.find(t=>t.relation==='mobility').actual;
      assert.equal(identify(c.from),identify(observed));
    }
    const row={i:i+1,level,local:++local,c,y,opening:!previous?.review.continued,
      finish:v.credit,resume:v.continued,branches:v.cost.branches};
    rows.push(row);
    if(v.credit){
      assert.equal(r.cost[level-1],local);
      episodes.push(rows.slice(-local));
      level++;local=0;
    }
    previous=e;
  }
  assert.equal(episodes.length,r.levels);
  assert(!local);
  return {rows,episodes};
}
export function measure(rows){
  return {steps:rows.length,initial:total(rows,t=>t.opening),offers:total(rows,t=>t.c.plans>1),
    actions:total(rows,t=>t.c.alternativeActions.length>0),hypotheses:total(rows,t=>t.c.rivals.length>0),
    exact:total(rows,t=>t.y.status==='accord'),other:total(rows,t=>t.y.status==='autre effet'),
    wrong:total(rows,t=>t.y.status==='démenti'),unknown:total(rows,t=>t.y.status==='inconnu'),
    ties:total(rows,t=>t.y.tie),secondary:total(rows,t=>t.y.secondary),
    law:total(rows,t=>t.y.newLaw),narrowed:total(rows,t=>t.y.narrowed),created:total(rows,t=>t.y.created),
    obscured:total(rows,t=>t.y.hidden),overlays:total(rows,t=>t.y.overlays>0)};
}
export function useOfSupports(rows){
  const results=[];
  for(const [i,t]of rows.entries()){
    if(!t.y.actual)continue;
    const observed=t.y.actual.bridges;
    for(const site of observed.filter(x=>!t.c.from.bridges.includes(x))){
      const visible=rows.slice(i+1).filter(r=>r.y.actual);
      const on=(s,key)=>s[key].includes(site);
      const reached=visible.find(x=>on(x.y.actual,'agents'));
      const cargo=visible.find(x=>on(x.y.actual,'crates'));
      const vacant=visible.find(x=>reached&&x.i>reached.i&&
        !on(x.y.actual,'agents')&&!on(x.y.actual,'crates')&&on(x.y.actual,'bridges'));
      const disputed=visible.find(x=>!on(x.y.actual,'bridges')&&!on(x.y.actual,'agents')&&
        !on(x.y.actual,'crates'));
      results.push({at:t.i,site,expected:t.c.forecast.bridges.includes(site),actor:reached?.i,
        load:cargo?.i,again:vacant?.i,disputed:disputed?.i});
    }
  }
  return results;
}
function renderPlan(t){
  const {c,y}=t;
  const kind=t.opening?'projet':'suite';
  const selected=c.need+' · '+kind+' '+c.steps;
  const mark=y.status==='accord'&&y.hidden?'avec maintien supposé':y.status;
  const alternatives=c.alternativeActions.length?' · autres '+words(c.alternativeActions):'';
  const next=t.finish?'clôture':t.resume?'garder':'replanifier';
  return line([t.i+' ('+t.local+')',selected,c.op+alternatives,c.expected,words(c.rivals),y.observed,
    y.detail,mark+' · '+next,t.branches]);
}
function legend(r,rows,ref){
  const m=measure(rows),moves=rows[0].c.kind==='movement';
  const s=['# '+r.code+' · Vérifier chaque prévision de K','',
    ref??'[Fiche]('+r.code+'.md) · [Synthèse](../U797-bilan.md) · [Archive](../evidence/U795b-native.json.gz)','',
    r.won+' niveaux, '+m.steps+' commandes, '+m.initial+' débuts de projet et '+
    (m.steps-m.initial)+' poursuites après relecture. '+m.actions+' occasions avec des premiers gestes distincts au choix final. '+
    m.hypotheses+' commandes avec plusieurs prévisions d’effet. Ces deux nombres répondent à des questions différentes.','',
    m.exact+' accords de la prévision choisie avec la lecture de K, '+m.wrong+' démentis, '+
    m.unknown+' images finales absentes. L’obtention du niveau est contrôlée à part. La dernière colonne indique la largeur utilisée. Le numéro entre parenthèses est local au niveau.',''];
  if(moves)s.push(
    'Le besoin est de placer les acteurs, ou d’éprouver une conséquence sans connaître son destinataire. Le chiffre après « projet » ou « suite » est la longueur restante, geste compris. Les indices de site sont locaux. Les acteurs a0, a1 gardent leur identité. Pour les autres objets, les ensembles indiquent des sites qui se vident ou se remplissent. Aucune identité entre deux charges n’est déduite du seul ordre des sites.','',
    'C désigne les charges, S les appuis, M les mobiles liés et D les dangers supposés. Une ligne de changement omet ce qui reste stable. Dans « Révision », 5→4 signifie que quatre hypothèses de mouvement restent compatibles sur cinq. Un accord sur l’état interprété ne garantit pas que tous les éléments de l’image étaient visibles. Une case masquée peut être contrôlée plus tard.','',
    'A suivi d’un chiffre donne la commande du menu public. Les coordonnées entre parenthèses sont celles des clics en pixels. Un tiret dans les effets concurrents signifie qu’aucun autre état n’a été prévu pour cette commande. Une hypothèse de changement lointain ne vaut pas prévision du changement exact.','');
  else s.push(
    'Le besoin est de rendre les lectures compatibles. Le projet donne le site d’intervention et la longueur restante. Après la portée prévue, + ou − indique le sens de variation. Viennent les sites qui devraient changer et le nombre de désaccords restants. Un même effet peut rester compatible avec plusieurs portées. L’action est un clic en pixels. Les autres clics sont les éventuels débuts de projets concurrents, distincts des autres effets prédits pour le clic choisi.','');
  return s;
}
export function page(r,ref){
  const {episodes,rows}=audit(r),body=legend(r,rows,ref);
  for(const [j,episode]of episodes.entries()){
    const start=episode[0],n=measure(episode);
    body.push('## Niveau '+(j+1),'',
      'Du geste '+start.i+' au '+episode.at(-1).i+'. '+n.exact+' accords, '+n.wrong+' démentis et un crédit final.','');
    if(start.c.from)body.push('État initial de la projection · '+snapshot(start.c.from)+'.','');
    else body.push('Écarts initiaux · '+start.c.opening+'.','');
    body.push('| Geste | Besoin et horizon | Commande | Prévision retenue | Autres effets | Lecture | Révision | Verdict et suite | Branches |',
      '|---:|---|---|---|---|---|---|---|---:|',...episode.map(renderPlan),'');
    for(const t of episode.filter(x=>x.y.altered)){
      body.push('Au geste '+t.i+', écart à la prévision · '+t.y.altered+'. '+
        'Le modèle repart du résultat mesuré au geste '+(t.i+1)+'.','');
    }
    if(!start.c.from)continue;
    const supports=useOfSupports(episode);
    if(!supports.length)continue;
    body.push('### Appuis ajoutés et usage ultérieur','',
      '| Site | Ajout | Prévu | Premier acteur | Première charge | Libre après acteur et encore présent | Contesté |',
      '|---:|---:|---|---:|---:|---:|---:|');
    for(const t of supports)body.push(line([t.site,t.at,t.expected?'oui':'non',t.actor??'—',t.load??'—',
      t.again??'—',t.disputed??'—']));
    body.push('');
  }
  return body.join('\n').trimEnd()+'\n';
}

import {asset as old,credits} from './distillation-verdict.mjs';

function measures(r){
  return r.events.map(({proof:p,review:y})=>({
    chosen:p.command,goal:p.requests.map(t=>t.end),purpose:p.project.scope,
    steps:p.project.steps,forecasts:p.forecasts,reads:y.reads,
    offers:p.decision.rows.length,first:p.candidates.map(t=>t.first)
  }));
}
export function coverage(records,previous){
  const output=[],pages={};
  for(const r of records){
    assert(r.finished&&r.proof.count===r.steps.length);
    const old=previous.find(t=>t.code===r.code);
    const widths=[];
    let note;
    if(old){
      assert.equal(r.hash,old.hash);
      assert.deepEqual(r.steps,old.steps);
      assert.equal(digest(measures(r)),digest(measures(old)));
      for(const [i,t]of r.events.entries()){
        const a=old.events[i].review.cost.branches,b=t.review.cost.branches;
        if(a!==b)widths.push({at:i+1,earlier:a,current:b});
      }
    }else{
      const details=audit(r);
      note=measure(details.rows);
      pages[r.code+'-suite.md']=page(r);
    }
    const levels=credits(r);
    const sum=k=>total(levels,t=>t[k]);
    const checks=levels.flatMap(t=>t.parallel);
    const row={code:r.code,earlier:!!old,hash:r.hash,levels:levels.length,steps:r.steps.length,
      confirmed:sum('confirmed'),contradicted:sum('contradicted'),noImage:sum('unseen'),
      missing:sum('unmeasured'),alternatives:sum('choice'),parallel:checks,widths};
    assert.equal(row.steps,row.confirmed+row.contradicted+row.noImage+row.missing);
    if(note){
      assert.equal(note.exact,row.confirmed);
      assert.equal(note.wrong,row.contradicted);
      assert.equal(note.unknown,row.noImage+row.missing);
      assert.equal(note.offers,row.alternatives);
    }
    output.push(row);
  }
  return {pages,output:output.sort((x,y)=>x.code.localeCompare(y.code,'en'))};
}
function index(rows){
  const table=['# Les parcours complets de K · U795b','',
    '[Bilan U797](../U797-bilan.md) · [Registre des victoires](registre.md) · [Données avec les propositions préalables](../evidence/U795b-native.json.gz)','',
    'La page de chaque jeu distingue les résultats locaux de l’obtention du niveau. La lecture retenue dépend de la demande servie par la commande. Les lectures supplémentaires apparaissent séparément. « Plusieurs » compte les décisions finales où le modèle compare plusieurs propositions, même si leurs premiers gestes concordent.','',
    '| Parcours | Niveaux | Gestes | Plusieurs | Accords | Démentis | Autre absence de mesure | Crédits sans image | Lectures parallèles |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|'];
  for(const r of rows){
    const link=r.earlier?'gestes.md#'+r.code.toLowerCase():r.code+'-suite.md';
    table.push(line(['['+r.code+']('+link+')',r.levels,r.steps,r.alternatives,r.confirmed,r.contradicted,
      r.missing,r.noImage,r.parallel.length]));
  }
  table.push(line(['Total',...['levels','steps','alternatives','confirmed','contradicted','missing','noImage']
    .map(k=>total(rows,r=>r[k])),total(rows,r=>r.parallel.length)]),'',
    'Les sept parcours de la page U768 ont les mêmes gestes, besoins, plans, prévisions, lectures et débuts candidats. Pour ces parcours, les colonnes de largeur restent celles du témoin U768. Changements vérifiés ci-dessous, numérotés depuis le début de la partie.','');
  for(const r of rows)if(r.widths.length)
    table.push('- '+r.code+' · '+list(r.widths.map(t=>t.at+' ('+t.earlier+'→'+t.current+')')));
  table.push('','Lectures parallèles hors du décompte principal','');
  for(const r of rows)for(const t of r.parallel)table.push('- '+r.code+' · geste '+t.at+' · '+t.relation+
    ' · '+({confirmed:'accord',unmeasured:'non mesurée',contradicted:'démentie'})[t.status]);
  table.push('','Le suivi vérifie les hypothèses exprimées et leurs retours codés. Il ne mesure ni la complétude du savoir HID, ni la nécessité de chaque méthode pour gagner. Les dix jeux sont des cas exposés.','');
  return table.join('\n');
}
export function complete(file,ref){
  const data=read(file);
  if(ref)assert.equal(data.index.source,ref);
  return data.items.filter(t=>t.arm==='model'&&t.result.finished).map(t=>{
    assert.equal(t.seal,digest(t.result));
    return t.result;
  });
}
export function render(){
  const {output,pages}=coverage(complete(asset,source),complete(old));
  return {...pages,'parcours.md':index(output)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const write=process.argv[2]==='--write';
  for(const [name,body]of Object.entries(render())){
    if(write)writeFileSync(dir+name,body);
    assert.equal(readFileSync(dir+name,'utf8').replaceAll('\r\n','\n'),body);
    console.log(name,body.length);
  }
}
