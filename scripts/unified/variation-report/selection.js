const selected=data.selection.summary;
const {transmission,blocks:connections,proofs}=data.selection;
const findContract=k=>transmission.bindings[bindings[k].id];
const serialName=serial=>'C'+String(serial+1).padStart(6,'0');
const atIndex=n=>variants[Math.floor(n/100)][n%100];
const atBlock=(block,serial)=>{
  const n=block.codes[serial-block.start];
  return {left:atIndex(Math.floor(n/1400)),right:atIndex(n%1400)};
};
const atSerial=n=>connections.find(t=>t.start<=n&&t.start+t.codes.length>n);
function pairName(serial){
  const block=atSerial(serial),{left,right}=atBlock(block,serial);
  return bindings[block.w].id+'.'+block.role[0]+'.'+left.id+'~'+bindings[block.z].id+'.'+block.role[1]+'.'+right.id;
}
function jumpPair(id){
  const parts=id.split('~');
  const parse=s=>{
    const m=/^(W\d{3})\.([MP])\.Q(\d{2})\.(\d{3})$/.exec(s);
    if(!m||!byId.has(m[1])||!variants[+m[3]-1]?.[+m[4]-1])return;
    return {w:byId.get(m[1]),s:m[2],index:100*(+m[3]-1)+(+m[4]-1)};
  };
  const [a,b]=parts.map(parse);
  if(!a||!b||parts.length!==2){$('problem').textContent='Indiquer deux codes de variation séparés par ~.';return}
  const block=connections.find(t=>t.w===a.w&&t.z===b.w&&t.role===a.s+b.s);
  const slot=block?.codes.indexOf(a.index*1400+b.index)??-1;
  if(slot>=0){openSerial(block.start+slot);return}
  $('problem').textContent='Paire absente de cette sélection. Les deux fiches restent consultables séparément.';
}
function openSerial(serial){
  const {w,z,role}=atSerial(serial);
  go({view:'join',serial,w,z,s:role[0],b:role[1]});
}
function openMatching(){
  const {w,s,a,i,z,b}=state;
  const links=connections.filter(t=>t.w===w&&t.role[0]===s);
  const variation=a*100+i;
  const matches=links.flatMap(t=>{
    const slot=t.codes.findIndex(v=>Math.floor(v/1400)===variation);
    return slot<0?[]:[{serial:t.start+slot,score:Number(t.z===z)*2+Number(t.role[1]===b)}];
  }).sort((u,v)=>v.score-u.score);
  if(matches.length)openSerial(matches[0].serial);
  else if(links.length){
    const link=links.find(t=>t.z===z&&t.role[1]===b)??links[0];
    go({view:'join',serial:link.start,w,z:link.z,s,b:link.role[1],
      notice:'Aucune sélection ne part de '+address()+'. Voici une autre variation de la même situation.'});
  }else go({view:'join'});
}
const receivingRule=(to,right)=>{
  const group=String.fromCharCode(65+right.axis)+(1+Math.floor((Number(right.id.slice(-3))-1)/10));
  return [to,to.second,...to.extra??[]].find(rule=>rule?.group===group);
};
const qLabel=k=>'Q'+String(k+1).padStart(2,'0');
const orientation=k=>sides[k[0]]+' → '+sides[k[1]].toLowerCase();
let activeRole='MP',activeCell=null;
function matrix(){
  const n=questions.length,{counts}=selected.questions[activeRole],max=Math.max(...counts);
  const cells=questions.map(([,title],i)=>[qLabel(i)+' · '+title,...questions.map(([,name],j)=>{
    const k=i*n+j,count=counts[k],label=title+' → '+name+' · '+fmt(count)+' paires';
    return '<button data-cell="'+k+'" title="'+label+'" aria-label="'+label+'" aria-pressed="false" style="--density:'+Math.round(4+32*count/max)+'%">'+fmt(count)+'</button>';
  })]);
  $('crossTable').innerHTML=table(['Départ ↓ · Arrivée →',...questions.map(([,name],i)=>'<span title="'+name+'">'+qLabel(i)+'</span>')],cells,'cross');
  $('cellDetail').replaceChildren();
  const pick=(cell,scroll=true)=>{
    activeCell=cell;
    const i=Math.floor(cell/n),j=cell%n;
    const serials=[];
    for(const block of connections)if(block.role===activeRole){
      for(let z=0;z<block.codes.length;z++){
        const code=block.codes[z];
        if(Math.floor(code/140000)===i&&Math.floor(code%1400/100)===j)serials.push(block.start+z);
      }
    }
    const name=questions[i][1]+' → '+questions[j][1];
    $('cellDetail').innerHTML='<label for="fromCell"><b>'+name+'</b> · '+fmt(serials.length)+' propositions</label><div class="tools"><select id="fromCell"></select><button id="openCell">Lire cette paire</button></div>';
    $('fromCell').replaceChildren(...serials.map(serial=>{
      const block=atSerial(serial),{left,right}=atBlock(block,serial);
      return option(serial,serialName(serial)+' · '+bindings[block.w].origin+' / '+left.name+' → '+bindings[block.z].origin+' / '+right.name);
    }));
    $('openCell').disabled=!serials.length;
    $('openCell').onclick=()=>openSerial(+$('fromCell').value);
    $('crossTable').querySelectorAll('button').forEach(el=>marker(el,cell===+el.dataset.cell));
    if(scroll){$('cellDetail').scrollIntoView({block:'nearest'});$('fromCell').focus({preventScroll:true})}
  };
  $('crossTable').querySelectorAll('button').forEach(el=>el.onclick=()=>pick(+el.dataset.cell));
  if(activeCell!=null)pick(activeCell,false);
}
function bindMatrix(){
  $('crossRole').replaceChildren(...Object.keys(selected.questions).map(role=>option(role,orientation(role))));
  $('crossRole').value=activeRole;
  $('crossRole').onchange=()=>{activeRole=$('crossRole').value;matrix()};
  matrix();
}

