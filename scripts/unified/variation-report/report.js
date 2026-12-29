'use strict';
const $=id=>document.getElementById(id);
const data=JSON.parse($('dataset').textContent);
const {bindings,questions,variants,structures,stats,rows,releases,nodes}=data;
const unitIndex=new Map(nodes.map((t,i)=>[t.id,i]));
const line=new Map(rows.map(t=>[t.from+t.to,t]));
const byId=new Map(bindings.map((q,i)=>[q.id,i]));
const axes=questions.map((t,i)=>variants[i].length?i:null).filter(v=>v!=null);
const fmt=n=>n.toLocaleString('fr-FR');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const option=(v,label)=>new Option(label,String(v));
const marker=(s,text)=>{s.setAttribute('aria-pressed',String(text))};
const blocks=items=>'<div class="block">'+items.map(([k,t])=>'<div><h3>'+k+'</h3><p>'+escapeHtml(t)+'</p></div>').join('')+'</div>';
const pill=(text,on)=>'<span class="'+(on?'signal':'counter')+'">'+text+'</span>';
const box=(name,text)=>'<details><summary>'+name+'</summary>'+text+'</details>';
const table=(header,lines,key='')=>'<div class="table"><table class="'+key+'"><thead><tr>'+header.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+lines.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const sides={M:'Modèle',P:'Principe'};
const ident=(w,s)=>bindings[w].id+s;
const origin=q=>q.origin.split('/').join(' · couple ');
const title=t=>t.id+' · '+t.origin.split('/')[0]+' · '+t.title;
const textOf=(t,s)=>s==='M'?t.m:t.p;
const state={view:'read',w:15,s:'M',a:8,i:0,z:72,b:'M'};
const address=()=>ident(state.w,state.s).replace(/([MP])$/,'.$1')+'.'+variants[state.a][state.i].id;
const current=()=>bindings[state.w];
const readLabel=(c,i)=>c[i?'hit':'miss'];
const predicate=v=>data.criteria[v.id];
const met=v=>v?'Critère satisfait':'Critère non satisfait';
const linkNote=(v,c)=>'<p><b>Critère de cette variation</b> · '+escapeHtml(cap(predicate(v)))+'.</p>'+
  '<p class="hint"><b>Lien à vérifier.</b> Quand ce critère est satisfait, observe-t-on aussi « '+escapeHtml(c.hit)+' » ? Quand il ne l’est pas, observe-t-on « '+escapeHtml(c.miss)+' » ? Si ces lectures divergent, la variation seule ne permet pas de conclure sur la situation.</p>';
