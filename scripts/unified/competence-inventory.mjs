// One-way reader for Yannick. Only the reference manifest, public
// decisions and independent replay attestations are joined. Never use
// this output for development on unadmitted titles.
import assert from 'node:assert/strict';
import {join,isAbsolute,relative,dirname} from 'node:path';
import {writeFileSync,readFileSync,realpathSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {Script} from 'node:vm';
import {digest,evidence,read} from './harness.mjs';
import {operations} from './competence-labels.mjs';

const sum=(a,fn)=>a.reduce((n,t)=>n+fn(t),0);
export function classify(step,decision){
  const label=['undo','reset'].includes(step.action)?step.action:decision.modeling?.question?.relation;
  assert(Object.hasOwn(operations,label));
  return label;
}
export function identify(row,receipt,check){
  const {code,won,levels,gestures}=row;
  assert.equal(code,receipt.code);
  assert.equal(check.code,code);
  assert.equal(check.physical,row.physical);
  assert.equal(check.hash,row.hash);
  assert.equal(check.won,won);
  assert.equal(check.count,gestures);
  assert.equal(check.reached.length,won);
  assert.equal(digest(receipt.steps),row.hash);
  assert.equal(receipt.steps.length,gestures);
  const choices=receipt.unified.decisions;
  assert.equal(gestures,choices.length);
  const series=Array.from({length:Math.min(won+1,levels)},(_,i)=>({level:i+1,passed:i<won,actions:{}}));
  const add=(obj,key,n=1)=>{obj[key]=(obj[key]??0)+n};
  const by={},totals={};
  for(const [i,step]of receipt.steps.entries()){
    const decision=choices[i],name=classify(step,decision),line=series[step.level-1];
    assert(line);
    add(line.actions,name);
    const bucket=by[name]??={passed:0,attempted:0,levels:[],examples:[]};
    add(bucket,line.passed?'passed':'attempted');
    if(!bucket.levels.includes(step.level))bucket.levels.push(step.level);
    if(bucket.examples.length<3)bucket.examples.push(i+1);
    if(name!=='undo'&&name!=='reset')add(totals,name);
  }
  assert.deepEqual(totals,receipt.unified.knowledge.factored.operations);
  assert.equal(by.undo?.passed+by.undo?.attempted||0,row.undo);
  assert.equal(by.reset?.passed+by.reset?.attempted||0,row.reset);
  let count=0;
  for(const item of series){
    count+=sum(Object.values(item.actions),n=>n);
    if(item.passed)assert.equal(check.reached[item.level-1],count);
  }
  assert.equal(count,gestures);
  return {code,won,levels,gestures,teacher:row.teacher,undo:row.undo,reset:row.reset,by,
    series:series.filter(t=>Object.keys(t.actions).length),hash:row.hash,physical:row.physical};
}
const file='docs/unified/distillation/';
export function inventory(dir,mode='admitted'){
  const {manifest,rows}=read(evidence+'U209n-milestones.json');
  assert.equal(manifest.view,'native');
  const eligible=rows.filter(r=>(r.won===r.levels)===(mode==='admitted'));
  const proof=read(join(dir,'checked.json.gz'));
  assert.equal(proof.records,rows.length);
  assert.equal(proof.steps,sum(rows,r=>r.gestures));
  const reviewed=read(file+'common-review.json');
  const items=eligible.map(r=>{
    const {receipt,sha256}=read(join(dir,r.code+'.json.gz'));
    assert.equal(digest(receipt),sha256);
    assert.equal(receipt.source,manifest.source);
    assert.equal(receipt.policy,manifest.policy);
    const item=identify(r,receipt,proof.runs.find(t=>t.code===r.code));
    const references=reviewed[r.code]?.links??[];
    item.prior=references.filter(t=>t.model!=='excluded').map(t=>({label:t.relation,text:t.reason,files:t.modules}));
    return item;
  }).sort((a,b)=>b.won/b.levels-a.won/a.levels||a.code.localeCompare(b.code,'en'));
  const games=items.length;
  const stats={games,any:items.filter(r=>r.won).length,won:sum(items,r=>r.won),
    levels:sum(items,r=>r.levels),gestures:sum(items,r=>r.gestures)};
  assert.equal(games,mode==='admitted'?60:78);
  return {manifest:{source:manifest.source,policy:manifest.policy},mode,stats,items};
}
import {focus} from './competence-focus.mjs';
import {measure} from './success-reuse.mjs';
import {readdirSync} from 'node:fs';
function experiments(ids){
  const list=[];
  for(const path of readdirSync(evidence).sort()){
    if(!/^U2(?:1[1-9]|2[0-7])[a-z]+-paired\.json$/.test(path))continue;
    const {results,policies,source}=read(join(evidence,path));
    assert(results.every(t=>ids.has(t.code)));
    const [trial,active]=policies;
    assert(trial.startsWith(active+'without'));
    for(const t of results)if(t.view==='native'){
      list.push({...t,tag:path.split('-')[0],source,removal:trial.slice(active.length+7)});
    }
  }
  return list;
}
function lessons(item,row,profile,trials){
  const {code}=item;
  assert.equal(row.levels,item.levels);
  const intro=focus[code];
  assert(intro);
  const journal=row.guided?readFileSync(file+'hid/'+code+'.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse):[];
  const book=row.guided?undefined:read(file+'decisions/'+code+'.json');
  const count=k=>sum(row.rules,t=>t.verdicts[k]??0);
  const linked=profile.units.filter(t=>t.shared>0).length,cited=profile.units.filter(t=>t.common>0).length;
  const units=row.units.length;
  const texts=row.rules.map(t=>{
    const q=book?.rules[t.name]??journal.find(a=>a.type==='revision'&&a.rule===t.name&&a.definition)?.definition;
    assert(q&&(q.world||q.model)&&q.principle);
    const modules=new Set();
    for(const link of t.references){
      const named=row.units.filter(x=>x.index===link.index).flatMap(x=>x.files);
      for(const file of [...named,...link.files??[]])modules.add(file);
    }
    const wins=t.verdicts.supported??0,partial=t.verdicts.partial??0,lost=t.verdicts.refuted??0;
    assert.equal(wins+partial+lost,t.events);
    return `<details><summary>${esc(t.name)} · ${t.events} geste(s) · ${esc(q.principle)}</summary>
    <p><b>Modèle.</b> ${esc(q.world??q.model)}</p><p><b>Principe.</b> ${esc(q.principle)}</p>
    <p><b>${q.test?'Test':'Autre situation'}.</b> ${esc(q.test??q.second??'Non documenté')}</p>
    <p><b>${q.rival?'Hypothèse concurrente':'Limite'}.</b> ${esc(q.rival??q.exception??'Non documentée')}</p>
    <p>${wins} étayés · ${partial} partiels · ${lost} réfutés</p><code>${esc([...modules].sort().join(' · '))}</code></details>`;
  }).join('');
  let tests=trials.filter(t=>t.code===code);
  const paired=tests.length?`<details><summary>Retraits expérimentaux · ${tests.length} comparaisons natives</summary>
  <p>Pour chaque version, retirer une option puis la réactiver en gardant la même ouverture et la même mémoire. Un parcours identique ne prouve pas l’inutilité générale de l’option.</p>
  <div class="scroll"><table><thead><tr><th>Version et option</th><th>Niveaux sans → avec</th><th>Gestes sans → avec</th><th>Même parcours</th></tr></thead><tbody>
  ${tests.map(t=>`<tr><td>${esc(t.tag)} · ${esc(t.source.slice(0,9))}<code>${esc(t.removal)}</code></td><td>${t.won.join(' → ')}</td><td>${t.steps.join(' → ')}</td><td>${t.same?'Oui':'Non'}</td></tr>`).join('')}
  </tbody></table></div></details>`:'<p><small>Aucune comparaison native dans la série de retraits U211–U227 retenue.</small></p>';
  item.intro=intro;
  item.lesson=`<details><summary>Modèles et principes HID · ${row.rules.length} règles</summary>
  <p>${row.guided?'Journal guidé avec propositions de Codex':'Reconstruction symbolique rétrospective'} · ${row.actions} décisions · ${count('supported')} étayées · ${count('partial')} partielles · ${count('refuted')} réfutées</p>
  ${book?`<p><b>Modèle du monde.</b> ${esc(book.world)}</p><p><b>Principe.</b> ${esc(book.principle)}</p><p><b>Limites.</b> ${esc(book.limits)}</p>`:''}
  ${texts}</details>
  <details><summary>Réutilisation · ${linked}/${units} éléments avec fonction partagée</summary>
  <p>Sur ${units} éléments issus de ${units/2} couples modèle–principe, ${linked} sont rattachés à un module dont une fonction a aussi été appelée dans un autre jeu. Pour ${cited}, ce second jeu cite le module dans sa distillation. Profil U215c.</p></details>${paired}`;
}
export function enrich(sheet){
  assert.equal(sheet.mode,'admitted');
  const records=read(evidence+'U215c-lineage.json.gz');
  const profile=measure();
  const experimentsByGame=experiments(new Set(sheet.items.map(t=>t.code)));
  for(const item of sheet.items){
    const row=records.rows.find(t=>t.code===item.code);
    lessons(item,row,profile.rows.find(t=>t.code===item.code),experimentsByGame);
  }
  const {decisions,rules}=records.summary;
  return `<p><b>Deux relevés distincts.</b> Les gestes par niveau proviennent du socle U209n. La distillation comporte ${fmt(decisions)} décisions historiques, ${fmt(rules)} règles locales et ${profile.links/2} couples modèle–principe. Les parcours des deux relevés peuvent différer.</p>
  <p>Le profil U215c mesure le partage de fonctions sur les jeux admis. ${profile.shared}/${profile.links} éléments renvoient à une fonction exécutée sur plusieurs jeux. ${profile.common}/${profile.links} disposent aussi d’une citation croisée du module. Les ${experimentsByGame.length} comparaisons natives de la série U211–U227 portent sur des options précises dans leurs versions respectives.</p>`;
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>n.toLocaleString('fr-FR');
const label=k=>operations[k][1];
const ranked=actions=>Object.entries(actions).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
const counts=actions=>ranked(actions).map(([k,n])=>'<span title="'+esc(k)+'">'+esc(label(k))+' <b>× '+fmt(n)+'</b></span>').join('');
function card(item){
  const {code,won,levels,teacher,by,series,gestures,prior}=item;
  const status=won===levels?'complete':won?'partial':'open';
  const html=flag=>counts(Object.fromEntries(Object.entries(by).filter(([,b])=>b[flag]).map(([k,b])=>[k,b[flag]])))||'<em>Aucun geste dans cette catégorie</em>';
  const attempts=status==='complete'?'':`<section><h4>Au niveau non franchi</h4>${html('attempted')}</section>`;
  const details=series.map(t=>`<section><h4>Niveau ${t.level} · ${t.passed?'franchi':'non franchi'}</h4>${counts(t.actions)}</section>`).join('');
  const old=prior.length?`<details><summary>Distillation historique · ${prior.length} entrées</summary>
    <p>Les notes ci-dessous décrivent le travail antérieur. Leur présence ne prouve ni son emploi dans ce parcours, ni sa nécessité pour gagner.</p>
    ${prior.map(t=>'<p>'+esc(t.text)+'</p><code>'+esc(t.files.join(' · '))+'</code>').join('')}</details>`:'';
  return `<article data-status="${status}" data-keys=" ${Object.keys(by).join(' ')} " data-old="${teacher?'yes':'no'}">
  <header><h2>${esc(code)}</h2><strong>${won} / ${levels}</strong><small>${teacher?'Professeur initial':'Hors groupe initial'} <i>·</i> ${fmt(gestures)} gestes</small></header>
  ${item.contrast?item.contrast+'\n  ':''}<div class="line"><b style="width:${100*won/levels}%"></b></div>
${item.intro?'  <p><b>'+esc(item.intro)+'</b></p>\n':''}  <div class="cols"><section><h4>Sur les niveaux franchis</h4>${html('passed')}</section>${attempts}</div>
  <details><summary>Geste retenu par niveau</summary>${details}</details>
  ${old}${item.lesson??''}
  <details><summary>Preuves de rejeu</summary><p>Séquence des gestes</p><code>${esc(item.hash)}</code><p>Rejeu natif</p><code>${esc(item.physical)}</code></details>
  </article>`;
}
export function render({stats,mode,manifest,items},note=''){
  const privateSheet=mode==='private';
  const lead=privateSheet?'Jeux encore ouverts':'Jeux terminés';
  const groups=Object.groupBy(Object.keys(operations).filter(k=>items.some(t=>t.by[k])),k=>operations[k][0]);
  const filters=Object.entries(groups).map(([g,keys])=>`<optgroup label="${esc(g)}">${keys.map(k=>'<option value="'+k+'">'+esc(label(k))+'</option>').join('')}</optgroup>`).join('');
  const metrics=Object.entries(groups).map(([name,keys])=>`<tr><th colspan="4">${esc(name)}</th></tr>`+keys.map(k=>{
    const games=items.filter(t=>t.by[k]);
    return `<tr><td>${esc(label(k))} <code>${k}</code></td><td>${games.length}</td><td>${games.filter(t=>t.by[k].passed).length}</td><td>${fmt(sum(games,t=>t.by[k].passed+t.by[k].attempted))}</td></tr>`;
  }).join('')).join('');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; connect-src 'none'">
  <title>HID × GSA · ${lead}</title><style>
  *{box-sizing:border-box}body{font:16px/1.45 system-ui,sans-serif;color:#172f3f;background:#f3f6f6;margin:0}
  main{margin:auto;max-width:1120px;padding:30px 4vw 12vh} h1,h2,h3,h4,p{margin:.4em 0}
  h1{letter-spacing:-.04em;font-size:clamp(2rem,5vw,3.5rem);line-height:1.06}
  small,em,code{font-size:.86rem;color:#4d626c}code{overflow-wrap:anywhere}em{font-style:normal}
  h4{font-weight:600;color:#45606a;font-size:.88rem}b,strong{color:#09695b;font-weight:650}
  .kicker{letter-spacing:.12em;font-size:.78rem;font-weight:700;color:#09695b}
  article,.box{background:white;border:1px solid #dbe6e5;border-radius:15px;padding:20px;margin:1rem 0}
  .cols,.stats,nav,header{display:flex;flex-wrap:wrap;gap:1em;align-items:center}
  .stats{margin:26px 0}.stats div{flex:1 1 155px}.stats b{display:block;font-size:1.8rem}
  .cols{align-items:stretch;gap:1.25em}.cols section{flex:1 1 300px}
  article small{margin-left:auto}h2{line-height:1;font-size:1.45rem}
  article strong{font-size:1.2rem}.line{height:4px;background:#eef1f1;margin:4px 0 15px}.line b{display:block;height:4px;background:#109a84}
  section span{display:block;margin:.35rem 0}section b{white-space:nowrap}
  .cols section:nth-child(2) b{color:#8d5607}
  nav{background:#e5eeec;padding:13px;border-radius:12px;gap:8px;position:sticky;top:0}
  input,select,button{min-width:0;max-width:100%;border:1px solid #b3c7c4;border-radius:7px;background:white;padding:9px;font:inherit;font-size:.87rem;color:inherit}
  input{flex:1 1 135px}select{flex:1 1 180px}button{cursor:pointer}nav b{min-width:55px}
  details{border-top:1px solid #e4eceb;margin-top:14px;padding-top:10px}summary{cursor:pointer;font-size:.92rem;font-weight:600}
  table{width:100%;border-collapse:collapse;font-size:.9rem}td,th{text-align:right;border-bottom:1px solid #e4eceb;padding:7px}td:first-child,th:first-child{text-align:left}th{background:#f3f6f6}
  td code{display:block}.scroll{overflow:auto}
  @media(max-width:700px){nav{position:static}article small{margin-left:0}.box,article{padding:14px}}
  @media print{nav{display:none}article{break-inside:avoid}body{background:white}}
  </style></head><body><main><div class="kicker">HID × GSA &nbsp; / &nbsp; SOCLE U209n &nbsp; / &nbsp; VUE NATIVE</div>
  <h1>${lead}</h1>
  <div class="stats"><div><b>${stats.games}</b>jeux</div><div><b>${stats.won} / ${stats.levels}</b>niveaux franchis</div>
  <div><b>${stats.any}</b>jeux avec un niveau franchi</div><div><b>${fmt(stats.gestures)}</b>gestes vérifiés</div></div>
  <div class="box"><h3>Comment lire le relevé</h3>
  <p>Chaque geste compte une fois, selon la relation retenue pour le choisir. Les nombres indiquent des gestes, annulations et reprises comprises. Un geste sur un niveau franchi peut être une expérience ratée puis corrigée.</p>
  <p>Le relevé décrit ce que le pilote a mobilisé. Il ne permet pas, à lui seul, d’identifier toutes les compétences requises par un jeu, d’attribuer une victoire au transfert ou d’expliquer un blocage.</p>
  ${privateSheet?'<p><b>Lecture réservée à Yannick.</b> Rapport généré localement après le gel des décisions, hors du dépôt de développement. Les détails de ces jeux ne servent pas à orienter le codage. Les professeurs historiques déjà étudiés ne constituent pas des cas entièrement inédits.</p>':''}
  ${note}
  <small>Version <code>${esc(manifest.source)}</code> · <code>${esc(manifest.policy)}</code></small>
  <details><summary>Répartition par compétence sur les ${stats.games} jeux</summary><div class="scroll"><table><thead><tr><th>Relation retenue</th><th>Jeux</th><th>Dont niveau franchi</th><th>Gestes</th></tr></thead><tbody>${metrics}</tbody></table></div></details>
  </div><nav><input aria-label="Chercher un jeu ou une notion" placeholder="Jeu ou notion…" type="search" id="q">
  <select aria-label="Compétence choisie" id="skill"><option value="">Toutes les compétences</option>${filters}</select>
  <select aria-label="Parcours" id="state"><option value="">Tous les parcours</option>${privateSheet?'<option value="partial">Au moins un niveau gagné</option><option value="open">Aucun niveau gagné</option>':''}<option value="yes">Professeurs initiaux</option><option value="no">Hors groupe initial</option></select>
  <button id="clear">Effacer</button><b id="nb" aria-live="polite">${stats.games} / ${stats.games}</b></nav>
  ${items.map(card).join('')}
  </main><script>
  const $=id=>document.getElementById(id),items=[...document.querySelectorAll('article')];
  const key=s=>s.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function filter(){
    let count=0;
    for(const t of items){
      const state=$('state').value,k=$('skill').value;
      t.hidden=!!((state&&state!==t.dataset.status&&state!==t.dataset.old)||(k&&!t.dataset.keys.includes(' '+k+' '))||!key(t.textContent).includes(key($('q').value.trim())));
      if(!t.hidden)count++;
    }
    $('nb').textContent=count+' / '+items.length;
  }
  for(const id of ['state','q','skill'])$(id).addEventListener('input',filter);
  $('clear').onclick=()=>{for(const id of ['state','q','skill'])$(id).value='';filter()};
  </script></body></html>`;
}
import {compare} from './nomination-study.mjs';
export function interventionCard(sheet,study=compare(read(evidence+'U232a-nominations.json.gz'))){
  assert.equal(sheet.mode,'admitted');
  const all=study.rows;
  assert.equal(sheet.items.length,all.length);
  const table=group=>group.map(t=>`<tr><td><b>${esc(t.code)}</b></td><td>${t.n} / ${t.steps[0]}</td><td>${t.on} → ${t.off}</td><td>${t.steps.join(' → ')}</td></tr>`).join('');
  for(const item of sheet.items){
    const t=all.find(r=>r.code===item.code);
    assert.equal(t.levels,item.levels);
    item.contrast=`<div class="box"><h4>Test de retrait · U232a</h4><p>${esc(label(t.name))}</p>
    <p><b>${t.on} → ${t.off} niveaux sur ${t.levels}</b> · ${t.steps.join(' → ')} gestes</p>
    <p><small>Le raisonnement écarté a choisi ${t.n} gestes sur ${t.steps[0]} dans le parcours témoin. Temps processeur ${t.cpu.map(n=>(n/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})).join(' → ')} s.</small></p></div>`;
  }
  const groups=Object.entries(Object.groupBy(all,t=>t.name)).sort((a,b)=>b[1].length-a[1].length);
  const sumBy=key=>sum(all,t=>t.steps[key]);
  const rows=groups.map(([k,g])=>`<tr><th colspan="4">${esc(label(k))} · ${g.length} jeu(x)</th></tr>${table(g)}`).join('');
  return `<h3>Que perd le pilote quand on écarte la proposition la plus fréquente ?</h3>
  <p>Sur les 60 jeux, la réussite passe de <b>${study.active.complete} à ${study.cut.complete} jeux</b> et de <b>${study.active.won} à ${study.cut.won} niveaux</b>. Le témoin exécute ${fmt(sumBy(0))} gestes. Le pilote avec retrait en exécute ${fmt(sumBy(1))}. Une partie qui échoue tôt peut coûter moins de gestes.</p>
  <p>La flèche va du témoin au retrait. Sur chaque jeu, les propositions de la relation la plus utilisée sont écartées avant le choix. Les autres raisonnements peuvent encore proposer les mêmes gestes. Même version, même ouverture, mêmes ressources et même mémoire. Ce contraste mesure la contribution à la décision, sans isoler l’origine des connaissances.</p>
  <small>U232a · ${esc(study.source)} · ${groups.length} relations dominantes · ${study.records} parcours</small>
  <details open><summary>Les 60 contrastes par compétence</summary><div class="scroll">
  <table><thead><tr><th>Jeu</th><th>Gestes retenus / témoin</th><th>Niveaux</th><th>Gestes</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
}
function protect(path){
  assert(isAbsolute(path)&&path.toLowerCase().endsWith('.html'));
  const folder=realpathSync(dirname(path));
  const rel=relative(realpathSync('.'),folder);
  assert(isAbsolute(rel)||rel==='..'||rel.startsWith('../')||rel.startsWith('..\\'));
  const probe=spawnSync('git',['rev-parse','--is-inside-work-tree'],{cwd:folder,windowsHide:true,stdio:'ignore'});
  assert.equal(probe.status,128);
}
export function checkReport(text,items){
  assert.equal((text.match(/<article /g)??[]).length,items.length);
  for(const item of items){
    assert.equal(text.split('<h2>'+esc(item.code)+'</h2>').length,2);
    assert(text.includes(item.hash)&&text.includes(item.physical));
  }
  assert(!/<(?:script|iframe|img|link|object) [^>]*?(?:src|href)=/i.test(text));
  new Script(text.split('<script>')[1].split('</script>')[0]);
}
export function supply(dir,mode,path,check=false){
  protect(path);
  assert(['private','admitted','causal'].includes(mode));
  const sheet=inventory(dir,mode==='causal'?'admitted':mode);
  const notes=mode==='private'?'':enrich(sheet);
  const page=render(sheet,(mode==='causal'?interventionCard(sheet):'')+notes);
  checkReport(page,sheet.items);
  if(!check)writeFileSync(path,page,{flag:'wx'});
  assert.equal(readFileSync(path,'utf8'),page);
  return sheet.stats;
}
if(import.meta.main){
  const [dir,mode,path,action]=process.argv.slice(2);
  try{
    const stats=supply(dir,mode,path,action==='--verify');
    console.log(stats);
  }catch{
    // No error details from the held out part, including filenames.
    console.error('Inventaire incomplet. Vérifier le générateur sur les parcours admis.');
    process.exitCode=1;
  }
}
