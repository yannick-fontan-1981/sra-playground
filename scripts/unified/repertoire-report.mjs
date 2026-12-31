// Generated from the four development series. No access to other games.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {writeFileSync,readFileSync} from 'node:fs';
import {verifyStudy} from './repertoire-series.mjs';
import {read} from './harness.mjs';
const prefix='docs/unified/evidence/';
const archive=k=>read(prefix+'U665'+k+'-repertoires.json.gz');
const mean=(array)=>array.reduce((a,b)=>a+b,0)/array.length;
const keys=(r)=>[r.code,r.view,r.hash,r.choices,r.review];
function marked(m){return m>0?'+'+m:String(m)}
function amount(t){return t.toFixed(2).replace('.',',')}
function action(step){
  if(!step)return 'arrêt';
  const p=step.point;
  return String(step.action)+(p?'('+p.x+','+p.y+')':'');
}
function changed(first){
  return first.at+' · '+action(first.old)+'→'+action(first.issued);
}
function count(r,name){
  const {audit}=r;
  let n=0;
  const steps=new Set();
  for(const [order,id]of audit.calls){
    const uses=(audit.definitions[id].used??[]).filter(x=>x===name).length;
    if(uses){steps.add(order);n+=uses}
  }
  return [n,steps.size];
}

export function evaluate(){
  const [sizes,native,transformed,exchange]=['b','c','d','g'].map(archive);
  const [,individual,variants]=[sizes,native,transformed,exchange].map(verifyStudy);
  const control=native.arms.allRecorded;
  assert.deepEqual(sizes.arms.allRecorded.records.map(keys),control.records.map(keys));
  const codes=control.records.map(r=>r.code);
  const withdrawals=Object.entries(native.interventions).map(([arm,name])=>{
    const ref=native.arms[arm];
    const contrast=individual.pair('allRecorded',arm);
    const cells=control.records.map((r,i)=>{
      const [uses,steps]=count(r,name);
      const d=contrast.differences.find(t=>r.code===t.code);
      const v=ref.records[i];
      return {uses,steps,credit:r.won,won:v.won,delta:v.won-r.won,
        changed:r.hash!==v.hash,first:d?.first,stop:v.stop??v.stopped};
    });
    const n=cells.reduce((s,c)=>s+c.uses,0);
    assert.equal(n,individual.measured.allRecorded.forms[name]);
    return {name,n,cells,metrics:ref.metrics,loss:contrast.lost,gain:contrast.gained,
      finished:control.metrics.finished-ref.metrics.finished};
  }).sort((a,b)=>b.loss-a.loss||a.name.localeCompare(b.name,'en'));
  const cycle=[];
  for(let k=0;k<4;k++){
    const selected=Object.keys(exchange.arms).filter(s=>Number(s.slice(4))%4===k);
    assert.equal(selected.length,8);
    const t=exchange.arms[selected[0]];
    const times=selected.map(key=>exchange.arms[key].metrics.cpuUs/1e6);
    const identical=selected.filter(key=>exchange.arms[key].records.every((r,i)=>t.records[i].hash===r.hash));
    cycle.push({selected,identical,totals:t.metrics,credits:t.records.map(r=>r.won),
      meanCPU:mean(times),range:[Math.min(...times),Math.max(...times)]});
  }
  const historic=read(prefix+'U664d-projects.json.gz').arms.jointRanking;
  const controls=Object.entries(transformed.arms).map(([k,arm])=>{
    const same=arm.records.filter((r,i)=>historic.records[i].hash===r.hash);
    if(k!=='jointRanking')assert.equal(variants.pair('jointRanking',k).differences.length,0);
    return {k,n:same.length,metrics:arm.metrics};
  });
  return {codes,withdrawals,cycle,controls,normal:control.metrics,exchange,
    all:[sizes,native,transformed,exchange].map(series=>Object.values(series.arms).reduce(
      (a,b)=>({attempts:a.attempts+b.metrics.attempts,steps:a.steps+b.metrics.actions}),
      {attempts:0,steps:0})),sources:[sizes,native,transformed,exchange].map(t=>Object.values(t.sources)[0])};
}