const slot=(v,i)=>[v.a[i%2],v.b[i>>1]];
const qr=r=>'<span class="mono">'+escapeHtml(r)+'</span>';
function register(){
  const list=$('subject'),lookup=plain($('lookup').value.trim());
  const found=bindings.flatMap((q,i)=>plain([title(q),q.origin,q.m,q.p,q.c.carrier].join(' ')).includes(lookup)?[i]:[]);
  list.replaceChildren(...found.map(i=>option(i,title(bindings[i]))));
  $('found').textContent=found.length?fmt(found.length)+' situation'+(found.length>1?'s':'')+' · '+fmt(new Set(found.map(i=>bindings[i].origin.split('/')[0])).size)+' jeu'+(new Set(found.map(i=>bindings[i].origin.split('/')[0])).size>1?'x':''):'Aucune correspondance. Fiche précédente conservée.';
  list.disabled=!found.length;
  if(found.length&&!found.includes(state.w))state.w=found[0];
  list.value=String(state.w);
}
function choices(){
  const v=variants[state.a];
  const select=$('variation');select.replaceChildren();
  let g;
  v.forEach((p,i)=>{
    if(!g||g.label!==p.group){
      g=document.createElement('optgroup');g.label=p.group;select.add(g);
    }
    g.append(option(i,p.id.slice(-3)+' · '+p.name));
  });
  select.value=String(state.i);
  $('pos').textContent=fmt(state.i+1)+' sur '+fmt(v.length);
  $('next').disabled=state.i===v.length-1;$('prev').disabled=state.i===0;
}
const causes={'prévision':'Prévision contredite',cadre:'Résultat lié au cadre',lecture:'Mesure incomplète'};
function exceptionCard(v){
  const t=data.exceptions.rows[v.id];
  if(!t)return '';
  const pair=data.exceptions.cases[v.id];
  const proof=pair?.find(r=>r.size===3);
  const evidence=proof?box('Voir les deux situations au paramètre 3',
    '<p>Les deux exemples satisfont la mesure initiale. Le contrôle complémentaire les sépare. Il peut demander une seconde observation ou une modification du contexte.</p>'+
    table(['Contrôle complémentaire','Essai initial','Données du contrôle'],
      [[proof.sufficient,'Satisfait'],[proof.insufficient,'Non satisfait']].map(([r,label])=>[label,'E'+(1+r.reading.cell),qr(JSON.stringify(r.evidence))]))+
    '<p class="hint">Séparation retrouvée pour les valeurs de 2 à 8 du paramètre. Ces répétitions ne sont pas sept jeux indépendants.</p>'):'';
  return '<section id="exceptionDetail" class="card"><div class="barline"><h3>'+causes[t.category]+'</h3><span class="badge">'+
    t.changed.map(k=>'E'+(k+1)).join(' · ')+'</span></div><p>'+escapeHtml(t.reason)+'</p>'+evidence+
    '<p><b>Expérience proposée</b> · '+escapeHtml(t.proposed)+'</p>'+
    '<p class="hint">Cette interprétation concerne la variation commune. Elle ne dépend pas de la famille sélectionnée.</p></section>';
}
function exceptionSummary(){
  const {counts,missed,additional}=data.exceptions;
  return '<section class="lab-gap" id="exceptionList"><h3>Pourquoi la mesure diffère-t-elle de la prévision ?</h3>'+
    '<p>Relecture des '+fmt(Object.keys(data.exceptions.rows).length)+' variations en désaccord avec la fiche initiale. Parmi leurs quatre conditions, '+fmt(missed)+' résultats attendus manquent et '+fmt(additional)+' résultats inattendus apparaissent.</p>'+
    '<div class="tools">'+Object.entries(counts).map(([key,n])=>'<button type="button" data-cause="'+key+'">'+causes[key]+' · '+n+'</button>').join('')+'</div>'+
    '<p class="hint">Classement proposé par relecture. Les mesures incomplètes ont en plus un contrôle qui sépare deux cas initialement acceptés. Les autres expériences proposées restent à faire. Aucun score de jeu ne découle de ce classement.</p></section>';
}
function variationRecord(v){
  const trial=data.coding.rows[v.id];
  if(!trial)return '<p class="hint">Exécution indépendante de cette idée en attente.</p>';
  const readout=x=>escapeHtml(typeof x==='boolean'?(x?'oui':'non'):typeof x==='string'?x:JSON.stringify(x));
  const contrast=trial.readings.map((t,i)=>'<li><b>E'+(i+1)+' · '+escapeHtml(t.label)+'</b> · '+readout(t.actual)+' '+escapeHtml(t.relation??'=')+' '+readout(t.expected)+
    ' · '+pill(t.value?'Satisfait':'Non satisfait',t.value)+
    (t.trace!=null?'<div class="hint">Trace · '+readout(t.trace)+'</div>':'')+'</li>').join('');
  return '<section class="card run"><div class="barline"><h3>Essai calculé de la variation</h3>'+
    pill(trial.disagree?'Écart analysé':'Accord local',!trial.disagree)+'</div>'+
    '<p>'+qr(trial.method)+' · Prévision '+qr(v.bits)+' · Mesure '+qr(trial.response[0])+'</p>'+
    '<p class="hint">Les quatre chiffres suivent l’ordre E1 à E4. Un 1 indique que le critère est satisfait. Ce cas construit est commun aux fiches utilisant cette idée. Son application au jeu reste à vérifier.</p>'+
    '<details><summary>Lire les mesures et les contrôles</summary><ol>'+contrast+'</ol>'+
    '<p>Ordre des sondes choisies par GSA · '+trial.probes.map(k=>'E'+(k+1)).join(' → ')+'. Avec trois réponses, il reste deux règles possibles.</p>'+
    '<p>Recalculs par valeur du paramètre de taille · '+data.coding.sizes.map((n,k)=>n+' → '+qr(trial.response[k])).join(' · ')+'. Certaines expériences ne dépendent pas de cette taille.</p></details></section>';
}
function progress(){
  const {coded,agree,diverge,vary}=data.coding.total;
  return '<h2>Codage des variations · '+fmt(coded)+' / 1 400</h2>'+
    '<p>Chaque question compte 100 idées. Chacune est comptée une seule fois après exécution de ses quatre conditions, même si elle sert à plusieurs couples. '+fmt(agree)+' concordent avec leur prévision sur les réglages testés et '+fmt(diverge)+' présentent au moins un écart. La réponse change selon la taille dans '+fmt(vary)+' cas.</p>'+
    '<div class="meter-grid">'+questions.map(([,label],i)=>{
      const t=data.coding.totals[i];
      return '<button type="button" class="meter" data-angle="'+i+'"><span>'+label+'</span><b>'+t.coded+' %</b><progress max="100" value="'+t.coded+'"></progress><small>'+t.agree+' accord'+(t.agree>1?'s':'')+' · '+t.diverge+' écart'+(t.diverge>1?'s':'')+'</small></button>';
    }).join('')+'</div>'+exceptionSummary()+'<div class="tools"><label>Résultats<select id="resultType"><option value="all">Toutes les variations codées</option><option value="disagree">Tous les écarts</option>'+Object.entries(causes).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'<option value="changes">Sensibles à la taille</option></select></label>'+
    '<select id="resultCode" aria-label="Variation calculée"></select><button id="openResult">Lire l’essai</button></div>';
}
function bindProgress(){
  const input=$('resultType'),select=$('resultCode'),open=$('openResult');
  function choose(){
    const eligible=Object.values(variants).flat().filter(v=>{
      const record=data.coding.rows[v.id];
      return record&&(input.value==='all'||record[input.value]||data.exceptions.rows[v.id]?.category===input.value);
    });
    select.replaceChildren(...eligible.map(v=>option(v.id,v.id+' · '+v.name)));
    select.disabled=open.disabled=!eligible.length;
  }
  input.onchange=choose;
  document.querySelectorAll('[data-cause]').forEach(button=>button.onclick=()=>{
    input.value=button.dataset.cause;choose();select.focus();
  });
  open.onclick=()=>{
    const id=select.value;
    if(id)go({view:'read',a:+id.slice(1,3)-1,i:+id.slice(-3)-1});
  };
  document.querySelectorAll('[data-angle]').forEach(button=>button.onclick=()=>{
    const a=+button.dataset.angle;
    const i=variants[a].findIndex(t=>data.coding.rows[t.id]);
    go({view:'read',a,i:Math.max(0,i)});
  });
  choose();
}
function codeRecord(w,s,q){
  const record=data.review.rows[w]?.[s];
  const anchor=ident(w,s);
  if(!record)return '<p class="hint">'+anchor+' · Aucun essai distinct d’élargissement dans le registre '+data.review.tag+'.</p>';
  const named=record.questions.map(j=>questions[j][1]).join(' · ');
  const match=record.questions.includes(q);
  return '<details class="trace"><summary>'+anchor+' · '+(match?'Essai de la famille sur cette question':'Essai de la famille sur un autre angle')+'</summary>'+
    '<p><b>Question'+(record.questions.length>1?'s':'')+' étudiée'+(record.questions.length>1?'s':'')+'</b> · '+escapeHtml(named)+'</p>'+
    '<p>Fonction exercée · '+qr(record.method)+'</p>'+
    '<p>'+escapeHtml(record.test)+'</p><p>Essai · '+qr(record.file)+' · '+data.review.tag+'</p>'+
    '<p class="hint">Le test porte sur une extension du couple. Il ne valide aucune des 100 variantes de cette question à lui seul.</p></details>';
}
function codePanel(){
  const {tag,both,initial}=data.review,{counts}=data.anchors;
  const options=questions.map((t,i)=>'<option value="'+i+'">'+escapeHtml(t[1])+'</option>').join('');
  return '<h2>Du code à la composition</h2>'+
    '<p>Le registre '+tag+' relie chaque essai de code à une fonction exécutée. '+initial+' couples historiques sur 207 et '+(both-initial)+' ajouts sur 7 ont les deux essais, modèle et principe. Dans le tableau, un essai peut mobiliser deux questions.</p>'+
    '<div class="metric">'+[...counts,data.anchors.both.length].map((v,i)=>'<div><span>'+fmt(v)+'</span>'+['paires sans côté testé','paires avec un seul côté testé','paires avec les deux côtés testés','dont les deux questions concordent'][i]+'</div>').join('')+'</div>'+
    '<p>Ce filtre propose les paires dont chaque côté possède un essai sur la question visée. Les paires restent à mettre en situation ensemble. Aucun gain de jeu n’est attribué à ce rapprochement.</p>'+
    '<div class="tools" id="traceFilters"><label>Sens<select id="traceRole"><option value="">Tous</option>'+
      ['MM','MP','PM','PP'].map(r=>'<option value="'+r+'">'+sides[r[0]]+' → '+sides[r[1]]+'</option>').join('')+
    '</select></label><label>Question au départ<select id="traceFirst"><option value="">Toutes</option>'+options+'</select></label>'+
    '<label>Question à l’arrivée<select id="traceSecond"><option value="">Toutes</option>'+options+'</select></label></div>'+
    '<p class="hint" id="traceLabel" aria-live="polite"></p>'+
    '<div class="tools"><select id="traceChoice" aria-label="Rapprochement avec deux essais de code"></select>'+
    '<button id="traceOpen">Ouvrir cette paire</button></div>'+
    '<div class="tools" id="tracePages"><button id="traceBack" aria-label="Série précédente">←</button><span id="tracePage"></span><button id="traceNext" aria-label="Série suivante">→</button></div>';
}
const traceFilter={traceRole:'',traceFirst:'',traceSecond:'',serial:undefined};
function bindTraces(){
  const select=$('traceChoice'),button=$('traceOpen');
  const fields=['traceRole','traceFirst','traceSecond'];
  function update(){
    const {traceRole,traceFirst,traceSecond}=traceFilter;
    const serials=[];
    let k=0;
    for(const serial of data.anchors.both){
      while(serial>=connections[k].start+connections[k].codes.length)k++;
      const block=connections[k];
      if(traceRole&&traceRole!==block.role)continue;
      const {left,right}=atBlock(block,serial);
      if(traceFirst!==''&&left.axis!==+traceFirst||traceSecond!==''&&right.axis!==+traceSecond)continue;
      serials.push(serial);
    }
    const length=serials.length;
    $('traceLabel').textContent=length?fmt(length)+' rapprochement'+(length===1?'':'s')+' à éprouver.':'Aucune paire avec les deux essais de code pour ce filtre.';
    button.disabled=select.disabled=!length;
    $('tracePages').hidden=length<=100;
    const previous=serials.indexOf(traceFilter.serial);
    let index=Math.max(0,Math.floor(previous/100));
    const render=()=>{
      const start=index*100,end=Math.min(length,start+100);
      select.replaceChildren(...serials.slice(start,end).map(serial=>{
        const block=atSerial(serial),{left,right}=atBlock(block,serial);
        return option(serial,serialName(serial)+' · '+ident(block.w,block.role[0])+' '+left.name+' → '+ident(block.z,block.role[1])+' '+right.name);
      }));
      if(previous>=start&&previous<end)select.selectedIndex=previous-start;
      $('tracePage').textContent=fmt(start+1)+' à '+fmt(end)+' sur '+fmt(length);
      $('traceBack').disabled=start===0;
      $('traceNext').disabled=end===length;
    };
    $('traceBack').onclick=()=>{index--;render()};
    $('traceNext').onclick=()=>{index++;render()};
    render();
  }
  for(const key of fields){
    $(key).value=traceFilter[key];
    $(key).onchange=()=>{traceFilter[key]=$(key).value;update()};
  }
  select.onchange=()=>{traceFilter.serial=+select.value};
  button.onclick=()=>{if(select.value!==''){traceFilter.serial=+select.value;openSerial(traceFilter.serial)}};
  update();
}
/*couplings*/
function renderCard(){
  const {w,s,a,i}=state,row=current(),v=variants[a][i],c=row.c;
  const spec=structures[v.bits],other=s==='M'?'P':'M';
  const model=s==='M',consequence=output=>pill(met(output),output);
  const first=spec.effects[0][0],second=spec.effects[1][0];
  const text='<div class="barline"><span class="eyebrow">'+escapeHtml(origin(row))+' · '+sides[s]+' · '+questions[a][1]+'</span><span class="badge">'+address()+'</span></div>'+
    '<h1>'+escapeHtml(v.name)+'</h1><p class="hint">'+escapeHtml(questions[a][2])+'</p>'+
    '<section class="card"><div class="eyebrow">Point de départ · '+escapeHtml(row.title)+'</div><p>'+escapeHtml(textOf(row,s))+'</p>'+
    '<div class="callout"><h3>'+(model?'Hypothèse à éprouver':'Expérience proposée')+'</h3><p class="primary">'+escapeHtml(model?v.model:v.principle)+'</p></div>'+
    blocks([['Intervention',cap(c.action)+'.'],['Lecture dans la situation',cap(c.readout)+'.']])+
    linkNote(v,c)+
    '<p class="hint">Témoin de référence · '+escapeHtml(c.constant)+'. Si un facteur modifie le témoin, il faut un autre contrôle.</p></section>'+
    '<div class="barline"><h2>Quatre essais de la même idée</h2><span class="badge">Prévisions à tester</span></div>'+
    table(['Essai','A · '+escapeHtml(v.group),'B · Condition associée','Ce que la règle prévoit'],[0,1,2,3].map(k=>['E'+(k+1),...slot(v,k).map(escapeHtml),consequence(spec.values[k])]),'trials')+
    '<p style="margin-block:13px"><b>Ce qui départage les hypothèses.</b> Comparer E'+(first[0]+1)+' et E'+(first[1]+1)+' en ne changeant que A, puis E'+(second[0]+1)+' et E'+(second[1]+1)+' en ne changeant que B. Une observation contraire réfute la prévision. Une lecture manquante laisse le verdict ouvert.</p>'+
    box(sides[other]+' associé à cette variation','<p>'+escapeHtml(textOf(row,other))+'</p><p>'+escapeHtml(model?v.principle:v.model)+'</p><div class="tools"><button id="alternate">Lire la fiche '+sides[other].toLowerCase()+'</button></div>')+
    box('Essayer des réponses et examiner les hypothèses restantes',
      '<p>Simulations locales, sans modifier le moteur. Le raisonnement part des 16 règles binaires possibles avant de lire les essais.</p>'+
      '<div class="tools">'+[0,1,2,3].map(k=>'<label>E'+(k+1)+' <select id="measure'+k+'"><option value="?">Inconnu</option><option value="1">Critère satisfait</option><option value="0">Critère non satisfait</option></select></label>').join('')+'</div>'+
      '<div class="tools"><button id="fill">Reprendre les prévisions</button><button id="reset">Effacer les essais</button></div><p id="verdict" aria-live="polite"></p>'+
      '<h3 class="subhead">Lecture indépendante dans la situation</h3><p>1 · '+escapeHtml(cap(c.hit))+'.<br>2 · '+escapeHtml(cap(c.miss))+'.</p>'+
      '<div class="tools">'+[0,1,2,3].map(k=>'<label>E'+(k+1)+' <select id="world'+k+'"><option value="?">Non lu</option><option value="1">Issue 1</option><option value="0">Issue 2</option></select></label>').join('')+'</div>'+
      '<p id="mapped" aria-live="polite"></p>')+
    variationRecord(v)+exceptionCard(v)+bindingPanel(row,v)+codeRecord(w,s,a)+
    box('Origine et portée du contrôle','<p>Cette fiche applique une idée commune à '+escapeHtml(c.carrier)+'. Sa faisabilité dans cet univers reste à établir. Les programmes symboliques contrôlent séparément la distinction des réponses et le choix entre deux exemples historiques. Ils ne vérifient aucune partie de jeu pour cette variation.</p>'+
      '<p>Méthode du couple · '+qr(row.contract.method)+' · Relation · '+qr(row.contract.formula)+'.</p>'+
      '<p>Pour chaque essai omis à tour de rôle, deux règles restent compatibles. Une réponse contradictoire au même essai invalide l’hypothèse d’un résultat déterministe pour ce contexte.</p>'+
      '<p>Fichiers de la filiation · '+[...new Set(row.source.flat())].map(k=>qr(k+'.mjs')).join(', ')+'</p>')+
    '<div class="tools"><button id="viewLinks">Examiner les compositions de cette fiche →</button></div>';
  $('content').innerHTML=text;
  bindResults(row,v);
  $('alternate').onclick=()=>go({s:other});
  $('viewLinks').onclick=()=>openMatching();
  const fields=[0,1,2,3].map(k=>$('measure'+k)),actual=[0,1,2,3].map(k=>$('world'+k));
  function verdict(){
    const values=fields.map(t=>t.value);
    const conflict=values.flatMap((value,i)=>value!=='?'&&value!==v.bits[i]?['E'+(i+1)]:[]);
    const possible=Array.from({length:16},(_,n)=>n.toString(2).padStart(4,'0')).filter(code=>values.every((x,j)=>x==='?'||x===code[j]));
    $('verdict').textContent=(conflict.length?'Prévision contredite sur '+conflict.join(', ')+'. ':'Aucune contradiction enregistrée. ')+
      possible.length+(possible.length>1?' règles possibles.':' règle possible pour ces quatre essais.');
    const toNumber=t=>t.value==='?'?null:+t.value;
    const result=measureCorrespondence(fields.map((f,i)=>({local:toNumber(f),world:toNumber(actual[i])})));
    const notes={
      open:'Le lien reste ouvert. Il faut une lecture indépendante pour chaque valeur du critère.',
      aligned:'Le lien direct est compatible avec ces lectures. Vérifier sur un nouvel essai qui n’a pas servi à la proposition.',
      opposite:'Les lectures vont dans le sens inverse du lien proposé. Tester une relation inversée avant de la retenir.',
      constant:'Les deux valeurs du critère donnent la même issue. Le critère ne distingue rien ici.',
      ambiguous:'La même valeur du critère donne deux issues différentes. Chercher une condition manquante.'
    };
    $('mapped').textContent=result.paired+' / 4 lectures associées. '+notes[result.status];
  }
  [...fields,...actual].forEach(t=>t.onchange=verdict);
  $('fill').onclick=()=>{fields.forEach((t,k)=>t.value=v.bits[k]);verdict()};
  $('reset').onclick=()=>{[...fields,...actual].forEach(t=>t.value='?');verdict()};
  verdict();
}
function pathBetween(from,to){
  const queue=[[from,0,[]],[from,1,[]]],seen=new Set([from+0,from+1]);
  for(const [node,slot,path] of queue)for(const r of rows)if(r.from===node){
    for(const j of [0,1])if(r.mask&(1<<(2*slot+j))){
      const route=path.concat({name:r.to,slot:j,at:slot});
      if(r.to===to)return route;
      if(!seen.has(r.to+j)){queue.push([r.to,j,route]);seen.add(r.to+j)}
    }
  }
}
function jumpTo(to){
  const n=unitIndex.get(to);
  go({z:n>>1,b:n%2?'P':'M'});
}
/*selected*/
function renderJoin(){
  const {w,s,z,b}=state,from=ident(w,s),to=ident(z,b),u=current(),v=bindings[z];
  const x=nodes[unitIndex.get(from)],y=nodes[unitIndex.get(to)],item=line.get(from+to);
  const matches=rows.filter(t=>t.from===from);
  const route=item?null:pathBetween(from,to);
  const reason=item?item.trials.some(t=>t.changed)?'La deuxième réponse change lors du contrôle symbolique.':'Le raccord est possible, mais aucun changement de la réponse suivante n’est démontré.':
    x.to!==y.from?'Les rôles diffèrent. Il faut établir ce que la première sortie permet réellement de faire dans la seconde situation.':
    x.output!==y.input?'Le rôle est commun mais les deux représentations diffèrent. Une conversion vérifiable manque.':
      'Les valeurs proposées ne reproduisent aucune entrée non vide du destinataire.';
  const show=(q,k)=>'<p><b>'+escapeHtml(origin(q))+' · '+sides[k]+'</b></p><p>'+escapeHtml(textOf(q,k))+'</p>';
  $('content').innerHTML='<section id="retained"></section><details><summary>Raccord numérique sur les exemples de départ</summary><div class="barline"><span class="eyebrow">Composition orientée · '+s+' → '+b+'</span><span class="badge">'+(item?'Directe':route?'Avec intermédiaire':'Sans témoin')+'</span></div>'+
    '<h2>'+escapeHtml(origin(u))+' → '+escapeHtml(origin(v))+'</h2>'+
    '<section class="card">'+show(u,s)+'<div class="callout">Sortie · '+qr(x.to+' / '+x.output)+' → Entrée · '+qr(y.from+' / '+y.input)+'</div>'+show(v,b)+'</section>'+
    '<p class="primary">'+reason+'</p>'+
    (item?table(['Sortie fournie','Réponse suivante','Avec l’autre sortie','Bilan'],item.trials.map(q=>[qr(JSON.stringify(x.steps[q.i].write)),qr(JSON.stringify(q.original)),q.known?qr(JSON.stringify(q.alternative)):'Inconnue',q.changed===null?'Ouvert':q.changed?q.witnessed?'Deux valeurs connues':'Autre valeur hypothétique':'Identique'])):'')+
    (route?'<p>Chaîne de valeurs possible par '+route.map(t=>qr(t.name)).join(' → ')+'.</p>':'')+
    '<p class="hint">Le modèle projette une prémisse vers son effet. Dans ce contrôle, le principe retrouve une prémisse compatible avec un effet demandé. Un accord de valeurs ne suffit pas à prouver une relation de sens.</p>'+
    '<h2>Raccords directs depuis '+from+'</h2>'+
    (matches.length?'<div class="links">'+matches.map(t=>'<button data-target="'+t.to+'">'+escapeHtml(bindings[unitIndex.get(t.to)>>1].origin)+' · '+t.to+(t.trials.some(r=>r.changed)?' · écart':'')+'</button>').join('')+'</div>':'<p>Aucune entrée compatible dans les deux exemples actuels.</p>')+
    '<div class="tools"><button id="first">Lire la première fiche</button><button id="second">Lire la seconde</button></div></details>';
  selectedPanel();
  $('content').querySelectorAll('[data-target]').forEach(el=>el.onclick=()=>jumpTo(el.dataset.target));
  $('first').onclick=()=>go({view:'read'});
  $('second').onclick=()=>go({view:'read',w:z,s:b});
}
function headlinePanel(){
  const u=joined.headline;
  const run=joined.native.find(r=>r.tag===u.tag),reference=joined.native.find(r=>r.tag===u.base);
  const metrics=[['modèles codés et testés',u.models,u.n],['principes codés et testés',u.principles,u.n]];
  let note='<p>Le résultat de la version complète reste à mesurer.</p>';
  if(run&&reference){
    metrics.push(['jeux terminés',run.totals.finished,run.totals.games],['niveaux franchis',run.totals.won,run.totals.levels]);
    const delta=run.lostGames||run.lostLevels?losses(run):'aucune perte détectée';
    note='<p><strong>'+qr(run.tag)+' · Dernier candidat complet testé</strong> · '+fmt(run.totals.gestures)+' gestes. '+
      'Référence '+qr(reference.tag)+' avec '+fmt(reference.totals.finished)+' jeux et '+fmt(reference.totals.won)+' niveaux. '+
      cap(delta)+'. '+(run.additions?fmt(run.additions)+' nouvelle(s) admission(s).':'Aucune nouvelle admission.')+'</p>'+
      '<p class="hint">'+(u.meter?'Les mesures d’activité de '+qr(u.meter)+' ont les mêmes empreintes de scores et de gestes que ce candidat.':
      'Les mesures d’activité ci-dessous proviennent d’un autre passage. Leur équivalence avec ce candidat reste à vérifier.')+'</p>';
  }
  return '<section id="familyHeadline"><div class="metric">'+metrics.map(([label,a,b])=>
    '<div><span>'+fmt(a)+' / '+fmt(b)+'</span>'+label+'</div>').join('')+'</div>'+note+
    '<div class="tools">'+[['familles','Parcourir les familles'],['panel','Comparer les essais'],['ecarts','Examiner les écarts'],['diagnostic','Où se perd l’effet ?']].map(([to,label])=>
      '<button data-section="'+to+'">'+label+'</button>').join('')+'</div></section>';
}
function renderTotals(){
  const n=bindings.length,q=data.fields.length,m=Object.values(variants).flat().length;
  const summary=stats.all;
  $('content').innerHTML='<span class="eyebrow">État du travail · '+q+' questions sur '+questions.length+' dans ce relevé</span>'+
    '<h1>Élargissement des familles HID</h1>'+
    '<p>Les '+fmt(data.review.groups.initial.size)+' familles historiques ont chacune un modèle et un principe. Les sept compléments issus de M0R0 sont suivis séparément. Le test de chaque côté vérifie un appel dans le code. Le score vient du pilote autonome.</p>'+
    headlinePanel()+
    activityPanel(joined.native)+fieldSummary()+collectionTotals()+
    '<h2>Volume du laboratoire</h2><p>Les '+fmt(m)+' variations communes combinées aux '+fmt(data.review.groups.initial.size)+' familles donnent '+fmt(m*data.review.groups.initial.size)+' associations côté modèle et autant côté principe. Avec les sept compléments, le total des deux côtés atteint '+fmt(2*n*m)+'. Le même programme peut servir dans de nombreuses associations. Une association ne garantit aucune action du pilote.</p>'+progress()+'<h2>Élargissement par question</h2><p>Les '+fmt(m)+' critères locaux définissent chacun une observation propre à une variation. Le lien avec un effet dans la situation se vérifie séparément. Les quatre essais font varier deux facteurs. Leurs réponses sont prévues et leur cohérence symbolique est contrôlée. Elles restent à éprouver sur des observations indépendantes.</p>'+
    table(['Question','Idées de modèle','Protocoles','Applications','Essais prévus','Modèles sur '+n,'Principes sur '+n],questions.map((t,i)=>{
      const count=variants[i].length;
      return [count?'<button data-q="'+i+'">'+t[1]+'</button>':t[1],count||'En attente',count||'En attente',fmt(2*n*count),fmt(8*n*count),...data.anchors.totals[i].map(fmt)];
    }))+
    codePanel()+selectionTotals()+'<h2>Compositions de base</h2><p>'+fmt(summary.pairings)+' paires orientées, dont '+fmt(summary.direct)+' directes, '+fmt(summary.indirect)+' avec intermédiaires et '+fmt(summary.unlinked)+' sans raccord numérique démontré. Les essais des variantes restent comptés séparément.</p>'+
    table(['Sens','Examinées','Directes','Écart de réponse','Entre couples distincts'],Object.entries(summary.oriented).map(([k,t])=>[k.split('').join(' → '),fmt(t.tested),fmt(t.direct),fmt(t.materialChange),fmt(t.changeAcrossCards)]))+
    '<h2>Panel masqué · 138 jeux et 931 niveaux</h2>'+
    '<p>Résultats indépendants du générateur de propositions. Les pertes sont mesurées face à la référence historique de l’examinateur.</p>'+
    table(['Vague','Jeux','Niveaux','Gestes','Pertes de niveaux','Admissions'],releases.map(t=>[qr(t.tag),t.finished,t.won,fmt(t.gestures),t.lostLevels,t.new]))+
    '<p class="hint">M0R0 a été étudié ouvertement. Ces vagues ne donnent aucune nouvelle preuve de transfert à un jeu inconnu.</p>';
  prepareControl();
  bindRoutes();
  bindOrder();
  bindMatrix();
  bindCollection();
  bindProgress();
  document.querySelectorAll('[data-section]').forEach(el=>el.onclick=()=>jump(el.dataset.section));
  bindTraces();
  $('exampleSelection').onclick=()=>openSerial(0);
  document.querySelectorAll('[data-q]').forEach(btn=>btn.onclick=()=>go({view:'read',a:+btn.dataset.q,i:0}));
}
function go(props={}){
  if(!('serial' in props))delete state.serial;
  state.notice=props.notice??'';
  Object.assign(state,props);
  if('w' in props){$('lookup').value='';register()}
  $('problem').textContent='';
  for(const v of ['read','join','totals'])marker($(v),v===state.view);
  marker($('model'),state.s==='M');marker($('principle'),state.s==='P');
  marker($('toM'),state.b==='M');marker($('toP'),state.b==='P');
  $('filters').hidden=state.view==='totals';
  $('filters').parentElement.classList.toggle('wide',state.view==='totals');
  $('ideafilters').hidden=state.view!=='read';$('edgefilters').hidden=state.view!=='join';
  $('subject').value=String(state.w);$('destination').value=String(state.z);
  $('axis').value=String(state.a);$('address').value=address();
  $('address').placeholder=state.view==='join'?'C000001 ou W016M-W073P':'W016.M.Q09.001';
  if(state.view==='read'){choices();renderCard()}
  else if(state.view==='join')renderJoin();
  else renderTotals();
  const link=state.view==='join'?(state.serial!=null?serialName(state.serial):ident(state.w,state.s)+'-'+ident(state.z,state.b)):state.view==='totals'?'bilan':address();
  if(state.view==='join')$('address').value=link;
  const anchor=state.view==='join'&&state.serial!=null?pairName(state.serial):link;
  try{history.replaceState(null,'','#'+anchor)}catch{}
  if('view' in props)window.scrollTo(0,0);
}
function jump(entry){
  const id=entry.trim().toUpperCase();
  if(id.includes('~')){jumpPair(id);return}
  if(/^C\d{1,6}$/.test(id)&&+id.slice(1)>0&&+id.slice(1)<=selected.stats.retained){openSerial(+id.slice(1)-1);return}
  if(id==='BILAN'){go({view:'totals'});return}
  if(id==='ECARTS'||id==='PANEL'||id==='FAMILLES'||id==='ACTIVITE'||id==='DIAGNOSTIC'||id==='TEMOINS'||id==='TRAJET'||id==='REPERES'||id==='CLASSEMENT'){
    go({view:'totals'});const block=id==='ECARTS'?'exceptionList':id==='PANEL'?'panelHistory':id==='FAMILLES'?'familyRoutes':id==='ACTIVITE'?'activityPanel':id==='CLASSEMENT'?'orderProof':id==='REPERES'?'frameProof':id==='DIAGNOSTIC'?'gapPanel':id==='TRAJET'?'operatorProof':'roleProof';
    if(id==='REPERES'||id==='CLASSEMENT'||id==='FAMILLES')$(block).open=true;
    try{history.replaceState(null,'','#'+id.toLowerCase())}catch{}
    requestAnimationFrame(()=>$('content').querySelector('#'+block)?.scrollIntoView({block:'start'}));return;
  }
  const pair=id.split('-');
  if(pair.length===2&&pair.every(part=>unitIndex.has(part))){
    const [a,b]=pair.map(id=>unitIndex.get(id));go({w:a>>1,s:nodes[a].kind,z:b>>1,b:nodes[b].kind,view:'join'});return;
  }
  const m=/^(W\d{3})\.?([MP])(?:\.(Q\d{2}\.\d{3})(?:\.E[1-4])?)?$/.exec(id);
  if(m&&byId.has(m[1])){
    const a=m[3]?+m[3].slice(1,3)-1:state.a,i=m[3]?+m[3].slice(-3)-1:state.i;
    if(variants[a]?.[i]){go({view:'read',a,i,w:byId.get(m[1]),s:m[2]});return}
  }
  $('problem').textContent='Fiche indisponible dans ce relevé.';
}
$('footer').textContent='HID × GSA · '+data.fields.length+' / '+questions.length+' questions rédigées · Révision du rapport '+data.version;
$('axis').replaceChildren(...questions.map((t,i)=>{
  const entry=option(i,(i+1)+' · '+t[1]+(variants[i].length?'':' · à rédiger'));
  entry.disabled=!variants[i].length;return entry;
}));
$('destination').replaceChildren(...bindings.map((q,i)=>option(i,title(q))));
$('lookup').oninput=()=>{register();go()};
$('subject').onchange=()=>{state.w=+$('subject').value;go()};
$('axis').onchange=()=>go({a:+$('axis').value,i:0});
$('variation').onchange=()=>go({i:+$('variation').value});
$('model').onclick=()=>go({s:'M'});$('principle').onclick=()=>go({s:'P'});
$('toM').onclick=()=>go({b:'M'});$('toP').onclick=()=>go({b:'P'});
$('next').onclick=()=>go({i:state.i+1});$('prev').onclick=()=>go({i:state.i-1});
$('swap').onclick=()=>go({w:state.z,z:state.w,s:state.b,b:state.s});
$('destination').onchange=()=>go({z:+$('destination').value});
for(const view of ['read','join','totals'])$(view).onclick=()=>go({view});
$('jump').onsubmit=e=>{e.preventDefault();jump($('address').value)};
$('print').onclick=()=>window.print();
register();
const initialHash=location.hash.slice(1);go();if(initialHash){jump(initialHash);if($('problem').textContent)$('address').value=initialHash}
