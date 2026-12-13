import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { rejouer } from './mesurer.mjs';
const [dir, sortie] = process.argv.slice(2);
const données = [];
for (const mode of ['complet', 'isolé']) {
  const run = JSON.parse(readFileSync(dir + '/d-' + mode + '.jsonl'));
  const { images, palette } = await rejouer(run);
  assert.ok(images.every((v) => v.pixels.length === 4096));
  données.push({ images, palette, coûts: run.levels.map((l) => l.actions) });
}
const [a, b] = données;
const entrée = a.images.findIndex((v) => v.level === 6);
assert.deepEqual(a.images.slice(0, entrée + 1), b.images.slice(0, entrée + 1));
assert.equal(a.images.at(-1).local, 34);
assert.equal(b.images.at(-1).local, 69);
b.images = b.images.slice(entrée + 1);
writeFileSync(
  sortie,
  `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SS11 · Arbitrage des cohérences · RS-04D</title>
<style>
*{box-sizing:border-box} body{max-width:1120px;margin:0 auto;padding:3vh 4vw;color:#eff4fa;background:#101824;font:16px/1.42 system-ui}h1{font-size:clamp(24px,3.3vw,38px);letter-spacing:-.04em;margin:4px 0 12px}small,code{color:#9adde2;letter-spacing:.05em}
main{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:12px 0}article{min-width:0;border-top:3px solid #7be2bc;background:#1b2737;padding:12px 18px;border-radius:6px}article+article{border-color:#f1c579}h2{font-size:18px;margin:0;display:flex;justify-content:space-between;flex-wrap:wrap}canvas{width:100%;max-height:42vh;aspect-ratio:1;object-fit:contain;image-rendering:pixelated;margin:10px 0;background:#333;display:block}button,select{background:#23354a;color:#f4f7fb;border:1px solid #46586e;border-radius:6px;padding:7px 11px;margin:2px;font:inherit;cursor:pointer}button:hover,#play,.on{color:#101824;background:#9adde2}section{display:flex;flex-wrap:wrap;gap:6px;align-items:center}nav{display:flex;align-items:center;gap:4px;flex-wrap:wrap}input{flex:1;min-width:130px;accent-color:#7be2bc}strong{font-size:17px;display:block}code{font-size:13px}p,footer{color:#bdcddd;margin:8px 0}footer{font-size:14px}#note{color:#f9dba4;min-height:2.8em}#status{margin-left:auto} @media(max-width:670px){body{padding:14px}article{padding:7px}main{gap:6px}h2,strong{font-size:14px}code{font-size:10px;overflow-wrap:anywhere}button,select{font-size:14px;padding:6px}#status{margin-left:0}canvas{max-height:32vh}}
</style><small>SIC &nbsp; / &nbsp; RS-04D &nbsp; / &nbsp; REJEU DU BANC NATIF</small>
<h1>SS11 · Deux chemins vers le sixième crédit</h1>
<section id="levels"><strong id="status"></strong></section>
<main><article><h2>Arbitrage conjoint <span>34 gestes</span></h2><canvas id="b0" width="64" height="64"></canvas><strong id="s0"></strong><code id="r0"></code></article>
<article><h2>Effets pris isolément <span>69 gestes</span></h2><canvas id="b1" width="64" height="64"></canvas><strong id="s1"></strong><code id="r1"></code></article></main>
<nav><button id="prev" aria-label="Geste précédent">←</button><button id="play">Lire</button><button id="next" aria-label="Geste suivant">→</button><input id="seek" aria-label="Rejeu" type="range" min="0" value="0"><select id="speed" aria-label="Vitesse"><option value="500">2/s</option><option value="120">8/s</option><option selected value="40">25/s</option></select><button id="end">Fin</button></nav>
<section id="jumps">Repères L6</section><p id="note"></p>
<footer>Images publiques vérifiées dans une deuxième instance. Les 180 premiers gestes sont communs. Au sixième crédit, la première image du L7 apparaît et le compteur du parcours concerné s’arrête. Le site publié reste inchangé.</footer>
<script>
const d=${JSON.stringify(données)},e=${entrée},$=id=>document.getElementById(id);
d[1].images=d[0].images.slice(0,e+1).concat(d[1].images);
const fin=d[1].images.length-1;
let timer,i=0;
function stop(){clearInterval(timer);timer=null;$('play').textContent='Lire'}
function show(v){
 i=Math.min(fin,Math.max(0,v));$('seek').value=i;
 d.forEach(({images,palette,coûts},k)=>{
 const im=images[Math.min(i,images.length-1)],ctx=$('b'+k).getContext('2d');
 for(let p=0;p<4096;p++){ctx.fillStyle=palette[parseInt(im.pixels[p],16)];ctx.fillRect(p%64,p>>6,1,1)}
 $('s'+k).textContent=im.credits===6?'6 crédits · '+im.n+' gestes · arrivée au L7':'L'+im.level+' · '+im.local+' / '+coûts[im.level-1]+' · cumul '+im.n;
 $('r'+k).textContent=im.action+' · '+im.hash;
 });
 const im=d[1].images[i];
 $('status').textContent=i>=e?'L6 · geste '+(i-e):'L'+im.level+' · geste '+im.local;
 Array.from($('levels').querySelectorAll('button')).forEach((b,j)=>b.classList.toggle('on',j+1===im.level));
 $('note').textContent=i<e?'Les deux parcours gardent les mêmes observations et commandes jusqu’au L6.':i===e?'Pour franchir la coupure, il faut à la fois ouvrir la porte et créer du sol.':i<e+14?'À gauche, le premier reflet ramène une charge dans la zone accessible. À droite, le moteur commence par se déplacer.':i<e+25?'À gauche, la charge maintient la commande depuis le geste 14. Il reste une charge pour créer le passage.':i<e+34?'L’appui formé au geste 25 permet de rejoindre la porte ouverte.':i<e+54?'Le parcours conjoint a déjà obtenu le crédit. Le second crée son appui au geste 42 et réactive la commande au geste 54.':'Les deux stratégies obtiennent le crédit. L’arbitrage conjoint économise 35 gestes au L6.';
 if(i===fin)stop();
}
function jump(id,label,v){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{stop();show(v)};$(id).insertBefore(b,id==='levels'?$('status'):null)}
for(let j=1;j<=6;j++)jump('levels','L'+j,d[0].images.findIndex(x=>x.level===j));
for(const [n,t] of [[1,'Reflet'],[14,'Maintien'],[25,'Appui'],[34,'Crédit conjoint'],[54,'Réactivation']])jump('jumps',n+' · '+t,e+n);
function start(){if(i===fin)show(0);$('play').textContent='Pause';timer=setInterval(()=>show(i+1),Number($('speed').value))}
$('seek').max=fin;$('play').onclick=()=>timer?stop():start();$('seek').oninput=a=>{stop();show(Number(a.target.value))};$('speed').onchange=()=>{if(timer){stop();start()}};
$('prev').onclick=()=>{stop();show(i-1)};$('next').onclick=()=>{stop();show(i+1)};$('end').onclick=()=>{stop();show(fin)};show(0);
</script></html>`,
  { flag: 'wx' },
);
