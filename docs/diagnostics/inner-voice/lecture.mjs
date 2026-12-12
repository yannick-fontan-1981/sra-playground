// Generate a portable reading copy from the two isolated trials. No site code runs in it.
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {compare} from './banc.mjs';
const {initial,base,report}=await compare(true);
const get=name=>new URL(name,import.meta.url);
const archive=JSON.parse(await readFile(get('preuves.json'),'utf8'));
assert.deepEqual(report,archive.report);
const frames=[];
function index(image) {
  if (!frames.includes(image)) frames.push(image);
  return frames.indexOf(image);
}
function project(session){
  return session.rows.map((r,i)=>({
    action:r.n,level:r.epoch,xy:r.control.split(',').map(Number),
    before:index(r.image),after:index(session.rows[i+1]?.image??session.final),
    why:r.why,check:r.check,observed:r.observed,pre:r.pre,post:r.post,from:r.turn?.from,rule:r.turn?.rule,
    used:session.rows.find(t=>t.withdrawal?.from===r.n && t.withdrawal.control!==t.control)?.n,
    twin:r.withdrawal?.why
  }));
}
const data={trial:project(initial),base:project(base),palette:initial.palette};
assert.equal(data.trial[23].before,data.base[23].before);
assert.equal(data.trial[16].used,24);
// Run lengths followed by a hex colour. Delimit each run.
data.frames=frames.map(image=>image.match(/(.)\1*/g).map(run=>run.length.toString(36)+run[0]).join('.'));
const html=`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inner voice · Prismes</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#193938;background:#f4f6f2;font:16px/1.45 system-ui,sans-serif}
main{max-width:1140px;margin:auto;padding:26px 28px}header,.row,nav,.switch,.jump{display:flex;gap:10px;align-items:center;flex-wrap:wrap}header,.row{justify-content:space-between}
h1,h2,h3,p{margin:0}h1{font:600 36px/1.15 Georgia,serif;letter-spacing:-1px}h2{font-size:19px;line-height:1.2}h3,.eyebrow{font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:750}h3{margin:0 0 4px;color:#395855}
.eyebrow{color:#126757;margin-bottom:5px}p{margin:4px 0 10px}.muted,footer{font-size:13px;color:#536b68}
button,select{cursor:pointer;font:600 14px system-ui;color:inherit;background:white;border:1px solid #c6d4ce;border-radius:8px;padding:9px 13px}
button:disabled{opacity:.45;cursor:auto}button:hover:enabled,select:hover{border-color:#137366}
button[aria-pressed=true]{color:white;background:#125e55;border-color:#125e55}*:focus-visible{outline:3px solid #228cff;outline-offset:2px}
.switch,.jump{gap:6px}nav{margin:20px 0 14px;justify-content:space-between;border-top:1px solid #d2dcd6;padding-top:15px}
.jump button{padding:6px 10px;border-radius:5px}.jump span{font-size:13px;margin-right:4px}
.layout{display:grid;grid-template-columns:minmax(320px,395px) minmax(0,1fr);gap:18px;align-items:start}
section,article{background:white;border:1px solid #d7e1dc;border-radius:14px;padding:20px}
article{padding:21px 24px}canvas{display:block;width:100%;height:auto;background:black;image-rendering:pixelated}
#board{margin-top:14px}#pos{font:600 13px monospace;color:#4c6765}
#help{font-size:14px;margin:10px 0 0}#note{border-left:3px solid #198676;padding-left:12px;margin:16px 0 2px;font-size:14px}
#note strong{display:block;margin-bottom:3px}.explain{color:#9a4808}.label{color:#9a4808;background:#fff2df;border-radius:5px;display:inline-block;padding:3px 7px;font-size:12px;font-weight:600}
.block{margin-top:13px}.block p{margin-bottom:0}.turn{margin:15px 0;padding:14px 16px;background:#f0f7f5;border-radius:9px;border-left:3px solid #188875}
.turn b{font-size:12px;color:#22574f;letter-spacing:.3px;display:block}.turn p{margin:3px 0 7px}.turn p:last-child{margin-bottom:0}
.turn .row{margin-bottom:7px}.turn .row strong{color:#125e55}.link{color:#125e55;padding:3px 9px;font-size:13px}
.line{padding-top:14px;margin-top:14px;border-top:1px solid #d7e1dc}footer{margin:15px 0}#intro{max-width:675px;margin:7px 0 0}
@media(max-width:800px){.layout{grid-template-columns:1fr}main{padding:16px}section,article{padding:16px}canvas{max-width:370px;margin:auto}header{gap:14px}h1{font-size:31px}button,select{font-size:13px;padding:9px}#board{margin-top:10px}#pos{font-size:12px}.jump{gap:4px}.jump button{padding:6px 8px}}
</style></head>
<body><main>
<header><div><div class="eyebrow">SRA &nbsp; / &nbsp; Prismes &nbsp; / &nbsp; Étude hors ligne</div><h1>Inner voice</h1>
<p id="intro">À l’action 24, comparez les deux choix sur le même écran. Remontez à l’action 17 pour voir ce que le SRA a retenu.</p></div>
<div class="switch"><button id="base">Référence · 29</button><button id="trial">Avec révision · 28</button></div></header>
<nav aria-label="Parcourir la résolution"><div class="switch"><button id="prev" aria-label="Geste précédent">←</button>
<select id="action" aria-label="Geste"></select><button id="next" aria-label="Geste suivant">→</button></div>
<div class="jump" id="jump"><span>Repères</span></div></nav>
<div class="layout"><section aria-label="Plateau"><div class="row"><h2 id="heading"></h2><span id="pos"></span></div>
<div id="board"><canvas width="640" height="640" role="img" id="grid"></canvas></div>
<div class="row" style="margin-top:12px"><div class="switch"><button id="start">Avant</button><button id="result">Après</button></div><span class="muted">Grille 64 × 64</span></div>
<p id="help"></p><div id="note"></div></section>
<article aria-live="polite" lang="en"><div class="row"><h2>Resolution Summary</h2><span class="label">Prewritten explanation</span></div><div id="content"></div></article></div>
<footer>Relecture de deux essais sur le mécanisme isolé de Prismes. Les gestes viennent du moteur et les plateaux des observations publiques. Les formulations orange sont expérimentales ou préécrites. Les liens de réemploi sont indiqués en rétrospective. Le site en production reste inchangé.</footer>
</main>
<script>
const db=${JSON.stringify(data).replaceAll('<','\\u003c')};
const $=id=>document.getElementById(id);
let mode='trial',n=24,after=false;
const frames=db.frames.map(s=>s.split('.').map(t=>t.slice(-1).repeat(parseInt(t.slice(0,-1),36))).join(''));
function add(root,tag,text,cls){
 const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;root.append(e);return e;
}
function jump(root,label,index,reveal=false){
 const b=add(root,'button',label,'link');b.onclick=()=>{n=index;after=reveal;render()};return b;
}
for(const i of [2,6,17,18,20,24]){const b=jump($('jump'),'A'+i,i,[17,18,20].includes(i));b.id='j'+i}
const mark=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
function render(){
 const list=db[mode];n=Math.min(Math.max(n,1),list.length);
 const r=list[n-1], [x,y]=r.xy;
 $('action').replaceChildren();list.forEach(t=>{const o=add($('action'),'option','Niv. '+t.level+'  ·  A'+t.action+' / '+list.length);o.value=t.action});
 $('action').value=n;$('prev').disabled=n===1;$('next').disabled=n===list.length;
 for(const i of [2,6,17,18,20,24])mark('j'+i,i===n);
 mark('trial',mode==='trial');mark('base',mode==='base');mark('start',!after);mark('result',after);
 $('heading').textContent='Niveau '+r.level+' · A'+n;
 $('pos').textContent='Clic L'+(y+1)+' · C'+(x+1);
 const board=frames[after?r.after:r.before],ctx=$('grid').getContext('2d');
 $('grid').setAttribute('aria-label','Plateau '+(after?'après':'avant')+' le clic en ligne '+(y+1)+', colonne '+(x+1));
 for(let k=0;k<4096;k++){ctx.fillStyle=db.palette[parseInt(board[k],16)];ctx.fillRect((k%64)*10,Math.floor(k/64)*10,10,10)}
 if(!after){ctx.beginPath();ctx.arc(10*x+5,10*y+5,52,0,2*Math.PI);ctx.lineWidth=9;ctx.strokeStyle='#121212';ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle='#89ffe3';ctx.stroke()}
 $('help').textContent=after?'Retour stable du jeu après le clic.':'Le cercle vert indique le geste proposé. Cliquez sur « Après » pour révéler le retour.';
 const note=$('note');note.replaceChildren();
 if(n===24){
 add(note,'strong',mode==='trial'?'Le lecteur droit passe en premier.':'Le lecteur gauche passe en premier.');
 add(note,'span',mode==='trial'?'Sans le souvenir d’A17, le même mécanisme choisirait la gauche. Les deux lecteurs visent la même source avant le clic.':'Les deux lecteurs ont la même priorité. Le choix suit leur ordre. Basculez sur « Avec révision » pour comparer.');
 }else if(n>24){add(note,'span','Après la divergence, les numéros de gestes des deux parcours ne sont plus alignés.')}
 else{add(note,'span','Les deux parcours exécutent les mêmes gestes jusqu’à A23. Seule la version avec révision interroge ici les preuves du choix.')}
 const root=$('content');root.replaceChildren();
 function field(label,text){const div=add(root,'div',null,'block');add(div,'h3',label);add(div,'p',text,'explain')}
 function voice(v,phase){
  if(!v)return;
  const block=add(root,'div',null,'turn'), row=add(block,'div',null,'row');
  add(row,'strong','Inner voice · '+phase);
  if(phase==='Before'&&r.from)jump(row,'Evidence · A'+r.from,r.from,true);
  for(const [label,value] of [['Question',v.question],['Answer',v.answer],['Revision',v.revision]])if(value){add(block,'b',label);add(block,'p',value,'explain')}
  if(phase==='After'&&r.used)jump(block,'Used at A'+r.used+' →',r.used,false);
 }
 field('Why',r.why);voice(r.pre,'Before');field('Check',r.check);
 if(after){field('Observed',r.observed);voice(r.post,'After')}
 else{const b=add(root,'button','Reveal outcome →');b.style.marginTop='16px';b.onclick=()=>{after=true;render()}}
 if(r.twin){const box=add(root,'div',null,'line');add(box,'h3','Same screen · Without the recalled evidence');add(box,'p',r.twin,'explain')}
}
$('action').onchange=e=>{n=Number(e.target.value);after=false;render()};
$('prev').onclick=()=>{n--;after=false;render()};$('next').onclick=()=>{n++;after=false;render()};
$('start').onclick=()=>{after=false;render()};$('result').onclick=()=>{after=true;render()};
for(const id of ['base','trial'])$(id).onclick=()=>{mode=id;render()};
render();
</script></body></html>
`;
const dest=get('Inner-Voice.html');
if(process.argv.includes('--ecrire')) await writeFile(dest,html);
assert.equal(await readFile(dest,'utf8'),html);
console.log('Lecture OK ·',frames.length,'images ·',data.trial.length,'et',data.base.length,'gestes');