function selectionTotals(){
  const t=selected.stats;
  return '<h2>Compositions de variations · '+fmt(t.retained)+' retenues</h2>'+
    '<p>'+fmt(t.linkedPairs)+' raccords possibles entre situations pour '+fmt(Object.keys(transmission.types).length)+' types de conséquences. Après vérification du rôle transmis, '+fmt(t.examined)+' paires sont examinées. On exclut '+fmt(t.aliased)+' paires de même famille et on regroupe '+fmt(t.duplicates)+' redondances. Cela donne '+fmt(t.distinct)+' possibilités locales. Le filtre global écarte '+fmt(t.saturated)+' possibilités déjà couvertes. Le plafond est atteint avant d’examiner les '+fmt(t.unvisited)+' suivantes.</p>'+
    '<div class="metric">'+Object.entries(t.directions).map(([k,n])=>'<div><span>'+fmt(n)+'</span>'+sides[k[0]]+' → '+sides[k[1]].toLowerCase()+'</div>').join('')+'</div>'+
    '<p class="hint">'+fmt(t.rolesAsSource)+' fiches en amont et '+fmt(t.rolesAsTarget)+' en aval. '+fmt(t.betweenGames)+' compositions rapprochent deux jeux différents. Le transfert réel reste à tester. Sélection '+qr(selected.selection.slice(0,12))+'.</p>'+
    '<div class="tools"><button id="exampleSelection">Parcourir la sélection →</button></div>'+
    '<h2>Croisement des 14 questions</h2>'+
    '<p>Choisis un sens puis une case pour lire les paires correspondantes. Chaque ligne désigne la question de départ. Chaque colonne désigne la question d’arrivée. La couleur indique le nombre de propositions retenues.</p>'+
    '<div class="tools"><label for="crossRole">Sens du raisonnement</label><select id="crossRole"></select></div><div id="crossTable"></div><div id="cellDetail" aria-live="polite"></div>'+
    box('Comment les paires sont retenues',
      '<p>Le raccord porte une hypothèse de sens. Les deux situations doivent pouvoir partager le même accès, moyen, repère ou autre conséquence. Leurs deux modalités doivent être réalisables et les autres facteurs isolables.</p>'+
      '<p>Pour chaque raccord, un seul représentant peut occuper la même combinaison de familles et de lois binaires. Une même paire ordonnée d’idées est retenue au plus une fois dans tout le rapport, même en changeant de situation ou de rôle. Les quotas privilégient les questions et les types de conséquence peu représentés.</p>'+
      '<p>Quand la transmission est figée, le contraste attendu disparaît. Quand le contexte B du destinataire est inversé, le contraste disparaît pour '+fmt(t.vanishes)+' propositions et s’inverse pour '+fmt(t.reverses)+'. Ces propriétés sont imposées par la construction des règles. '+fmt(t.proofs)+' démonstrations symboliques distinctes sont partagées entre les propositions retenues.</p>'+
      table(['Question','Départ','Arrivée'],questions.map(([k,name])=>[name,fmt(t.sourceQuestions[k]??0),fmt(t.targetQuestions[k]??0)])));
}
function instructions(out,proof,c1,c2,left,right){
  const guidance=data.guards[out];
  const identity='<p><b>Ce qui doit relier les deux situations.</b> '+escapeHtml(guidance.identity)+'</p>'+
    '<p><b>Sans la condition transmise.</b> '+escapeHtml(guidance.off)+'</p>'+
    '<p><b>Avec cette condition.</b> '+escapeHtml(guidance.on)+'</p>';
  const agreement=(id,text)=>'<label>'+text+' <select id="'+id+'"><option value="?">À vérifier</option><option value="1">Oui</option><option value="0">Non</option></select></label>';
  const read=(stage,i,step,context)=>{
    const name=stage+i;
    return '<label for="'+name+'"><b>E'+(step+1)+'</b> · '+escapeHtml(slot(stage==='source'?left:right,step).join(' · '))+'</label>'+
      '<select id="'+name+'"><option value="?">Inconnu</option><option value="blocked">Essai impossible</option><option value="different">Autre intervention</option>'+
      [0,1].map(x=>'<option value="'+x+'">'+met(x)+'</option>').join('')+'</select>';
  };
  const rows=['source','primary','fixed','boundary'].map((stage,j)=>{
    const labels=['Premier effet','Suite proposée','Transmission figée','Autre contexte'];
    return [labels[j],...proof.runs.map((step,i)=>{
      const input=[step.input,step.condition+proof.right*2,proof.fixed[i].condition+proof.right*2,step.condition+2*(1-proof.right)][j];
      return read(stage,i,input,j?c2:c1);
    })];
  });
  return '<div class="card guard"><h3>Ces deux branches sont-elles réalisables ?</h3>'+identity+
    '<p class="hint">Une intervention inaccessible suspend la comparaison. Un changement de moyen peut introduire une autre cause. Chaque suite ci-dessous est une prévision sous ces conditions.</p></div>'+
    box('Éprouver cette composition sur deux branches',
      '<p>Simule les résultats des essais ou indique une intervention impossible. Les réponses sont temporaires. Elles ne sont ni enregistrées ni envoyées au moteur.</p>'+
      '<div class="tools">'+agreement('linkShared','Même relation suivie')+agreement('linkHeld','Autres conditions conservées')+'</div>'+
      table(['Contrôle','Branche 1','Branche 2'],rows,'access')+
      '<div class="tools"><button id="fillLinked">Simuler les prévisions</button><button id="resetLinked">Effacer</button></div><p id="assessment" aria-live="polite"></p>');
}
function assessInputs(proof){
  const stages=['source','primary','fixed','boundary'];
  const stageName={identity:'relation commune',invariants:'conditions de comparaison',source:'premier effet',
    primary:'suite proposée',fixed:'transmission figée',boundary:'autre contexte'};
  const gate=id=>$(id).value==='?'?null:$(id).value==='1';
  const refresh=()=>{
    const arms=proof.runs.map((item,i)=>{
      const steps=[item.input,item.condition+2*proof.right,proof.fixed[i].condition+2*proof.right,item.condition+2*(1-proof.right)];
      return Object.fromEntries(stages.map((stage,j)=>{
        const value=$(stage+i).value;
        return [stage,{input:value==='different'?steps[j]^1:steps[j],
          access:value==='?'?null:value!=='blocked',observed:/^[01]$/.test(value)?+value:null}];
      }));
    });
    const answer=linkedExperiment(proof,{shared:gate('linkShared'),held:gate('linkHeld'),arms});
    const msg={consistent:'Accord sur les huit lectures simulées. Le transfert reste à vérifier en situation.',
      open:'Conclusion en attente',refuted:'Prévision contredite',blocked:'Essai impossible, comparaison suspendue',
      incompatible:'Interventions non comparables',conflict:'Lecture incohérente'};
    $('assessment').textContent=msg[answer.status]+(answer.status==='consistent'?'':' · '+stageName[answer.stage]+(answer.arm==null?'':' · branche '+(answer.arm+1))+'.');
  };
  for(const key of ['linkShared','linkHeld',...stages.flatMap(t=>[t+0,t+1])])$(key).onchange=refresh;
  function apply(fill){
    $('linkShared').value=$('linkHeld').value=fill?'1':'?';
    proof.runs.forEach((step,i)=>{
      const values=[step.value,step.forecast,proof.fixed[i].forecast,proof.boundary[i]];
      stages.forEach((name,j)=>$(name+i).value=fill?String(values[j]):'?');
    });
    refresh();
  }
  $('fillLinked').onclick=()=>apply(true);
  $('resetLinked').onclick=()=>apply(false);
  refresh();
}

