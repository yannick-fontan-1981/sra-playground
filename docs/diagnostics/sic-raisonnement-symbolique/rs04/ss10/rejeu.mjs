// Construit un lecteur autonome des images publiques vérifiées. Aucun appel au solveur.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createSs10Backend } from '../../../../../src/games/sinking-star-ss10.ts';
import { publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';
const [fichier, sortie] = process.argv.slice(2);
const run = JSON.parse(readFileSync(fichier));
const jeu = createSs10Backend(),
  images = [];
let screen = jeu.dispatch({ type: 'load', code: 'SS10', level: 1 }),
  n = 0,
  local = 0,
  reset = 0;
const palette = screen.palette;
const ajouter = async (action, t) => {
  const hash = await publicFrameHash(screen.frame);
  if (t) assert.ok(t.outcome.observation_ref.endsWith(':frame:' + hash));
  const pixels = screen.frame
    .flat()
    .map((c) => c.toString(16))
    .join('');
  assert.equal(pixels.length, 4096);
  images.push({
    n,
    local,
    level: t?.level ?? screen.level,
    action,
    hash,
    ok: t?.outcome.matched,
    credits: screen.levelsCompleted,
    état: screen.state,
    pixels,
  });
};
await ajouter('Entrée');
for (const t of run.executedTickets) {
  if (t.resets !== reset) {
    reset++;
    screen = jeu.dispatch({ type: 'reset' });
    await ajouter('Reprise');
  }
  n++;
  local++;
  screen = jeu.dispatch({ type: 'action', actionId: Number(t.action.slice(6)), data: t.data });
  await ajouter(t.action + (t.action === 'ACTION6' ? ' (' + t.data.x + ', ' + t.data.y + ')' : ''), t);
  if (screen.levelsCompleted === t.level && screen.state !== 'WIN') {
    local = 0;
    await ajouter('Entrée');
  }
}
assert.equal(screen.state, 'WIN');
const verdict = JSON.parse(readFileSync(new URL('./parcours.json', import.meta.url))).ss10.at(-1);
assert.equal(n, verdict.cumul);
assert.equal(images.at(-1).local, verdict.gestes.at(-1));
writeFileSync(
  sortie,
  `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SS10 · Rejeu RS-04C</title>
<style>
*{box-sizing:border-box}body{font:16px/1.5 system-ui;background:#101620;color:#edf1ee;margin:auto;max-width:1100px;padding:4vh 3vw}h1{font-size:clamp(24px,4vw,38px);margin:4px 0 18px;letter-spacing:-1px}small,code{color:#9ae3c5;letter-spacing:.08em}main{display:grid;grid-template-columns:1.15fr 1fr;gap:30px}canvas{width:100%;max-height:60vh;aspect-ratio:1;object-fit:contain;image-rendering:pixelated;background:#161f2d}article{border-top:1px solid #425263;padding-top:16px}button,select{border:1px solid #435063;border-radius:6px;padding:8px 11px;background:#1c2a3c;color:white;font:inherit;margin:2px;cursor:pointer}button:hover,button:focus,button.actif,#play{background:#9ae3c5;color:#111e22}input{width:100%;accent-color:#9ae3c5}strong{font-size:21px}p{color:#becad5}h2{font-size:19px}#fact{min-height:54px;color:#ffeea8}footer{font-size:14px;color:#b4c2cf;margin:18px 0}@media(max-width:750px){main{display:block}canvas{max-height:43vh}article{margin-top:14px}}
</style>
<small>LABORATOIRE SIC &nbsp; / &nbsp; RS-04C &nbsp; / &nbsp; REJEU VÉRIFIÉ</small>
<h1>SS10 · Huit niveaux depuis L1</h1>
<main><section><canvas id="board" width="64" height="64" aria-label="Vue publique du jeu"></canvas>
<input id="seek" aria-label="Position dans le parcours" type="range" min="0" value="0">
<div><button id="prev" aria-label="Précédent">←</button><button id="play">Lire</button><button id="next" aria-label="Suivant">→</button>
<select id="speed" aria-label="Cadence"><option value="500">2/s</option><option value="125">8/s</option><option selected value="40">25/s</option></select><button id="end">Fin</button></div></section>
<article><div id="levels"></div><h2 id="status"></h2><strong id="credit"></strong>
<p id="action"></p><code id="hash"></code><h2>Les cinq appuis du L8</h2><div id="sites"></div>
<p id="fact"></p><p>Le moteur envisage 24 ensembles d’appuis. Une seule hypothèse passe le test de placement. Son exécution coûte 128 déplacements et 25 sélections.</p>
<p>À 160 gestes, le témoin RS-04B et les deux retraits échouent. Le parcours complet dépasse de trois gestes le plafond historique de 150.</p></article></main>
<footer>Images publiques du moteur natif, reproduites depuis L1. La reprise au L4 est affichée séparément. L’état WIN clôt la partie au geste 615. Ce lecteur ne modifie pas le site publié.</footer>
<script>
const data=${JSON.stringify(images)},colors=${JSON.stringify(palette)},supports=${JSON.stringify(verdict.appuis)},counts=${JSON.stringify(verdict.gestes)};
const el=id=>document.getElementById(id),ctx=el('board').getContext('2d');
let index=0,timer;
function btn(parent,label,target){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{stop();show(target)};el(parent).append(b)}
for(let k=1;k<=8;k++)btn('levels','L'+k,data.findIndex(z=>z.level===k));
for(const t of supports)btn('sites',t.geste,data.findIndex(z=>z.hash===t.retour));
el('seek').max=data.length-1;
function show(i){
 index=Math.max(0,Math.min(data.length-1,i));el('seek').value=index;
 const v=data[index];for(let j=0;j<4096;j++){ctx.fillStyle=colors[parseInt(v.pixels[j],16)];ctx.fillRect(j%64,j>>6,1,1)}
 el('status').textContent='L'+v.level+' · geste '+v.local+' / '+counts[v.level-1]+' · cumul '+v.n;
 el('credit').textContent=v.credits+' / 8 crédits'+(v.état==='WIN'?' · WIN':'');
 el('hash').textContent='Vue '+v.hash;
 el('action').textContent=v.action+(v.ok===false?' · prédiction contredite':v.ok?' · retour conforme':'');
 Array.from(el('levels').children).forEach((b,j)=>b.classList.toggle('actif',j+1===v.level));
 const nb=supports.filter(t=>t.geste<=v.local).length;
 el('fact').textContent=v.level===8?nb+' / 5 appuis observés'+(v.état==='WIN'?' · Niveau terminé en 153 gestes.':''):'Sélectionner un geste pour voir la formation de l’appui.';
 if(index===data.length-1)stop();
}
function stop(){clearInterval(timer);timer=null;el('play').textContent='Lire'}
function start(){if(index===data.length-1)show(0);el('play').textContent='Pause';timer=setInterval(()=>show(index+1),Number(el('speed').value))}
el('play').onclick=()=>timer?stop():start();el('speed').onchange=()=>{if(timer){stop();start()}};
el('end').onclick=()=>{stop();show(data.length-1)};el('prev').onclick=()=>{stop();show(index-1)};el('next').onclick=()=>{stop();show(index+1)};el('seek').oninput=e=>{stop();show(Number(e.target.value))};show(0)
</script></html>`,
  { flag: 'wx' },
);
