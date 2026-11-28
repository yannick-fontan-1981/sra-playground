import { VERSION, INKS, boards, combine, initial, advance } from './atelier.mjs';
const storageKey = 'sra-atelier-paire01-' + VERSION;
const $ = id => document.getElementById(id);
let session = initial();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored && [0,1].includes(stored.game) && stored.results?.length === 2 &&
    stored.results.every(r => Number.isInteger(r.page) && r.page >= 0 && r.page <= 3 &&
      r.order?.length === 3 && r.attempts?.length === 2 && r.picks)) session = stored;
} catch {}
let reviewing = false;
let copied = false;
const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(session)); } catch {} };
const ctx = () => session.results[session.game];
const name = k => k ? 'B' : 'A';
function tile(value) {
  return value < 0 ? '<span class="cell"></span>' :
    '<span class="cell c'+value+'">'+INKS[value].mark+'</span>';
}
function grid(values, title, holes, run) {
  const cells = values.map((v,i) => {
    const n = holes?.indexOf(i) ?? -1;
    if(n < 0) return tile(v);
    const value = run.picks[i];
    const msg = 'Case '+(n+1)+', ligne '+(Math.floor(i/5)+1)+', colonne '+(i%5+1)+', '+(INKS[value]?.name ?? 'vide');
    return '<button type="button" class="cell hole '+(value === undefined ? '' : 'filled c'+value)+
      '" data-hole="'+n+'" aria-pressed="'+(n === run.focus)+'" aria-label="'+msg+'">'+
      (INKS[value]?.mark ?? (n+1))+'</button>';
  });
  const description = values.reduce((rows, v, i) => {
    const cell = holes?.includes(i) ? 'à compléter' : (INKS[v]?.name ?? 'vide');
    if (i%5 === 0) rows.push([]);
    rows.at(-1).push(cell); return rows;
  }, []).map((row,i) => 'Ligne '+(i+1)+' : '+row.join(', ')).join('. ');
  return '<div class="grid" role="'+(holes ? 'group' : 'img')+'" aria-label="'+title+'. '+description+'">'+cells.join('')+'</div>';
}
function plates(board,order) {
  return '<div class="cards">'+ order.map(k => '<div class="card"><p class="plate-title"><i class="swatch-dot c'+k+
    '"></i>'+INKS[k].name+'</p>'+grid(Array.from({length:25}, (_,i) => board.masks[k].includes(i)?k:-1),'Plaque '+INKS[k].name)+'</div>').join('')+'</div>';
}
function workbench(board,order,practice) {
  const run = ctx();
  const controls = practice ? '<div class="row-buttons"><button data-swap="0">Permuter 1 et 2</button><button data-swap="1">Permuter 2 et 3</button></div>' :
    '<p class="help">Choisis une case numérotée, puis son encre.</p><div class="swatches">'+
    INKS.map((ink,k) => '<button data-ink="'+k+'"><span class="chip c'+k+'" aria-hidden="true">'+ink.mark+'</span>'+ink.name+'</button>').join('')+'</div>';
  return '<div class="field"><section><h3>Plaques</h3>'+plates(board,order)+controls+
    '</section><section class="output"><h3>'+ (practice?'Tirage d’essai':'Tirage à compléter')+'</h3>'+
    grid(combine(board,order,session.game),'Tirage',practice ? null : board.holes,run)+'</section></div>';
}
function score(r) {
  return r.page === 3 ? '2 planches validées' : Math.max(0,r.page-1)+' / 2 planches validées';
}
function report() {
  return ['Atelier des tirages · paire 01 · v'+VERSION, ...session.results.map((r,g) =>
    'Jeu '+name(g)+' — '+score(r)+'. Propositions par planche : '+r.attempts.join(' / ')+
    '. Permutations d’essai : '+r.swaps+'.'+(r.note ? '\nMon observation : '+r.note : ''))].join('\n');
}
function render(focusStage=false) {
  const g=session.game, r=ctx(), page=r.page;
  $('tabA').setAttribute('aria-pressed',String(g===0)); $('tabB').setAttribute('aria-pressed',String(g===1));
  $('badge').textContent = name(g);
  $('stage').textContent=['Planche d’essai','Planche 1 sur 2','Planche 2 sur 2','Jeu '+name(g)+' terminé'][page];
  $('steps').innerHTML=[0,1,2].map(i=>'<i class="'+(page>i?'done':page===i?'current':'')+'"></i>').join('');
  $('steps').setAttribute('aria-label',$('stage').textContent);
  let html;
  if(page===0) {
    html='<p class="sub">Les trois plaques produisent le tirage affiché. Tu peux les permuter librement.</p>'+
      workbench(boards[0],r.order,true)+'<div class="bottom"><span class="cell-count">Essai libre</span><button id="start" class="primary">Passer aux planches</button></div>';
  } else if(page<3) {
    const b=boards[page], count=Object.keys(r.picks).length;
    html='<p class="sub">'+(page===2?'Première planche validée. ':'')+'Retrouve l’encre des quatre cases manquantes.</p>'+
      workbench(b,b.order,false)+'<p class="notice" role="status">'+r.notice+'</p><div class="bottom"><span class="cell-count" aria-live="polite">'+count+
      ' / 4 cases remplies</span><button class="primary" id="check" '+(count===4?'':'disabled')+'>Vérifier le tirage</button></div>'+
      '<details id="revisit" '+(reviewing?'open':'')+'><summary>Revoir la planche d’essai</summary>'+workbench(boards[0],r.order,true)+'</details>';
  } else {
    html='<section class="end"><h3>Deux planches validées.</h3><p class="result-copy">'+(session.results.every(s=>s.page===3)?
      'Tu as terminé la paire. Tu peux copier les résultats et les partager dans le chat.':'Ton résultat est enregistré dans ce navigateur.')+
      '</p><label for="note">Qu’as-tu remarqué dans le jeu '+name(g)+' ?</label><textarea id="note" placeholder="Ton observation (facultatif)"></textarea>'+
      '<div class="actions">'+(session.results[1-g].page<3?'<button id="next" class="primary">Jouer au jeu '+name(1-g)+'</button>':'')+
      '<button id="copy">'+(copied?'Bilan copié':'Copier mon bilan')+'</button></div><textarea id="fallback" aria-label="Bilan à copier" readonly hidden></textarea></section>';
  }
  $('play').innerHTML=html;
  if($('note')) $('note').value=r.note;
  if ($('revisit')) $('revisit').ontoggle=e=>{reviewing=e.currentTarget.open};
  if(focusStage) $('stage').focus({preventScroll:true});
}
function changeGame(g) { session.game=g; reviewing=false; copied=false; save(); render(true); }
$('tabA').onclick=()=>changeGame(0); $('tabB').onclick=()=>changeGame(1);
$('play').addEventListener('input',e=>{if(e.target.id==='note'){ctx().note=e.target.value;copied=false;save();if($('copy')) $('copy').textContent='Copier mon bilan';}});
$('play').addEventListener('click',async e=>{
  const b=e.target.closest('button'); if(!b) return;
  const r=ctx();
  if(b.hasAttribute('data-swap')) {
    const j=Number(b.dataset.swap);
    [r.order[j],r.order[j+1]]=[r.order[j+1],r.order[j]];
    r.swaps++; save(); render(); $('play').querySelector('[data-swap="'+j+'"]').focus({preventScroll:true}); return;
  }
  if(b.hasAttribute('data-hole')) {
    r.focus=Number(b.dataset.hole); save(); render();
    $('play').querySelector('[data-hole="'+r.focus+'"]').focus({preventScroll:true}); return;
  }
  if(b.hasAttribute('data-ink')) {
    const holes=boards[r.page].holes;
    r.picks[holes[r.focus]]=Number(b.dataset.ink); r.notice='';
    const empty=holes.findIndex(i=>r.picks[i]===undefined);
    if(empty>=0) r.focus=empty;
    save(); render(); $('play').querySelector('[data-ink="'+b.dataset.ink+'"]').focus({preventScroll:true}); return;
  }
  if(b.id==='start'){r.page=1; reviewing=false;save();render(true);return;}
  if(b.id==='check'){const previous=r.page;advance(r,session.game);reviewing=false;save();render(previous!==r.page);return;}
  if(b.id==='next'){changeGame(1-session.game);return;}
  if(b.id==='copy'){
    try {await navigator.clipboard.writeText(report());copied=true;b.textContent='Bilan copié';}
    catch {const box=$('fallback');box.hidden=false;box.value=report();box.focus();box.select();}
  }
});
$('reset').onclick=()=>$('confirm').showModal(); $('cancel').onclick=()=>$('confirm').close();
$('erase').onclick=()=>{$('confirm').close();session=initial();reviewing=false;copied=false;save();render(true);};
render();
