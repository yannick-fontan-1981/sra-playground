import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rejouer } from './mesurer.mjs';
const [dir, référence, sortie] = process.argv.slice(2);
const jeux = {};
for (const code of ['SS15', 'SS13', 'SS18']) {
  const { images, palette, bilan } = await rejouer(join(dir, code + '-complet.jsonl'), code, 'complet', true);
  const coûts = {};
  for (const mode of ['F', 'sans-bca', 'sans-iv', ...(code === 'SS15' ? ['sans-c06'] : [])]) {
    const { bilan: b } = await rejouer(
      join(mode === 'F' ? référence : dir, code + '-' + mode + '.jsonl'),
      code,
      mode,
    );
    coûts[mode] = b.crédit ? b.gestes + ' gestes' : 'Bloqué à ' + b.gestes;
  }
  jeux[code] = { images, palette, bilan, coûts };
}
writeFileSync(
  sortie,
  `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RS-05 · Laboratoire SIC</title>
<style>
*{box-sizing:border-box}body{background:#101923;color:#f1f7f4;margin:0;font:16px/1.48 system-ui}main{max-width:1060px;margin:3vh auto;padding:0 24px}header,nav,section{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header{justify-content:space-between}h1{letter-spacing:-.045em;line-height:1.12;font-size:clamp(27px,4vw,44px);margin:10px 0 18px}h2{margin:0 0 10px;font-size:20px;letter-spacing:-.02em}small,footer{color:#a9c3d7}small{font-weight:600;letter-spacing:.11em}button{font:inherit;cursor:pointer;background:#223247;color:#deecf2;border:1px solid #48586d;border-radius:7px;padding:6px 12px}button:hover{border-color:#afffda}button.on,#play{color:#092720;background:#89e5c2;border-color:transparent;font-weight:670}article{padding:18px;background:#1a2839;border-radius:12px;min-width:0}#layout{display:grid;grid-template-columns:1.07fr 1fr;gap:16px}canvas{width:100%;max-height:47vh;object-fit:contain;image-rendering:pixelated;display:block;background:#333;margin:10px 0 8px}input{accent-color:#89e5c2;flex:1;min-width:82px}strong{color:#89e5c2}#result{font-size:18px;font-weight:650;color:#89e5c2}#ruler{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums}#hash{font:13px monospace;color:#abc2ce;margin-top:10px}#insight{background:#0e1f30;padding:13px;border-left:3px solid #f5c27b;margin:12px 0}#insight b{color:#f5c27b}p{margin:6px 0}table{width:100%;border-collapse:collapse;margin:6px 0 15px}td{border-bottom:1px solid #38475a;padding:6px 0}td+td{text-align:right;font-variant-numeric:tabular-nums}footer{font-size:13px;margin:12px 0}#checks button{font-size:14px;padding:4px 9px}#meter{color:#bad2df;font-size:14px;margin:6px 0 10px}@media(max-width:720px){#layout{grid-template-columns:1fr}canvas{max-height:35vh}main{padding:0 12px;margin:14px auto}article{padding:12px}button{font-size:14px}}
</style><main><header><small>SIC &nbsp; / &nbsp; RS-05 &nbsp; · &nbsp; EXPÉRIENCE 799a9d576</small><nav id="games"></nav></header><h1>Reconnaître un rôle dès le premier niveau</h1>
<div id="layout"><article><div id="ruler"><b id="title"></b><span id="count"></span></div>
<canvas width="64" height="64" id="screen" aria-label="Grille publique après le geste sélectionné"></canvas>
<section><button id="play">Lire</button><button id="back" aria-label="Reculer">−</button><input id="bar" aria-label="Numéro de geste" type="range" min="0"><button id="next" aria-label="Avancer">+</button><button id="end">Fin</button></section>
<div id="hash"></div><div id="result" aria-live="polite"></div></article>
<article><h2>Comparaison depuis le L1</h2><table id="table"></table><div id="meter"></div>
<h2>Tests d’Inner Voice</h2><section id="checks"></section><div id="insight"></div>
<p id="comment"></p></article></div><footer>Rejeu local des images vérifiées sur le jeu natif. Un crédit affiche la grille suivante. Les commentaires sont éditoriaux. Les hypothèses et leurs verdicts proviennent du journal expérimental. Plafond de 240 gestes par niveau.</footer></main>
<script>
const runs=${JSON.stringify(jeux)};
const by=id=>document.getElementById(id);
const notes={SS15:'Deux passages utilisent le même appui. La règle C06 donne la priorité au premier tant qu’un acteur en dépend.',SS13:'Le reflet de la charge est testé au premier geste. Le même mécanisme transporte ensuite les acteurs aux gestes 45 et 60.',SS18:'Au geste 3, deux autres acteurs et une charge se déplacent avec le personnage sélectionné. Ce retour distingue le champ collectif.'};
const labels={'F':'RS-04F','sans-bca':'Sans arbitrage BCA','sans-iv':'Sans révision des rôles','sans-c06':'Sans la règle C06'};
let code,jeu,i,timer;
const stop=()=>{clearInterval(timer);timer=null;by('play').textContent='Lire'};
function draw(n){
 i=Math.max(0,Math.min(n,jeu.images.length-1));by('bar').value=i;
 const f=jeu.images[i],ctx=by('screen').getContext('2d');
 for(let k=0;k<f.pixels.length;k++){ctx.fillStyle=jeu.palette[parseInt(f.pixels[k],16)];ctx.fillRect(k%64,k>>6,1,1)}
 by('title').textContent=code+' · L1';by('count').textContent='Geste '+i+' / '+jeu.bilan.gestes;
 by('hash').textContent=f.action+' · '+f.hash;
 by('result').textContent=f.crédit?'L1 crédité en '+i+' gestes · entrée L'+f.niveau:'L1 en cours';
 const q=jeu.bilan.révisions.filter(t=>t.geste<=i).at(-1);
 by('insight').innerHTML=q?'<b>Retour du geste '+q.geste+'</b><p>Hypothèses testées · '+q.propositions.join(', ')+'</p><p>Compatibles · <strong>'+q.retenus.join(', ')+'</strong></p>':'Utiliser un numéro de geste pour voir les hypothèses confrontées à ce retour.';
 for(const b of by('checks').children)b.classList.toggle('on',+b.textContent===q?.geste);
 if(i===jeu.bilan.gestes)stop()
}
function bouton(id,texte,action){const e=document.createElement('button');e.textContent=texte;e.onclick=action;by(id).append(e)}
function choisir(k){
 stop();code=k;jeu=runs[k];by('bar').max=jeu.bilan.gestes;
 for(const b of by('games').children)b.classList.toggle('on',b.textContent===k);
 by('table').innerHTML='<tr><td><strong>RS-05 complet</strong></td><td><strong>'+jeu.bilan.gestes+' gestes</strong></td></tr>'+Object.entries(jeu.coûts).map(([m,c])=>'<tr><td>'+labels[m]+'</td><td>'+c+'</td></tr>').join('');
 by('meter').textContent=jeu.bilan.continus+' gestes en continuation · '+jeu.bilan.reprises+' reprise';
 by('checks').replaceChildren();for(const q of jeu.bilan.révisions)bouton('checks',q.geste,()=>{stop();draw(q.geste)});
 by('comment').textContent=notes[k];draw(0)
}
for(const k of Object.keys(runs))bouton('games',k,()=>choisir(k));
by('bar').oninput=()=>{stop();draw(+by('bar').value)};by('end').onclick=()=>{stop();draw(jeu.bilan.gestes)};by('back').onclick=()=>{stop();draw(i-1)};by('next').onclick=()=>{stop();draw(i+1)};
by('play').onclick=()=>{if(timer)return stop();if(i===jeu.bilan.gestes)draw(0);by('play').textContent='Pause';timer=setInterval(()=>draw(i+1),120)};
choisir('SS15')
</script></html>`,
);
