// Voluntary publication of the fifteen completed development runs.
// Nothing from this file is returned to the model or used for steering.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest} from './harness.mjs';
import {asset,source} from './term-verdict.mjs';
import {complete,page,audit,measure} from './distillation-continuations.mjs';
import {row} from './distillation-actions.mjs';
import {credits} from './distillation-verdict.mjs';
import {symbols} from './distillation-symbols.mjs';

const dir='docs/unified/distillation/';
const count=(array,fn)=>array.filter(fn).length;
const sum=(rows,k)=>rows.reduce((a,r)=>a+r[k],0);
const table=row=>'| '+row.join(' | ')+' |';
const join=lines=>lines.join('\n').trimEnd()+'\n';
const rate=(n,d)=>d?(100*n/d).toFixed(1).replace('.',',')+' %':'—';
const compare=t=>JSON.stringify([t.d,t.p]);
const ref=r=>'[Fiche]('+r.code+'.md) · [15 parcours](K10.md) · [Archive](../evidence/U814b-native.json.gz)';
const relation={match:'correspondance',mobility:'mobilité',contact:'contact',exchange:'échange',expression:'expression'};
const status={unmeasured:'sans mesure',contradicted:'démentie',confirmed:'confirmée'};
function lineOfInterest(e){
  const p=e.proof;
  const ids=new Set(p.project.scope);
  const goals=p.requests.filter(t=>ids.has(t.id));
  assert.equal(ids.size,goals.length);
  const live=p.decision.rows.find(x=>x.index===p.decision.chosen);
  assert(live);
  assert.deepEqual(live.live.toSorted(),goals.map(t=>t.end).sort());
  const commands=p.decision.rows.map(x=>compare(p.candidates.find(c=>c.index===x.index).first));
  assert.equal(commands[p.decision.rows.indexOf(live)],compare(p.command));
  assert.deepEqual(p.command,e.review.actual);
  const own=e.review.reads.filter(t=>goals.some(x=>t.relation===x.rel));
  assert.equal(own.length,1);
  const probe=p.forecasts.some(f=>f.partial&&f.predictions);
  return {goals:goals.length,distinct:new Set(commands).size,probe:probe&&own[0].status==='confirmed'&&!own[0].terminal,
    correction:own[0].revision,terminal:!!own[0].terminal};
}
export function figures(r){
  assert(r.finished&&r.levels===r.won);
  assert.equal(r.events.length,r.steps.length);
  assert.equal(digest(r.events),r.seal);
  const levels=credits(r),lines=r.events.map(lineOfInterest);
  const a={code:r.code,levels:levels.length,steps:r.steps.length,offers:sum(levels,'choice'),
    distinct:count(lines,t=>t.distinct>1),joined:count(lines,t=>t.goals>1),
    confirmed:sum(levels,'confirmed'),probes:count(lines,t=>t.probe),
    contradicted:sum(levels,'contradicted'),unmeasured:sum(levels,'unmeasured'),
    unseen:sum(levels,'unseen'),revised:count(lines,t=>t.correction),parallel:levels.flatMap(t=>t.parallel).length};
  assert.equal(a.steps,a.confirmed+a.contradicted+a.unmeasured+a.unseen);
  assert(a.probes<=a.confirmed&&a.distinct<=a.offers);
  assert.equal(a.unseen,count(lines,t=>t.terminal));
  return {a,levels};
}
function other(levels){
  const notes=levels.flatMap(x=>x.parallel);
  if(!notes.length)return [];
  return ['## Lectures en parallèle','',
    'Ces lectures du même geste ne créent aucune décision supplémentaire.','',
    ...notes.map(t=>'- Geste '+t.at+' · '+relation[t.relation]+' · '+status[t.status]+'.'),''];
}
function intro(r){
  return ['# '+r.code+' · Vérifier chaque prévision de K','',ref(r),'',
    r.steps.length+' commandes, '+r.levels+' crédits. Le dernier geste de chaque niveau est contrôlé par le crédit. Il manque l’image de son résultat intermédiaire.',''];
}
export function section(r){
  const {a,levels}=figures(r);
  const f=r.events[0].proof.forecasts[0].change;
  const extra=other(levels);
  let md;
  if(f==='pooled-contact'||f==='conditional-repair'){
    const q=measure(audit(r).rows);
    assert.deepEqual([q.exact,q.wrong,q.unknown,q.actions],[a.confirmed,a.contradicted,a.unmeasured+a.unseen,a.distinct]);
    md=join([page(r,ref(r)),...extra]);
  }else if(f==='symbol-substitution'||f==='experiment-on-term'){
    md=join([...intro(r),...symbols(r,levels),...extra]);
  }else{
    const body=[...intro(r),
      '« Choix » compte les projets conservés. Leurs premiers gestes peuvent coïncider. L’horizon compte les gestes projetés, commande courante comprise. Une coordonnée désigne un clic, A une commande du menu. Pour la mobilité, a indique le participant actif, les crochets les positions des acteurs, la suite les charges par classe. Les indices sont locaux au modèle.',''];
    for(const x of levels){
      body.push('## Niveau '+x.level,'',
        '| Geste | Projet retenu | Choix | Horizon | Commande | Autres débuts | Prévision | Retour | Verdict | Branches |',
        '|---:|---|---:|---:|---|---|---|---|---|---:|');
      for(let j=x.start-1;j<x.at;j++)body.push(row(r.events[j],j));
      body.push('');
    }
    md=join([...body,...extra]);
  }
  verifyPage(md,a);
  return {a,md};
}
export function verifyPage(md,a){
  assert(!/\b(undefined|NaN|null)\b/.test(md));
  let active=false,width,seen=0;
  for(const line of md.split('\n')){
    if(line.startsWith('| Geste |')){active=true;width=line.split('|').length;continue}
    if(!line.startsWith('|')){active=false;continue}
    if(!active)continue;
    assert.equal(line.split('|').length,width,line);
    if(line.startsWith('|--'))continue;
    const hit=line.match(/^\| (\d+)(?: \(\d+\))? \|/);
    assert(hit,line);
    assert.equal(Number(hit[1]),++seen);
  }
  assert.equal(seen,a.steps);
  assert.equal(md.split('\n## Niveau ').length-1,a.levels);
}
function entry(a,total=false){
  return table([total?'Total':'['+a.code+']('+a.code+'-K10.md)',a.levels,a.steps,a.joined,a.offers,
    a.distinct,rate(a.distinct,a.steps),a.confirmed-a.probes,a.probes,a.contradicted,a.unmeasured,a.unseen,a.revised,a.parallel]);
}
const action=t=>t?(t.d===6?'('+t.p.join(', ')+')':'A'+t.d):'—';
// Compare the pre-return continuation with the next project only. This
// cannot say what an execution of the discarded continuation would do.
export function apart(old,next){
  let common=0;
  while(common<old.length&&common<next.length&&compare(old[common])===compare(next[common]))common++;
  return {common,description:!old.length?'nouveau projet':common===old.length&&common===next.length?
    'suite identique':!common?'autre geste':'suite modifiée après '+common};
}
export function disputed(r){
  const out=[];
  for(const [i,{proof:p,review:v}]of r.events.entries()){
    if(v.credit)continue;
    for(const t of v.reads.filter(z=>z.status==='contradicted')){
      const own=p.requests.some(x=>p.project.scope.includes(x.id)&&t.relation===x.rel);
      const before=p.project.steps.slice(1),q=r.events[i+1].proof;
      assert.equal(q.scope,p.scope);
      assert.deepEqual(q.command,q.project.steps[0]);
      const after=q.project.steps;
      const {description}=apart(before,after);
      out.push(table([r.code,i+1,own?'principale':'parallèle',relation[t.relation],
        action(p.command),before.length,action(before[0]),after.length,action(after[0]),description]));
    }
  }
  return out;
}
export function pages(records){
  const output={},rows=[];
  for(const r of records.toSorted((a,b)=>a.code.localeCompare(b.code,'en'))){
    const {a,md}=section(r);
    const name=a.code+'-K10.md';
    assert(!Object.hasOwn(output,name));
    output[name]=md;rows.push(a);
  }
  assert(rows.length>0);
  const stats=Object.fromEntries(Object.keys(rows[0]).filter(k=>k!=='code').map(k=>[k,sum(rows,k)]));
  output['K10.md']=join(['# Propositions de K10 et contrôle de leurs résultats','',
    '[Bilan](../U816-bilan.md) · [Registre des deux sens de distillation](registre.md) · [Données](../evidence/U814b-native.json.gz)','',
    rows.length+' parcours complets sur 40 départs exposés, '+stats.levels+' niveaux et '+stats.steps+' commandes. Chaque ligne est calculée sur le même bras de développement. Seuls ses succès complets figurent ici.','',
    'Cliquer sur un jeu pour lire les commandes dans l’ordre. « Conjoint » compte les gestes dont le projet poursuit plusieurs demandes déclarées. « Projets » compte les décisions comparant plusieurs projets dans l’arbitrage final. « Actions » requiert en plus deux premières commandes distinctes. Le taux rapporte ces occasions à tous les gestes, y compris les suites déjà projetées. Il ne mesure pas la couverture HID.','',
    '| Jeu | Niveaux | Gestes | Conjoint | Projets | Actions | Taux | Accords locaux | Changement seul | Démentis | Sans mesure | Crédits sans image | Révisions | Parallèles |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...rows.map(a=>entry(a)),entry(stats,true),'',
    'Accords locaux, changements seuls, démentis, absences de mesure et crédits sans image forment une partition des gestes. L’accord est celui de la lecture qui porte le projet. Le changement seul désigne une substitution avec au moins une valeur inconnue avant le geste. La colonne des révisions indique un signal émis par la lecture principale. Une mise à jour silencieuse de mémoire peut ne pas y apparaître. Les lectures parallèles concernent les mêmes commandes et peuvent s’abstenir.','',
    'Ce contrôle compare la proposition de GSA à son retour codé. Il ne vérifie pas toutes les propriétés visibles, ne mesure pas la part de savoir déjà généralisée et ne démontre aucun transfert indépendant. Les tests de retrait et les limites sont dans les fiches du registre.','']);
  const rowsOfDoubt=records.toSorted((a,b)=>a.code.localeCompare(b.code,'en')).flatMap(disputed);
  output['K10.md']+=join(['','## Que devient le projet après un démenti ?','',
    'Le projet qui précédait la lecture donne la commande prévue juste après le geste mesuré. On lui compare la proposition suivante, dans le même niveau. Un horizon nul signifie qu’aucun autre geste n’était prévu. Une suite identique peut avoir été recalculée. Ces écarts ne mesurent pas l’effet causal d’un autre parcours.','',
    '| Jeu | Geste | Lecture | Objet | Commande | Suite attendue | Début prévu | Nouvelle longueur | Début choisi | Écart |',
    '|---|---:|---|---|---|---:|---|---:|---|---|',...rowsOfDoubt,'']);
  return {output,rows,stats};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {output,stats}=pages(complete(asset,source));
  assert.equal(Object.keys(output).length,16);
  for(const [name,md]of Object.entries(output)){
    if(process.argv[2]==='--write')writeFileSync(dir+name,md);
    assert.equal(readFileSync(dir+name,'utf8').replaceAll('\r\n','\n'),md);
  }
  console.log(JSON.stringify(stats));
}
