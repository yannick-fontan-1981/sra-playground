import { campaign } from '../tableaux.mjs';
import { begin, ready, readProbe, answer, route, suggest } from './logic.mjs';

const $ = id => document.getElementById(id);
const body = document.body;
const titles = ['Première lumière','Reflets','Traversée','Contre-jour','Lueur fragile','Dernier éclat'];
const words = [['Anneau','Croix'],['Losange','Quatre points']];
const tints = ['#73f0d3','#ffbc7a'];
const sideName = ['gauche','droite'];
const inputs = [$('probe0'),$('probe1')], choices = [$('choice0'),$('choice1')];
const symbols = [
  '<circle r="20" fill="none" stroke="currentColor" stroke-width="10"/>',
  '<path d="M0-21V21M-21 0H21" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>',
  '<path d="M0-26 24 0 0 26-24 0Z" fill="currentColor"/>',
  [-13,13].map(x=>[-13,13].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="9" fill="currentColor"/>').join('')).join(''),
];
const art = value => symbols[2*board.skin+value];
const shapeName = value => words[board.skin][value];
const roles = ['Fourche','Sonde'];
const role = i => i === board.fork ? roles[0] : roles[1];
const keyIcons = [
  '<path d="M6 4v5a6 6 0 0 0 12 0V4m-6 11v6"/><path d="M4 4h4m8 0h4"/>',
  '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
];
const preference = 'prismes-human-v2';
const pref = () => { try { return JSON.parse(localStorage.getItem(preference)) || {}; } catch { return {}; } };
const initialPref = pref();
let current = 0, board, round, prior = null, help = false, epoch = 0;
let cleared = Number.isInteger(initialPref.cleared) && initialPref.cleared>=0 &&
  initialPref.cleared<=campaign.length ? initialPref.cleared : 0;
let fast = typeof initialPref.fast === 'boolean' ? initialPref.fast : matchMedia('(prefers-reduced-motion: reduce)').matches;
const tabs = campaign.map((c,i) => {
  const tab = document.createElement('button');
  tab.type='button'; tab.textContent=i+1;
  tab.setAttribute('aria-label','Niveau '+(i+1)+' · '+titles[i]);
  tab.onclick=()=>{ if (i!==current && i<=cleared) open(i); };
  $('levels').append(tab);
  return tab;
});
function savePrefs() {
  try { localStorage.setItem(preference,JSON.stringify({current,cleared,fast})); } catch {}
}
function syncHeader() {
  tabs.forEach((tab,i)=>{
    tab.disabled=i>cleared;
    tab.classList.toggle('solved',i<cleared);
    if (i===current) tab.setAttribute('aria-current','step');
    else tab.removeAttribute('aria-current');
  });
  $('level').textContent='Niveau '+String(current+1).padStart(2,'0')+' / 06';
  $('title').textContent=titles[current];
  body.dataset.level=current+1;
  body.classList.toggle('fast',fast);
  $('motion').setAttribute('aria-pressed',String(fast));
  $('motion').title=fast?'Rétablir les animations':'Réduire les animations';
  $('motion').setAttribute('aria-label',$('motion').title);
  savePrefs();
}
function open(index) {
  // Cancel any pending sequence, including an automatic retry.
  epoch++;
  current=index; board=campaign[index]; round=begin(); help=false; prior=null;
  if (document.activeElement?.tagName==='BUTTON') document.activeElement.blur();
  inputs.forEach((b,i)=>{
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+keyIcons[Number(i!==board.fork)]+'</svg>'+role(i);
    b.title=role(i)+' · Touche '+(i+1);
    b.setAttribute('aria-label',role(i)+' de '+sideName[i]);
  });
  choices.forEach((b,i)=>{
    b.innerHTML='<svg viewBox="-30 -30 60 60" aria-hidden="true">'+art(i)+'</svg>'+shapeName(i);
    b.title=shapeName(i)+' · Touche '+['Q','S'][i];
  });
  syncHeader();
  paint();
}

// Paths run from source to button. Both can be connected to a single shutter.
// At crossings the dark guard around the upper track makes the bridge visible.
function cable(i,side) {
  const x=(124+312*side)+(i?19:-19), dest=i?456:104, bend=i?214:163;
  const sign=Math.sign(dest-x), r=Math.min(16,Math.abs(dest-x)/2);
  if (r<2) return 'M'+x+' 116L'+dest+' 267';
  return 'M'+x+' 116V'+(bend-r)+'Q'+x+' '+bend+' '+(x+r*sign)+' '+bend+
    'H'+(dest-r*sign)+'Q'+dest+' '+bend+' '+dest+' '+(bend+r)+'V267';
}
function tracks(s, target=s, t=0) {
  $('routes').innerHTML=[1,0].map(i=>{
    const from=route(board,s,i), to=route(board,target,i);
    const d=cable(i,from+(to-from)*t), color=tints[i];
    const tail=i?'M395 316H351':'M165 316H209';
    return '<g fill="none" stroke-linecap="round">'+
      '<path d="'+d+'" stroke="#0b192a" stroke-width="17"/>'+
      '<path d="'+d+'" stroke="'+color+'" opacity=".15" stroke-width="11"/>'+
      '<path id="lead'+i+'" d="'+d+'" stroke="'+color+'" stroke-width="4.5"/>'+
      '<path id="tail'+i+'" d="'+tail+'" stroke="'+color+'" opacity=".5" stroke-width="3" stroke-dasharray="3 7"/>'+
      '<path id="line'+i+'" stroke="#fff" stroke-width="5" d="'+d+'" opacity="0"/></g>';
  }).join('');
}
function sockets(s, focus = -1, tone = '#fff') {
  $('sockets').innerHTML=[0,1].map(i=>{
    const seen=s.seen[i]!==null;
    const lit=i===focus;
    const asking=ready(s) && !s.won && i===s.answer && focus===-1;
    const color=lit?tone:asking?'#e5edff':seen?'#78eed5':'#aec1dc';
    const tick='<path d="m-12 0 8 8 17-18" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
    const mystery='<text y="12" fill="'+color+'" font-size="36">?</text>';
    return '<g transform="translate('+(i?436:124)+' 78)" text-anchor="middle">'+
      '<text y="-54" fill="'+color+'" letter-spacing="2" font-size="15">'+sideName[i].toUpperCase()+'</text>'+
      (lit||asking?'<rect x="-68" y="-46" width="136" height="92" rx="21" fill="'+color+'" opacity=".15"/>':'')+
      '<rect x="-60" y="-38" width="120" height="76" rx="15" fill="url(#slot)" stroke="'+color+'" stroke-width="'+(lit||asking?3:1.6)+'"/>'+
      '<rect x="-51" y="-29" width="102" height="58" rx="10" fill="#091624"/>'+
      '<path d="M-43-8h10m-10 8h10m-10 8h10m66-16h10M33 0h10M33 8h10" stroke="#29455f" stroke-width="3"/>'+
      (seen ? tick : mystery)+[0,1].map(j=>'<circle cx="'+(j?19:-19)+'" cy="38" r="5" fill="'+
      (route(board,s,j)===i?tints[j]:'#22364c')+'" stroke="#091624" stroke-width="2"/>').join('')+'</g>';
  }).join('');
}
function display(value,label,tone='#9eb9db') {
  const ghost = '<circle r="23" fill="none" stroke="#607b9b" stroke-width="2.5" stroke-dasharray="3 6"/>';
  const stripes = '<path d="M-22 0 0-22M-20 18 18-20M0 22 22 0" stroke="currentColor" stroke-linecap="round" stroke-width="6"/>';
  const error = '<path d="M0-22V5M0 20v.5" stroke="currentColor" stroke-linecap="round" stroke-width="9"/>';
  $('glyph').innerHTML=value===null?ghost:value==='repair'?stripes:value==='conflict'?error:art(value);
  $('glyph').style.color=value===null?'#627e97':Number.isInteger(value)?'#fff':tone;
  $('ring').setAttribute('stroke',tone);
  $('lensLabel').textContent=label.toUpperCase();
}
function result(last) {
  if (!last) return display(null,'Lecture');
  const label=last.fault==='repair'?'Brouillé':last.fault?'En conflit':sideName[last.side];
  display(last.fault || last.value,label,last.fault?'#ffbc7a':tints[last.button]);
}
function explain(stage,title,tip) {
  $('stage').textContent=stage;
  $('prompt').textContent=title;
  $('tip').textContent=tip;
}
function phase(name) {
  body.dataset.phase=name;
  const playing=name==='play';
  inputs.forEach(b=>{
    b.disabled=!playing;
    b.classList.remove('glow','sending');
  });
  $('replay').disabled=!prior || !playing;
  $('help').disabled=!playing;
  $('help').setAttribute('aria-pressed',String(help));
  $('help').querySelector('span').textContent=help?'Masquer l’indice':'Un indice';
  const ask=playing && ready(round);
  $('question').hidden=!ask;
  choices.forEach(b=>{b.disabled=!ask;});
  $('quiet').hidden=ask || name==='win';
  $('next').hidden=name!=='win';
  $('quiet').querySelector('span').textContent=name==='retry'?'Le niveau reprend automatiquement.':'Tu peux relire les signes autant de fois que tu veux.';
}
function instructions() {
  const l=round.last;
  if (round.won) {
    const wrap=[
      'La fourche a lu le signe de gauche avant de séparer les fils.',
      'Cette fois, la fourche a changé de côté. Le même bouton pouvait donc lire les deux signes.',
      'Les fils se croisent. Chaque couleur continue sa route de l’autre côté.',
      'Les formes ont changé, mais les fils se lisent toujours de la même façon.',
      'La sonde a contourné le brouillage en lisant les côtés l’un après l’autre.',
      'Les deux lectures de la fourche se contredisaient. La sonde a permis de vérifier chaque côté.',
    ];
    return explain('Niveau réussi',current===5?'Les six niveaux sont résolus !':'Les deux signes sont justes !',wrap[current]);
  }
  if (ready(round)) {
    const i=round.answer;
    let hint;
    if(help && board.mode!=='clear') {
      hint='La sonde alterne entre les deux côtés. Relis jusqu’à voir le côté demandé sous la loupe.';
      inputs[1-board.fork].classList.add('glow');
    } else if(help) {
      hint='Pour vérifier, suis le fil qui part du côté demandé et appuie sur le bouton éclairé.';
      inputs[route(board,round,0)===i?0:1].classList.add('glow');
    } else if (l.fault) {
      hint='Tes deux lectures fiables restent acquises. La sonde permet de les revoir.';
    } else if (current===0 && i!==l.side) {
      hint='La loupe montre le signe de '+sideName[l.side]+'. Tu peux relire à '+sideName[i]+' si tu hésites.';
    } else if (i===0) {
      hint='Choisis le signe de gauche, même si tu l’as découvert en second.';
    } else {
      hint='Le premier choix est juste. Quel signe as-tu trouvé à droite ?';
    }
    return explain(i?'Réponse 2 sur 2':'Réponse 1 sur 2','Quel signe à '+sideName[i]+' ?',hint);
  }
  const recommended=suggest(board,round), key=role(recommended);
  const verbose=help||current===0||l?.repeat;
  if(verbose) inputs[recommended].classList.add('glow');
  if (!round.split) {
    if(l) return explain('Les fils sont encore réunis','Essaie la fourche',l.fault?
      'La lecture est incertaine. La fourche ouvre un autre chemin.':
      'La sonde lit le même côté sans déplacer les fils. La fourche les sépare après la lecture.');
    if(help && current===0) return explain('Un indice','Regarde les deux fils en haut',
      'Ils aboutissent tous les deux à gauche. La fourche lit ce côté, puis sépare les fils.');
    if(current===0 || help) return explain('Première lecture','Appuie sur la fourche',
      'Les deux fils partent du même côté. Suis la lumière jusqu’à la loupe, puis regarde les fils se séparer.');
    return explain('Première lecture',current===1?'Quel côté est relié ?':'Suis les fils',
      current===1?'Regarde en haut avant de lire. La fourche peut servir deux fois.':
      current===2?'La fourche a changé de place. Au croisement, suis la couleur de ton fil.':
      current===3?'De nouveaux signes sont cachés. Repère le côté que la fourche va lire.':
      current===4?'Certains signaux sont brouillés. Une lecture illisible peut être vérifiée avec l’autre bouton.':
      'Un même côté doit toujours donner le même signe. Vérifie la lecture si elle change.');
  }
  if(l.fault) return explain('À vérifier',l.fault==='repair'?'Signal brouillé':'Deux lectures incompatibles',
    l.fault==='repair'?'Les rayures ne donnent aucun signe. Utilise la sonde pour lire les côtés un par un.':
    'Deux signes se sont succédé pour le même côté. Ne retiens aucun des deux. Essaie la sonde.');
  const target=round.seen[0]===null?0:1, where=sideName[target];
  const known=sideName[l.side];
  if(l.independent) return explain('Une lecture fiable','La sonde a changé de côté',
    'Tu viens de lire à '+known+'. Appuie encore sur la sonde pour lire à '+where+'.');
  if(l.repeat) return explain('Même lecture','Tu as relu à '+known,
    'Le premier signe reste acquis. Suis le fil de '+where+' jusqu’à la '+key.toLowerCase()+'.');
  if(verbose) return explain('Un côté découvert','Lis maintenant à '+where,
    'La coche indique le côté lu. '+(l.button===recommended?'La fourche a changé de côté. Appuie encore dessus.':'Suis l’autre fil et appuie sur la '+key.toLowerCase()+'.'));
  return explain('Un côté découvert','Quel fil reste à suivre ?',
    'Tu as lu à '+known+'. Les fils ont bougé. Cherche le bouton relié à '+where+'.');
}
function paint() {
  $('light').setAttribute('opacity',0);
  tracks(round); sockets(round); result(round.last);
  phase(round.won?'win':'play');
  if(round.won) $('next').textContent=current===5?'Rejouer depuis le début':'Niveau suivant';
  instructions();
}

// One cancelable timeline. During a replay the old wiring is drawn only on
// screen. No re-read and no mutation of the player's answers or progress.
const ease = t => t*t*(3-2*t);
function animate(before,after,replaying) {
  const run = ++epoch;
  const l=after.last, i=l.button, side=sideName[l.side], color=tints[i];
  const steering=[0,1].some(b=>route(board,before,b)!==route(board,after,b));
  phase('busy');
  tracks(before); sockets(before);
  display(null,'Lecture',color);
  const head=$('lead'+i), line=$('line'+i), tail=$('tail'+i), light=$('light');
  const length=head.getTotalLength(), tailLength=tail.getTotalLength();
  inputs[i].classList.add('sending');
  light.setAttribute('stroke',color);
  const label=replaying?'Relecture':'Lecture en cours';
  const frames=[];
  function scene(time,enter,update) {
    frames.push({ms:fast?(update?40:Math.min(time,185)):time,enter,update});
  }
  function glide(path,distance) {
    if (fast) return;
    const p=path.getPointAtLength(distance);
    light.setAttribute('transform','translate('+p.x+','+p.y+')');
    light.setAttribute('opacity','1');
  }
  scene(375,()=>{
    explain(label,'Le fil mène à '+side,'La lumière remonte jusqu’au signe caché.');
    line.setAttribute('opacity','0.55');
    line.setAttribute('stroke-dasharray',length+' '+length);
  },p=>{
    line.setAttribute('stroke-dashoffset',-length*(1-p));
    glide(head,length*(1-p));
  });
  scene(225,()=>{
    sockets(before,l.side,color);
    $('lensLabel').textContent=side.toUpperCase();
  });
  scene(450,()=>{
    explain(label,'Lecture à '+side,'Le signe revient vers la loupe par le même fil.');
  },p=>{
    glide(head,length*p);
    line.setAttribute('stroke-dashoffset',length*p);
  });
  scene(155,()=>{
    inputs[i].classList.remove('sending');
    line.setAttribute('opacity','0');
  },p=>glide(tail,tailLength*p));
  function reveal(mark,subtitle) {
    light.setAttribute('opacity','0');
    display(mark,subtitle,color);
  }
  if (l.fault==='conflict') {
    scene(520,()=>{
      reveal(0,side+' · 1');
      explain('Contrôle du signal','Première lecture à '+side,'Le même côté va être vérifié une seconde fois.');
    });
    scene(130,()=>display(null,side));
    scene(550,()=>{
      reveal(1,side+' · 2');
      explain('Contrôle du signal','Le signe a changé','Deux résultats différents pour le même côté. Il faut une autre mesure.');
    });
  }
  scene(steering?480:235,()=>{
    light.setAttribute('opacity','0');
    result(l);
    sockets(after,l.side,color);
    const name=l.fault?'Lecture incertaine':shapeName(l.value)+' à '+side;
    explain(label,name,l.fault?'Ce signe ne peut pas être retenu.':
      l.repeat?'Ce côté était déjà connu.':'La coche indique le côté que tu viens de lire.');
  });
  if(steering) scene(510,()=>{
    explain(label,l.opens?'Les fils se séparent':'La sonde se déplace',
      l.opens?(l.fault?'La sonde est prête à prendre le relais.':'La lecture reste celle du premier branchement.'):
        'La prochaine lecture portera sur l’autre côté.');
    sockets(after);
  },p=>tracks(before,after,ease(p)));
  let ix=0, onset;
  function frame(t) {
    if(run!==epoch) return;
    const f=frames[ix];
    if (onset===undefined) { onset=t; f.enter(); }
    const p=Math.min(1,(t-onset)/f.ms);
    if(f.update) f.update(p);
    if(p===1) {
      ix++; onset=undefined;
      if(ix===frames.length) { paint(); return; }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function press(i) {
  if(body.dataset.phase!=='play') return;
  const before=round;
  round=readProbe(board,before,i);
  prior={before,after:round};
  help=false;
  animate(before,round,false);
}
function choose(value) {
  if(body.dataset.phase!=='play' || !ready(round)) return;
  const previous=round;
  const updated=answer(board,previous,value);
  if(!ready(updated)) {
    const run=++epoch;
    phase('retry');
    explain('Nouvel essai','Reprenons ce niveau',
      'Ce n’était pas le signe de '+sideName[previous.answer]+'. Regarde le côté qui s’éclaire avant que les fils bougent.');
    setTimeout(()=>{if (run===epoch) open(current);},1450);
    return;
  }
  round=updated; help=false;
  if(round.won) {
    cleared=Math.max(cleared,current+1);
    syncHeader();
    paint();
    $('next').focus({preventScroll:true});
  } else {
    // Ignore a second click from an accidental double tap on the first answer.
    const run=++epoch;
    phase('busy');
    sockets(round);
    explain('Première réponse','Le signe de gauche est juste !','Il reste le signe de droite.');
    setTimeout(()=>{if(run===epoch) paint();},400);
  }
}
inputs.forEach((b,i)=>{ b.onclick=()=>press(i); });
choices.forEach((b,i)=>{ b.onclick=()=>choose(i); });
$('reset').onclick=()=>open(current);
$('next').onclick=()=>{if(round.won) open((current+1)%campaign.length);};
$('replay').onclick=()=>{
  if(prior && body.dataset.phase==='play') animate(prior.before,prior.after,true);
};
$('help').onclick=()=>{
  if(body.dataset.phase!=='play') return;
  help=!help; paint();
};
$('motion').onclick=()=>{
  fast=!fast; syncHeader();
  if(body.dataset.phase==='play') {
    explain('Animation',fast?'Mouvements réduits':'Trajets animés',
      fast?'Les lectures seront plus rapides. Tu peux toujours revoir le dernier trajet.':'La lumière suivra le trajet de chaque lecture.');
    const run=++epoch;
    setTimeout(()=>{if(run===epoch && body.dataset.phase==='play') instructions();},1300);
  }
};
document.addEventListener('keydown',e=>{
  if(e.repeat || e.altKey || e.metaKey || e.ctrlKey || body.dataset.phase!=='play') return;
  const key=/^Digit[12]$/.test(e.code)?e.code.slice(-1):e.key.toLowerCase();
  const element=({'1':inputs[0],'2':inputs[1],q:choices[0],s:choices[1],r:$('replay'),h:$('help')})[key];
  if(element && !element.disabled) { e.preventDefault(); element.click(); }
});
open(Number.isInteger(initialPref.current) && initialPref.current>=0 &&
     initialPref.current<=Math.min(5,cleared)?initialPref.current:0);