function selectedPanel(){
  const {w,z,s,b}=state,role=s+b,from=findContract(w),to=findContract(z);
  const links=connections.filter(t=>t.w===w&&t.role===role),block=links.find(t=>t.z===z);
  const producer=transmission.types[from.out].meaning,requested=transmission.types[to.accept].meaning;
  const linkList='<label for="usable">Destinations retenues · '+links.length+'</label><select id="usable"></select>';
  const sidebar=$('selection');
  sidebar.innerHTML=linkList;
  $('usable').replaceChildren(option('',block?'Changer de destination':'Voir une paire compatible'),...links.map(t=>option(t.start,bindings[t.z].origin+' · '+t.codes.length+' paires')));
  if(block)$('usable').value=String(block.start);
  $('usable').onchange=()=>{if($('usable').value!=='')openSerial(+$('usable').value)};
  const heading='<div class="barline"><span class="eyebrow">'+sides[s]+' → '+sides[b]+'</span><span class="badge">'+(block?'Hypothèse de composition':'Raccord à établir')+'</span></div>'+
    '<h1>'+escapeHtml(origin(bindings[w]))+' → '+escapeHtml(origin(bindings[z]))+'</h1>';
  if(!block){
    $('retained').innerHTML=heading+
      '<div class="card">'+blocks([['La première fiche propose',cap(producer)+'.'],['La seconde requiert',cap(requested)+'.']])+
      '<p class="primary">'+(from.out===to.accept?'Aucune variation de cette paire dans la sélection actuelle.':'Il manque une raison de passer de la première conséquence à la condition requise par la seconde.')+'</p></div>'+
      '<h2>Autres destinataires dans ce sens</h2><div class="tools">'+links.map(t=>'<button data-serial="'+t.start+'">'+escapeHtml(bindings[t.z].origin)+' · '+t.codes.length+'</button>').join('')+'</div>';
    $('retained').querySelectorAll('[data-serial]').forEach(el=>el.onclick=()=>openSerial(+el.dataset.serial));
    return;
  }
  const serial=state.serial??block.start;
  state.serial=serial;
  const {left,right}=atBlock(block,serial);
  const receiver=receivingRule(to,right);
  const proof=proofs[[left.bits,right.bits,+from.neg,role].join('/')];
  const c1=bindings[w].c,c2=bindings[z].c,show=(p,id,kind,context)=>{
    const label=bindings[id].id+'.'+kind+'.'+p.id;
    return '<div class="card"><span class="eyebrow">'+sides[kind]+' · '+label+'</span><h2>'+escapeHtml(p.name)+'</h2><p>'+escapeHtml(cap(context.action))+'.</p><p>'+escapeHtml(kind==='M'?p.model:p.principle)+'</p>'+
      linkNote(p,context)+codeRecord(id,kind,p.axis)+
      '<div class="tools"><button data-fiche="'+label+'">Voir les quatre essais</button></div></div>';
  };
  const controls=proof.runs.map((q,j)=>[
    'E'+(1+q.input)+' · '+escapeHtml(left.a[j]),
    pill(met(q.value),q.value),
    '<b>E'+(1+q.condition+2*proof.right)+'</b> · '+escapeHtml(right.a[q.condition]),
    pill(met(q.forecast),q.forecast)]);
  sidebar.insertAdjacentHTML('beforeend','<label for="pairlist">Paire dans ce raccord</label><select id="pairlist"></select>'+
    '<div class="stepper"><button id="earlier" aria-label="Paire précédente">←</button><span>'+fmt(serial-block.start+1)+' sur '+fmt(block.codes.length)+'</span><button id="later" aria-label="Paire suivante">→</button></div>');
  $('pairlist').replaceChildren(...block.codes.map((n,j)=>{
    const {left:l,right:r}=atBlock(block,block.start+j);
    return option(block.start+j,serialName(block.start+j)+' · '+l.name+' → '+r.name);
  }));
  $('pairlist').value=String(serial);$('pairlist').onchange=()=>openSerial(+$('pairlist').value);
  $('earlier').disabled=serial===block.start;$('later').disabled=serial+1===block.start+block.codes.length;
  $('earlier').onclick=()=>openSerial(serial-1);$('later').onclick=()=>openSerial(serial+1);
  const sourceKind=s==='P'?'La première enquête doit départager les règles possibles avant de transmettre une lecture.':'La première hypothèse transmet une prévision conditionnelle.';
  const targetKind=b==='P'?'Le second raisonnement choisit l’essai accessible qui sépare quatre possibilités en deux groupes de deux.':'La seconde hypothèse prédit une conséquence différente selon la condition reçue.';
  $('retained').innerHTML=heading+
    (state.notice?'<p class="counter">'+escapeHtml(state.notice)+'</p>':'')+
    '<p class="hint">'+serialName(serial)+' sur '+fmt(selected.stats.retained)+' · Sélection '+qr(selected.selection.slice(0,12))+' · Essais construits</p>'+
    '<p class="hint">Recherche entre éditions · '+qr(pairName(serial))+'</p>'+
    studyPanel(serial)+
    '<div class="block bridge">'+show(left,w,s,c1)+show(right,z,b,c2)+'</div>'+
    '<div class="callout"><h3>Hypothèse qui relie ces deux fiches</h3><p class="primary">'+escapeHtml(cap(producer))+'. '+escapeHtml(receiver.reason)+'</p>'+
    '<p>Vérifier que « '+escapeHtml(readLabel(c1,from.neg?0:1))+' » donne bien accès à « '+escapeHtml(right.a[1])+' ». Dans l’autre cas, il faut pouvoir éprouver « '+escapeHtml(right.a[0])+' ».</p>'+
    '<p>'+escapeHtml(sourceKind)+' '+escapeHtml(targetKind)+'</p></div>'+
    instructions(from.out,proof,c1,c2,left,right)+
    '<h2>Quel changement attend-on ?</h2>'+
    '<p>Maintenir « '+escapeHtml(left.b[proof.left])+' » au départ et « '+escapeHtml(right.b[proof.right])+' » à l’arrivée. Seule la première intervention change. La lecture transmise en détermine la suite.</p>'+
    table(['Essai de départ',s==='M'?'Prévision':'Lecture à obtenir',b==='M'?'Situation en aval':'Essai à choisir','Prévision à vérifier'],controls,'mediator')+
    '<div class="card"><h3>Contre-exemple à rechercher</h3><p>'+escapeHtml(receiver.challenge)+'</p>'+
    '<p><b>Transmission figée.</b> Si les deux interventions imposent « '+escapeHtml(right.a[proof.runs[0].condition])+' », le même résultat est attendu dans les deux cas. Un écart résiduel signalerait une autre influence.</p>'+
    '<p><b>Autre contexte.</b> Avec « '+escapeHtml(right.b[1-proof.right])+' », le contraste '+(proof.conditional==='reverses'?'s’inverse':'disparaît')+'.</p></div>'+
    box('Vérifier la portée de cette hypothèse','<p>Les deux situations doivent pouvoir partager la même conséquence et offrir les deux modalités en aval. Sinon on écarte ce rapprochement. Une lecture absente ou contradictoire suspend l’enquête.</p>'+
      '<p>La condition est tenue pour disponible si « '+escapeHtml(readLabel(c1,from.neg?0:1))+' ». L’alternative est « '+escapeHtml(readLabel(c1,from.neg?1:0))+' ». Les prévisions sont calculées sur les lois proposées.</p>'+
      blocks([['À contrôler en amont',cap(c1.readout)+'.'],['À contrôler en aval',cap(c2.readout)+'.']])+
      '<p>Les origines indiquent deux expériences de référence. Une liaison testée entre leurs modèles reste à démontrer dans un même environnement. Le numéro C dépend de la sélection. Les deux codes de fiche identifient la paire sans ambiguïté.</p>')+
    '<div class="tools"><button id="priorLink">← Composition précédente</button><button id="nextLink">Composition suivante →</button></div>';
  bindStudy(serial,left,right);
  assessInputs(proof);
  $('priorLink').disabled=!serial;$('nextLink').disabled=serial+1===selected.stats.retained;
  $('priorLink').onclick=()=>openSerial(serial-1);$('nextLink').onclick=()=>openSerial(serial+1);
  $('retained').querySelectorAll('[data-fiche]').forEach(t=>t.onclick=()=>jump(t.dataset.fiche));
}
