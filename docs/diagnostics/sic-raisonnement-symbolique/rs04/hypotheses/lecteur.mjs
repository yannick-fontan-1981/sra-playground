import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { rejouer } from './mesurer.mjs';
const [dir, sortie] = process.argv.slice(2);
const lire = (ext) => JSON.parse(readFileSync(dir + '/f-complet.jsonl' + ext));
const run = lire(''),
  trace = lire('.questions.json');
const { images, palette } = await rejouer(run);
const données = [{ images, palette, coûts: run.levels.map((l) => l.actions) }];
const entrée = images.findIndex((v) => v.level === 8);
assert.equal(images.at(-1).local, 71);
assert.equal(trace.coûtTests, 10);
writeFileSync(
  sortie,
  `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SS11 · Hypothèses concurrentes · RS-04F</title>
<style>
*{box-sizing:border-box} body{max-width:1120px;margin:0 auto;padding:3vh 4vw;color:#eff4fa;background:#101824;font:16px/1.42 system-ui}h1{font-size:clamp(24px,3.3vw,38px);letter-spacing:-.04em;margin:4px 0 12px}small,code{color:#9adde2;letter-spacing:.05em}
main{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:12px 0}article{min-width:0;border-top:3px solid #7be2bc;background:#1b2737;padding:12px 18px;border-radius:6px}article+article{border-color:#f1c579}h2{font-size:18px;margin:0;display:flex;justify-content:space-between;flex-wrap:wrap}canvas{width:100%;max-height:42vh;aspect-ratio:1;object-fit:contain;image-rendering:pixelated;margin:10px 0;background:#333;display:block}button,select{background:#23354a;color:#f4f7fb;border:1px solid #46586e;border-radius:6px;padding:7px 11px;margin:2px;font:inherit;cursor:pointer}button:hover,#play,.on{color:#101824;background:#9adde2}section{display:flex;flex-wrap:wrap;gap:6px;align-items:center}nav{display:flex;align-items:center;gap:4px;flex-wrap:wrap}input{flex:1;min-width:130px;accent-color:#7be2bc}strong{font-size:17px;display:block}code{font-size:13px}p,footer{color:#bdcddd;margin:8px 0}footer{font-size:14px}#note{color:#f9dba4;min-height:2.8em}#status{margin-left:auto} @media(max-width:670px){body{padding:14px}article{padding:7px}main{gap:6px}h2,strong{font-size:14px}code{font-size:10px;overflow-wrap:anywhere}button,select{font-size:14px;padding:6px}#status{margin-left:0}canvas{max-height:32vh}}
dl{margin:14px 0}dt{font-size:13px;color:#b2c4d9;margin-top:10px}dd{margin:0;font-weight:600}#état{color:#7be2bc}#note{font-size:17px}article+article{display:flex;flex-direction:column}details{margin-top:auto;color:#bed2ea}summary{cursor:pointer}@media(max-width:690px){main{grid-template-columns:1fr}#note{font-size:15px}dl{margin:0 0 8px}}table{margin:14px 0 0;border-collapse:collapse;font-size:14px}td,th{padding:9px 4px;border-bottom:1px solid #36485b;text-align:center}th{color:#c1d7ef;font-weight:500}th:first-child{text-align:left}td{color:#7be2bc}td.non{color:#9baabc}#info{font-size:14px;color:#b4d9ee;min-height:2.8em}#note{margin:14px 0 4px;font-size:16px}#état{font-size:15px}</style><small>SIC &nbsp; / &nbsp; RS-04F &nbsp; / &nbsp; REJEU DU BANC NATIF</small>
<h1>SS11 · Quelle règle explique les échanges ?</h1>
<section id="levels"><strong id="status"></strong></section>

<main><article><h2>SS11 <span>Depuis L1</span></h2><canvas id="b0" width="64" height="64"></canvas><strong id="s0"></strong><code id="r0"></code></article>
<article><h2>Inner Voice <span id="état"></span></h2>
<table><thead><tr><th>Portée</th><th>Charges seules</th><th>Charges et acteur</th></tr></thead><tbody id="lois"></tbody></table><p id="note"></p><p id="info"></p>
<details><summary>Comment lire le test</summary>Les six hypothèses croisent trois portées et deux types de cibles. Une paire est séparée quand ses deux règles prédisent des résultats différents. Les commentaires sont rédigés pour le lecteur. Les verdicts proviennent des observations du pilote.</details></article></main>
<nav><button id="prev" aria-label="Geste précédent">←</button><button id="play">Lire</button><button id="next" aria-label="Geste suivant">→</button><input id="seek" aria-label="Rejeu" type="range" min="0" value="0"><select id="speed" aria-label="Vitesse"><option value="500">2/s</option><option value="120">8/s</option><option selected value="40">25/s</option></select><button id="end">Fin</button></nav>

<section id="jumps">L8</section>
<footer>RS-04F · 9f7a8627a · Rejeu expérimental, sans reprise. Chaque image est vérifiée à partir du jeu natif. La recherche sans test préalable termine aussi le niveau.</footer>
<script>
const avis=${JSON.stringify(trace.questions)};
const d=${JSON.stringify(données)},e=${entrée},$=id=>document.getElementById(id);

const fin=d[0].images.length-1;
let timer,i=0;
function stop(){clearInterval(timer);timer=null;$('play').textContent='Lire'}
function show(v){
 i=Math.min(fin,Math.max(0,v));$('seek').value=i;
 d.forEach(({images,palette,coûts},k)=>{
 const im=images[Math.min(i,images.length-1)],ctx=$('b'+k).getContext('2d');
 for(let p=0;p<4096;p++){ctx.fillStyle=palette[parseInt(im.pixels[p],16)];ctx.fillRect(p%64,p>>6,1,1)}
 $('s'+k).textContent=im.credits===8?'8 crédits · '+im.n+' gestes · WIN':'L'+im.level+' · '+im.local+' / '+coûts[im.level-1]+' · cumul '+im.n;
 $('r'+k).textContent=im.action+' · '+im.hash;
 });
 const im=d[0].images[i];
 $('status').textContent=i>=e?'L8 · geste '+(i-e):'L'+im.level+' · geste '+im.local;
 Array.from($('levels').querySelectorAll('button')).forEach((b,j)=>b.classList.toggle('on',j+1===im.level));

 const n=i-e;
 const verdicts={};
 let coût=0,prochaine;
 for(const q of avis){coût+=q.choix.coût;if(coût<=n)Object.assign(verdicts,q.résultat.verdicts);else if(!prochaine)prochaine=q}
 let nb=0;
 $('lois').replaceChildren();
 for(const [loi,label] of [['contact','Contact'],['sol','Sol continu'],['rayon','Par-dessus l’eau']]){
  const row=$('lois').insertRow();const th=document.createElement('th');th.textContent=label;row.append(th);
  for(const cible of ['charge','pair']){
   const v=verdicts[loi+'+'+cible],cell=row.insertCell();
   const non=v==='contradicted';
   if(!non)nb++;
   cell.textContent=n<0?'—':non?'Écartée':n>=coût?'Retenue':'Possible';
   cell.className=non?'non':''
  }
 }
 $('état').textContent=n<0?'Préfixe':nb===1?'1 règle compatible':nb+' règles possibles';
 $('note').textContent=n<0?'Le pilote acquiert les rôles et les commandes au fil des sept premiers niveaux.':n<3?'Peut-on échanger une charge distante sur un sol continu ?':n<10?'La charge a changé de place. Reste à savoir si l’échange fonctionne avec un autre acteur par-dessus l’eau.':n<19?'Les deux acteurs ont échangé leurs positions. Une seule des six hypothèses explique les deux résultats.':n<57?'Le nouvel appui ouvre une ligne de visée. Le pilote conserve une charge pour le retour.':n<71?'Le second appui donne accès à l’îlot central. Il reste à réunir les deux acteurs sur les buts.':'Le jeu confirme les huit crédits au terme du même parcours.';
 $('info').textContent=n<0?'Les expériences commencent au L8.':prochaine?prochaine.choix.gain+' paires séparées pour '+prochaine.choix.coût+' gestes, approche comprise.':"Le modèle suppose une portée commune aux deux catégories de cible.";
 if(i===fin)stop();
}
function jump(id,label,v){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{stop();show(v)};$(id).insertBefore(b,id==='levels'?$('status'):null)}
for(let j=1;j<=8;j++)jump('levels','L'+j,d[0].images.findIndex(x=>x.level===j));
for(const [n,t] of [[0,'Hypothèses'],[3,'Charge'],[10,'Acteur'],[19,'Premier appui'],[57,'Pont'],[71,'Victoire']])jump('jumps',n+' · '+t,e+n);
function start(){if(i===fin)show(0);$('play').textContent='Pause';timer=setInterval(()=>show(i+1),Number($('speed').value))}
$('seek').max=fin;$('play').onclick=()=>timer?stop():start();$('seek').oninput=a=>{stop();show(Number(a.target.value))};$('speed').onchange=()=>{if(timer){stop();start()}};
$('prev').onclick=()=>{stop();show(i-1)};$('next').onclick=()=>{stop();show(i+1)};$('end').onclick=()=>{stop();show(fin)};show(0);
</script></html>`,
  { flag: 'wx' },
);
