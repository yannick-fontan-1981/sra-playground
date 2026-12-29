const priorityMap=new Map(data.priority.rows.map((r,k)=>[r.i,k]));
const priorities=data.priority.rows;
const studyGroups={frame:'Repères et séquences',access:'Accès et durée',count:'Comptage et attribution',
  conclusion:'Achèvement du plan',resources:'Ressources et conflits',memory:'Mémoire et reprise',structure:'Relations et décomposition'};
const decisions={model:'Modèle en aval',keep:'Essai suspendu',probe:'Essai déclenché',unchanged:'Même essai utile'};
const priorityFilter={role:'',decision:'',group:'',effect:'',current:priorities[0].i};
function collectionTotals(){
  const {screen:s,totals:t}=data.priority;
  return '<h2>Les '+t.selected+' compositions prioritaires</h2><section class="card" id="priorityPanel">'+
    '<div class="barline"><span class="eyebrow">'+t.ideas+' variations · '+t.axes+' questions</span><span class="badge">'+fmt(t.trials)+' essais de transmission</span></div>'+
    '<p class="primary">Sur les 50 principes en aval, '+t.decisions.probe+' engagent une expérience, '+t.decisions.keep+' y renoncent et un conserve le même choix. Les 50 autres destinataires sont des modèles.</p>'+
    '<p>Quand le contexte change, '+t.boundaries.vanishes+' effets disparaissent et '+t.boundaries.reverses+' s’inversent. '+
    'On impose le lien entre les deux fonctions. Un jeu inconnu peut faire intervenir d’autres causes.</p>'+
    experimentTotals()+'<div class="tools"><select aria-label="Famille de composition" id="selectGroup"></select><select aria-label="Sens de transmission" id="selectRole"></select>'+
    '<select aria-label="Décision en aval" id="selectDecision"></select><select aria-label="Effet concret" id="selectEffect"></select></div>'+
    '<div class="tools"><select aria-label="Composition prioritaire" id="priorityChoice" style="flex:1 1 460px"></select>'+
    '<button id="priorityOpen">Examiner les mesures →</button></div><div id="prioritySummary" aria-live="polite"></div>'+
    box('Comment les 100 ont été choisies',
      '<p>Sur '+fmt(s.considered)+' propositions, '+fmt(s.paired)+' ont les deux questions travaillées dans le code initial. '+
      fmt(s.between)+' relient des jeux différents, '+fmt(s.priorAgreement)+' concordent avec les prévisions binaires. '+
      fmt(s.readable)+' font aussi varier les deux grandeurs mesurées dans les quatre tailles de départ.</p>'+
      '<p>La présélection favorise un changement de faisabilité, un résultat qui dépend du contexte et une variation mesurable avec la taille. La revue retient 25 liens par sens, '+t.types+' types de transmission et '+t.subjects+' situations. Le rang préliminaire mesure cette priorité expérimentale. Le gain sur des jeux inconnus reste à établir.</p>')+'</section>';
}
function bindCollection(){
  const current=priorityFilter;
  const box=$('priorityChoice'),read=$('prioritySummary');
  const label=r=>r.id+' · '+atIndex(r.a).name+' → '+atIndex(r.b).name;
  const update=()=>{
    const rows=priorities.filter(r=>(!current.role||r.role===current.role)&&
      (!current.group||r.group===current.group)&&(!current.effect||subjectType(r)===current.effect)&&(!current.decision||current.decision===r.results[0].decision));
    box.replaceChildren(...rows.map(r=>option(r.i,label(r))));
    box.disabled=$('priorityOpen').disabled=!rows.length;
    if(!rows.length){read.textContent='Aucun cas de cette famille ne remplit ces conditions. Élargissez un filtre.';return}
    const selected=rows.find(r=>r.i===current.current)??rows[0];
    current.current=selected.i;box.value=String(current.current);
    read.innerHTML='<span class="counter">'+rows.length+' sur '+priorities.length+' · '+orientation(selected.role)+'</span><p>'+
      escapeHtml(selected.hypothesis)+'</p><p class="hint">'+escapeHtml(selected.challenge)+'</p>';
  };
  for(const [k,name,list]of [['group','Toutes les familles',studyGroups],['role','Tous les sens',
      Object.fromEntries(['MM','MP','PM','PP'].map(v=>[v,orientation(v)]))],['decision','Toutes les décisions',decisions],['effect','Tous les effets',responseLabels]]){
    const el=$('select'+cap(k));
    el.replaceChildren(option('',name),...Object.entries(list).map(([v,t])=>option(v,t)));
    el.value=current[k];el.onchange=()=>{current[k]=el.value;update()};
  }
  box.onchange=()=>{current.current=+box.value;update()};
  $('priorityOpen').onclick=()=>openSerial(current.current);
  update();
}
function studyPanel(serial){
  const k=priorityMap.get(serial);
  if(k==null)return '';
  const row=priorities[k],t=row.results[0];
  const options=row.results.map((r,i)=>'<option value="'+r.n+'">'+r.n+'</option>').join('');
  return experimentPanel(row)+'<section id="study" class="card"><div class="barline"><span class="eyebrow">Priorité '+(k+1)+' / '+priorities.length+
    ' · '+studyGroups[row.group]+'</span><span class="badge">'+decisions[t.decision]+'</span></div>'+
    '<p class="hint">Cette seconde fiche isole le raccord des deux fonctions. Le résultat de la situation simulée apparaît plus haut.</p>'+
    '<h3>Transmission entre les deux programmes</h3><div class="tools"><label for="studySize">Taille</label><select id="studySize">'+options+'</select>'+
    '<select aria-label="Condition de contrôle" id="studyMode"><option value="active">Mesure transmise</option><option value="fixed">Mesure figée</option>'+
    '<option value="other">Autre contexte</option><option value="hidden">Mesure absente</option></select></div>'+
    '<div id="studyReading" aria-live="polite"></div><p class="hint">Les colonnes décrivent la transmission construite au laboratoire. Elles ne démontrent pas à elles seules l’hypothèse ci-dessus dans un jeu.</p>'+
    '<div class="tools"><button id="prevStudy">← Priorité précédente</button><button id="nextStudy">Priorité suivante →</button>'+
    '<button id="allStudies">Retour aux 100</button></div>'+
    box('Lire la sélection et les contrôles','<p>Rang de présélection '+fmt(row.rank)+' sur '+fmt(data.priority.screen.readable)+' · score '+row.weight+
      '. Le numéro dans les 100 suit la famille thématique.</p><p>Formules '+row.formula.map(qr).join(' → ')+
      '. Méthodes '+row.method.map(v=>v?qr(v):'modèle').join(' → ')+'.</p>'+
      '<p>On relève une coordonnée différente dans les deux états. La convention de transmission est '+(row.invert?'inversée':'directe')+
      '. Une lecture qui contredit une seconde coordonnée interrompt l’expérience. Le changement de décision concerne le choix de sonder le contexte de la seconde variation.</p>')+'</section>';
}
function bindStudy(serial,left,right){
  const k=priorityMap.get(serial);
  if(k==null)return;
  const row=priorities[k];
  bindExperiment(row);
  function refresh(){
    const t=row.results.find(r=>r.n===+$('studySize').value),mode=$('studyMode').value;
    const from=[t.initial,t.final],to=t[mode],value=(t,i)=>i<t.length?reading(t[i]):'absent';
    const er=i=>'E'+(i+1);
    const branch=right.b[mode==='other'?1-t.right:t.right];
    const lines=from.map((s,i)=>{
      const r=to?.[i],seen=mode==='fixed'?from[0]:s;
      const next=!r?'Suspendre':r.action==='probe'?'Éprouver '+er(r.test.cell)+' · écart mesuré':r.action==='keep'?'Renoncer à la sonde':met(r.value);
      return [er(s.cell)+' · '+escapeHtml(left.a[i]),reading(s.quantity),
        r?value(seen.reading,t.witness.i):'Inconnue',r?er(r.cell)+' · '+escapeHtml(right.a[r.cell%2]):'—',
        r?reading(r.quantity):'—',next];
    });
    const note=!to?'Sans lecture fiable, aucune condition n’est attribuée au destinataire.':
      to[0].value===to[1].value?'Le critère reste identique.':to[1].value?'Le critère devient vrai.':'Le critère devient faux.';
    $('studyReading').innerHTML='<p><b>Contexte</b> · '+escapeHtml(cap(left.b[t.left]))+' → '+escapeHtml(branch)+'.</p>'+
      table(['Départ','Mesure','Signal','Arrivée','Mesure','Résultat'],lines,'trialData')+
      '<p>'+note+' '+(t.boundary==='reverses'?'Le passage à l’autre contexte inverse l’effet.':'L’autre contexte annule l’effet.')+'</p>'+
      '<p class="hint">On lit la coordonnée '+(t.witness.i+1)+' du premier modèle. '+(t.featureCount>1?'La transmission a aussi été reproduite en masquant cette seule coordonnée.':'C’est le seul signal distinctif.')+'</p>';
  }
  $('prevStudy').disabled=!k;$('nextStudy').disabled=k===priorities.length-1;
  $('prevStudy').onclick=()=>openSerial(priorities[k-1].i);
  $('nextStudy').onclick=()=>openSerial(priorities[k+1].i);
  $('allStudies').onclick=()=>{
    Object.assign(priorityFilter,{group:'',role:'',decision:'',effect:'',current:serial});
    go({view:'totals'});$('priorityPanel').scrollIntoView({block:'center'});
  };
  $('studySize').onchange=$('studyMode').onchange=refresh;
  refresh();
}
