import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { rejouer } from './mesurer.mjs';
const [dir, sortie] = process.argv.slice(2);
const lire = (ext) => JSON.parse(readFileSync(dir + '/e-v2-complet.jsonl' + ext));
const run = lire(''),
  trace = lire('.revision.json');
const { images, palette } = await rejouer(run);
const données = [{ images, palette, coûts: run.levels.map((l) => l.actions) }];
const entrée = images.findIndex((v) => v.level === 7);
assert.equal(images.at(-1).local, 44);
assert.equal(trace.sonde, 33);
assert.equal(images[entrée + 37].action, 'ACTION5');
writeFileSync(
  sortie,
  `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SS11 · Révision symbolique · RS-04E</title>
<style>
*{box-sizing:border-box} body{max-width:1120px;margin:0 auto;padding:3vh 4vw;color:#eff4fa;background:#101824;font:16px/1.42 system-ui}h1{font-size:clamp(24px,3.3vw,38px);letter-spacing:-.04em;margin:4px 0 12px}small,code{color:#9adde2;letter-spacing:.05em}
main{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:12px 0}article{min-width:0;border-top:3px solid #7be2bc;background:#1b2737;padding:12px 18px;border-radius:6px}article+article{border-color:#f1c579}h2{font-size:18px;margin:0;display:flex;justify-content:space-between;flex-wrap:wrap}canvas{width:100%;max-height:42vh;aspect-ratio:1;object-fit:contain;image-rendering:pixelated;margin:10px 0;background:#333;display:block}button,select{background:#23354a;color:#f4f7fb;border:1px solid #46586e;border-radius:6px;padding:7px 11px;margin:2px;font:inherit;cursor:pointer}button:hover,#play,.on{color:#101824;background:#9adde2}section{display:flex;flex-wrap:wrap;gap:6px;align-items:center}nav{display:flex;align-items:center;gap:4px;flex-wrap:wrap}input{flex:1;min-width:130px;accent-color:#7be2bc}strong{font-size:17px;display:block}code{font-size:13px}p,footer{color:#bdcddd;margin:8px 0}footer{font-size:14px}#note{color:#f9dba4;min-height:2.8em}#status{margin-left:auto} @media(max-width:670px){body{padding:14px}article{padding:7px}main{gap:6px}h2,strong{font-size:14px}code{font-size:10px;overflow-wrap:anywhere}button,select{font-size:14px;padding:6px}#status{margin-left:0}canvas{max-height:32vh}}
dl{margin:14px 0}dt{font-size:13px;color:#b2c4d9;margin-top:10px}dd{margin:0;font-weight:600}#état{color:#7be2bc}#note{font-size:17px}article+article{display:flex;flex-direction:column}details{margin-top:auto;color:#bed2ea}summary{cursor:pointer}@media(max-width:690px){main{grid-template-columns:1fr}#note{font-size:15px}dl{margin:0 0 8px}}</style><small>SIC &nbsp; / &nbsp; RS-04E &nbsp; / &nbsp; REJEU DU BANC NATIF</small>
<h1>SS11 · Quand peut-on libérer la charge ?</h1>
<section id="levels"><strong id="status"></strong></section>

<main><article><h2>SS11 <span>Depuis L1</span></h2><canvas id="b0" width="64" height="64"></canvas><strong id="s0"></strong><code id="r0"></code></article>
<article><h2>Inner Voice <span id="état"></span></h2>
<dl><dt>Ressource</dt><dd id="quoi"></dd><dt>Maintenir la commande</dt><dd id="maintenir"></dd><dt>Réaffecter la charge</dt><dd id="réaffecter"></dd></dl><p id="note"></p>
<details><summary>Comment lire ce rejeu</summary>Les repères et commentaires sont rédigés pour ce lecteur. Les verdicts sont ceux du pilote. Le geste 33 apporte une observation. Le bénéfice du dépôt reste une projection jusqu’au geste 37. Un témoin qui cherche librement après le geste 33 obtient aussi le crédit.</details></article></main>
<nav><button id="prev" aria-label="Geste précédent">←</button><button id="play">Lire</button><button id="next" aria-label="Geste suivant">→</button><input id="seek" aria-label="Rejeu" type="range" min="0" value="0"><select id="speed" aria-label="Vitesse"><option value="500">2/s</option><option value="120">8/s</option><option selected value="40">25/s</option></select><button id="end">Fin</button></nav>

<section id="jumps">L7</section>
<footer>RS-04E · a602e1880 · Rejeu expérimental, sans reprise. Chaque image est vérifiée à partir du jeu natif. À la fin du L7, l’image est celle de l’entrée du L8.</footer>
<script>
const avis=${JSON.stringify([trace.avant.journal, trace.après.journal])};
const d=${JSON.stringify(données)},e=${entrée},$=id=>document.getElementById(id);

const fin=d[0].images.length-1;
let timer,i=0;
function stop(){clearInterval(timer);timer=null;$('play').textContent='Lire'}
function show(v){
 i=Math.min(fin,Math.max(0,v));$('seek').value=i;
 d.forEach(({images,palette,coûts},k)=>{
 const im=images[Math.min(i,images.length-1)],ctx=$('b'+k).getContext('2d');
 for(let p=0;p<4096;p++){ctx.fillStyle=palette[parseInt(im.pixels[p],16)];ctx.fillRect(p%64,p>>6,1,1)}
 $('s'+k).textContent=im.credits===7?'7 crédits · '+im.n+' gestes · arrivée au L8':'L'+im.level+' · '+im.local+' / '+coûts[im.level-1]+' · cumul '+im.n;
 $('r'+k).textContent=im.action+' · '+im.hash;
 });
 const im=d[0].images[i];
 $('status').textContent=i>=e?'L7 · geste '+(i-e):'L'+im.level+' · geste '+im.local;
 Array.from($('levels').querySelectorAll('button')).forEach((b,j)=>b.classList.toggle('on',j+1===im.level));

 const n=i-e;
 const statut=id=>({confirmed:"Retenu",suspended:"Suspendu",contradicted:"Contredit"})[avis[Number(n>=33)].find(x=>x.id===id)?.verdict]||"À examiner";
 $('état').textContent=n<0?"Préfixe":n<33?"Prévision":n<37?"Révision":n<44?"Vérification":"Crédit";
 $('maintenir').textContent=n<0?'—':statut('maintenir');
 $('réaffecter').textContent=n<0?'—':statut('réaffecter');
 $('quoi').textContent=n<0?"—":n<30?"Charge sur l’îlot":n<37?"Charge sur la commande":"Appui sur l’eau";
 $('note').textContent=n<0?'Les six premiers niveaux apportent les rôles et les observations que le pilote utilisera au septième.':n<19?'Deux portes portent la même marque. Une autre commande n’a pas de correspondant visible.':n<30?'L’acteur violet maintient les portes ouvertes pour laisser passer son partenaire.':n<33?'L’échange déplace la charge sur la commande. Le violet peut tester la seconde commande.':n<37?'Une charge se déplace et découvre le piston. Le premier but est occupé. Le maintien des portes laisse une coupure. Une projection prévoit que la charge peut la combler.':n<44?'La charge a formé le nouvel appui. Les deux portes se referment et le premier acteur garde son but.':'Les deux objectifs ont donné le septième crédit. Le jeu affiche maintenant le niveau suivant.';
 if(i===fin)stop();
}
function jump(id,label,v){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{stop();show(v)};$(id).insertBefore(b,id==='levels'?$('status'):null)}
for(let j=1;j<=7;j++)jump('levels','L'+j,d[0].images.findIndex(x=>x.level===j));
for(const [n,t] of [[19,'Commande'],[30,'Relève'],[33,'Révision'],[37,'Dépôt'],[44,'Crédit']])jump('jumps',n+' · '+t,e+n);
function start(){if(i===fin)show(0);$('play').textContent='Pause';timer=setInterval(()=>show(i+1),Number($('speed').value))}
$('seek').max=fin;$('play').onclick=()=>timer?stop():start();$('seek').oninput=a=>{stop();show(Number(a.target.value))};$('speed').onchange=()=>{if(timer){stop();start()}};
$('prev').onclick=()=>{stop();show(i-1)};$('next').onclick=()=>{stop();show(i+1)};$('end').onclick=()=>{stop();show(fin)};show(0);
</script></html>`,
  { flag: 'wx' },
);