export function render({codes,withdrawals,cycle,controls,normal,exchange,all,sources}){
  const doc=[];
  const p=(s='')=>doc.push(s);
  function row(...items){p('| '+items.join(' | ')+' |')}
  function table(title,...columns){row(title,...columns);row('---',...columns.map(()=> '---:'))}
  p('# U665 · Requêtes, décisions et crédits par forme du répertoire');
  p();
  p('Dix départs de développement. Lecteur isolé, sans mémoire entre niveaux. Les appels et les retraits sont mesurés séparément. Aucun nouveau jeu indépendant évalué ici. Les 35 formes proviennent de U664b. Les requêtes sans proposition et les retours des commandes sont inclus.');
  p();
  table('Série','Départs','Commandes rejouées','Révision');
  for(const [i,s]of ['Taille','Retraits','Transformations','Échanges'].entries()){
    const src=sources[i];
    row('['+s+'](evidence/U665'+'bcdg'[i]+'-repertoires.json.gz)',all[i].attempts,all[i].steps,
      '['+src.slice(0,9)+'](https://github.com/yannick-fontan-1981/sra-playground/commit/'+src+')');
  }
  p();
  p('## Effet du retrait de chaque forme');
  p();
  p('Δ par rapport aux 900 formes. Une cellule « · » conserve la trajectoire. « = » indique un geste ou un arrêt différent sans changement de crédit. Une même perte peut provenir de plusieurs retraits. Les colonnes de pertes ne sont donc pas additives. Les jeux terminés sont dénombrés à nouveau pour chaque parcours.');
  p();
  table('Forme retirée','Jeux /10','Niveaux /80','Gestes',...codes);
  row('Aucun retrait',normal.finished,normal.won,normal.actions,...withdrawals[0].cells.map(t=>t.credit));
  for(const w of withdrawals){
    row('`'+w.name+'`',w.metrics.finished,w.metrics.won,w.metrics.actions,...w.cells.map(c=>c.delta?marked(c.delta):c.changed?'=':'·'));
  }
  p();
  p('## Mobilisation avant tout retrait');
  p();
  p('Chaque cellule donne le nombre de contributions dans les réponses suivies du nombre de tours distincts concernés, réflexion, émission et retour compris. Une forme peut être utilisée plusieurs fois par tour, y compris au cours d’un examen sans geste émis.');
  p();
  table('Forme','Contributions','Jeux avec appel','Jeux avec geste changé','Jeux avec crédit changé',...codes);
  for(const w of withdrawals)row('`'+w.name+'`',w.n,w.cells.filter(c=>c.uses).length,
    w.cells.filter(c=>c.changed).length,w.cells.filter(c=>c.delta).length,...w.cells.map(c=>c.uses?c.uses+'/'+c.steps:'·'));
  p();
  p('## Premières divergences');
  p();
  p('Le rang part de 1 depuis l’ouverture du jeu. Les numéros sont les commandes publiques. Un arrêt peut être la première différence. Les écarts ultérieurs sont les résultats des deux parcours indépendants.');
  p();
  table('Retrait','Départ','Rang · témoin → retrait','Δ niveaux','Fin du parcours après retrait');
  for(const w of withdrawals)for(const [i,t]of w.cells.entries())if(t.changed)
    row('`'+w.name+'`',codes[i],changed(t.first),marked(t.delta),t.stop);
  p();
  p('## Échanges croisés à 300 formes');
  p();
  p('Pour chaque bit actif, une place de même sujet accueille la forme étudiée. Deux fonds fixes, 16 masques par fond. Les bits 1 et 2 activent respectivement le mode et la réfutation. La table regroupe seulement les trajectoires dont les empreintes concordent. La moyenne CPU agrège huit exécutions en concurrence sur la machine.');
  p();
  table('Bit','Forme étudiée','Autre forme');
  for(const [i,e]of exchange.exchanges.entries())row(1<<i,'`'+e.id+'`','`'+e.place+'`');
  p();
  table('Mode / réfutation','Identiques /8','Jeux','Niveaux','Gestes','CPU moy. (s)',...codes);
  for(const [i,c]of cycle.entries())row((i&1?'oui':'non')+' / '+(i&2?'oui':'non'),c.identical.length,
    c.totals.finished,c.totals.won,c.totals.actions,amount(c.meanCPU),...c.credits);
  const interaction=f=>f(cycle[3])-f(cycle[1])-f(cycle[2])+f(cycle[0]);
  row('Interaction','·',marked(interaction(t=>t.totals.finished)),marked(interaction(t=>t.totals.won)),
    marked(interaction(t=>t.totals.actions)),'·',...codes.map((_,i)=>marked(interaction(t=>t.credits[i]))));
  p();
  p('## Contrôles sur les 100 transformations');
  p();
  p('Les variations perceptives sont des situations dérivées des dix ouvertures. Le nombre identique est calculé par rapport au parcours correspondant de U664d. Les CPU et pics de mémoire dépendent de la charge et de l’instrumentation.');
  p();
  table('Groupe','Identiques /100','Jeux','Niveaux','Gestes','Développements','Transitions','CPU (s)','p95 hors perception et recherche (ms)','Pic (Mio)');
  for(const {k,n,metrics:m}of controls)
    row(k,n,m.finished,m.won,m.actions,m.expanded,m.transitions,amount(m.cpuUs/1e6),amount(m.clock.other.p95),amount(m.memoryKiB.max/1024));
  p();
  p('Le calcul direct, les budgets et les sélections sont définis dans le [protocole](U649-protocole.md). La taille minimale suffisante n’est pas établie. La sélection des 35 mobilisées est rétrospective. Les capteurs et les autres calculs du moteur restent disponibles. Un effet nul en retrait individuel ne démontre pas que plusieurs retraits simultanés seront sans conséquence.');
  p();
  p('Recalcul et vérification avec Node 24 par `node scripts/unified/repertoire-report.mjs`. Le paramètre `--write` régénère cette page.');
  return doc.join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const output='docs/unified/repertoire.md';
  const doc=render(evaluate());
  if(process.argv[2]==='--write')writeFileSync(output,doc);
  else assert.equal(doc,readFileSync(output,'utf8').replaceAll('\r\n','\n'));
}
