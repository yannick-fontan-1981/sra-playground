const joined=data.joined;
const reading=x=>qr(JSON.stringify(x));
const percent=(n,b)=>b?(n*100/b).toLocaleString('fr-FR',{maximumFractionDigits:1})+' %':'—';
function bindingPanel(row,v){
  const r=joined.links[row.id],order=joined.order.rows[v.id];
  const when=r.variable==='law'?'la loi, à état de départ identique':'l’état de départ, à loi identique';
  return '<section class="card pairing" id="binding"><div class="barline"><h3>Essai du couple '+row.id+' avec '+v.id+'</h3>'+
    '<span class="badge">Lien imposé en laboratoire</span></div>'+
    '<p>Le critère de la variation commande un seul changement dans le modèle. Ici il modifie '+when+
    '. La méthode choisit deux essais où un seul facteur varie puis contrôle la réponse.</p>'+
    '<div class="tools"><label>Taille du montage<select id="bindingSize">'+joined.scales.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+
    '</select></label><label>Sens du lien<select id="bindingSign"><option value="0">Direct</option><option value="1">Inversé</option></select></label></div>'+
    '<div id="bindingResult" aria-live="polite"></div>'+
    '<p class="hint">Ce lien a été construit pour isoler une dépendance. Il demande une observation indépendante avant de pouvoir être admis dans un univers.</p>'+
    profileBox(v)+box('Prédire une quatrième mesure sans les variantes de cette question',
      '<p>Sur les tailles et les mesures quantitatives comparables, le classement a retenu le bon résultat '+fmt(order.ranked)+' fois sur '+fmt(order.asked)+
      ' contre '+fmt(order.simple)+' pour la règle simple. Les lectures des deux méthodes peuvent concerner une même situation.</p>'+
      '<p>Lorsqu’aucune des trois valeurs connues ne donnait la réponse, le classement a anticipé '+fmt(order.novelRanked)+' des '+fmt(order.novel)+' valeurs nouvelles. Une absence d’essai ne constitue pas un échec.</p>')+
    '</section>';
}
function bindResults(row,v){
  const render=()=>{
    const r=joined.links[row.id],level=+$('bindingSize').value,neg=+$('bindingSign').value;
    const b=r.evidence[level],readings=joined.interventions[v.id][level];
    const index=v.axis*100+Number(v.id.slice(-3))-1;
    const key=(neg?b.off:b.on).charCodeAt(index)-65;
    const first=Math.floor(key/3),back=key%3;
    const pairs=[[0,1],[2,3],[0,2],[1,3]];
    const outcome=k=>b.outputs[readings[k][0]^neg];
    let text=table(['Essai','Lecture locale','Réponse du modèle'],readings.map(([,actual],k)=>
      ['E'+(k+1),reading(actual),reading(outcome(k))]));
    text+='<p><b>Modèle · '+qr(row.contract.formula)+'</b></p>';
    if(first){
      const [i,j]=pairs[first-1];
      text+='<p>Le principe '+qr(row.contract.method)+' retient E'+(i+1)+' et E'+(j+1)+'. En changeant seulement '+
        (first>2?'B':'A')+', la réponse passe de '+reading(outcome(i))+' à '+reading(outcome(j))+
        '. En figeant la transmission, elle reste à '+reading(outcome(i))+'.</p>';
    }else text+='<p>Aucun contraste sur le critère. Le principe s’abstient.</p>';
    text+='<p><b>Principe · sonde inverse</b></p>';
    if(back){
      const k=2*(back-1)+neg,j=2*(back-1)+1-neg;
      text+='<p>Cette fois, le modèle commande A. Avec B réglé sur « '+escapeHtml(v.b[back-1])+' », la mesure passe de '+
        reading(readings[k][1])+' à '+reading(readings[j][1])+'. Le changement peut être détecté.</p>';
    }else text+='<p>Aucun réglage de B ne donne deux mesures distinctes et lisibles lorsque le modèle commande A.</p>';
    if(joined.adversarial.includes(v.id)){
      const code=(neg?b.guards.off:b.guards.on).charCodeAt(joined.adversarial.indexOf(v.id))-65;
      const protection={'Q14.053':'alignement du souvenir','Q14.059':'réemploi de la borne seule','Q14.065':'comparaison des deux prévisions'}[v.id];
      text+='<p>Protection testée · '+protection+'. En la retirant, '+(code>=3?'un contraste apparaît.':'le doute subsiste.')+'</p>';
    }
    $('bindingResult').innerHTML=text;
  };
  $('bindingSize').onchange=render;
  $('bindingSign').onchange=render;
  render();
}
function routeExplorer(){
  return '<details id="familyRoutes"><summary>Vérifier les deux essais d’une famille et leur lien avec le pilote</summary>'+
    '<p>Le chemin suit les références du code depuis le pilote, y compris les méthodes conditionnelles des classes. L’appel pendant l’essai est vérifié séparément. Les appels pendant les parties restent agrégés pour préserver le test masqué.</p>'+
    '<div class="tools"><label>Groupe<select id="routeGroup">'+
      '<option value="initial">207 familles historiques</option><option value="same">Une fonction commune</option>'+
      '<option value="distinct">Deux fonctions distinctes</option><option value="own">Deux fonctions exclusives</option>'+
      '<option value="separate">Sans question commune aux deux essais</option><option value="extra">Sept extensions</option></select></label>'+
      '<label>Question<select id="routeQuestion"><option value="">Toutes</option>'+
      questions.map((t,i)=>'<option value="'+i+'">'+escapeHtml(t[1])+'</option>').join('')+
      '</select></label><label>Liens pour cette question<select id="routeSide" disabled>'+
        '<option value="any">Au moins un côté</option><option value="both">Les deux côtés</option>'+
        '<option value="M">Modèle seul</option><option value="P">Principe seul</option>'+
        '<option value="none">Aucun côté</option></select></label>'+
      '<label>Famille<select id="routeFamily"></select></label></div>'+
    '<div id="routeDetail" aria-live="polite"></div></details>';
}
function bindRoutes(){
  const field=$('routeFamily'),group=$('routeGroup'),axis=$('routeQuestion'),detail=$('routeDetail');
  const sideFilter=$('routeSide'),entries=data.references.entries;
  const idOf=t=>t.method.split('@')[0];
  const functions=new Map(entries.map(t=>[t.fn,t]));
  const use=new Map();
  for(const r of data.review.rows)if(r)for(const t of [r.M,r.P])use.set(idOf(t),(use.get(idOf(t))??0)+1);
  const same=r=>idOf(r.M)===idOf(r.P);
  const own=r=>use.get(idOf(r.M))===1&&use.get(idOf(r.P))===1;
  function draw(){
    if(field.value===''){detail.innerHTML='<p>Aucune famille pour cette sélection.</p>';return}
    const i=+field.value,item=bindings[i],r=data.review.rows[i];
    function column(side){
      const t=r[side],leaf=functions.get(idOf(t)),n=use.get(leaf.fn);
      const chain=leaf.path.map(k=>'<li>'+qr(k.replace(/^factors\//,''))+'</li>').join('');
      return '<article><h4>'+sides[side]+'</h4><p>'+escapeHtml(textOf(item,side))+'</p>'+
        '<p class="hint">'+t.questions.map(q=>escapeHtml(questions[q][1])).join(' · ')+'</p>'+
        '<p><b>Essai vérifié</b><br>'+escapeHtml(t.test)+'</p><p>'+qr(t.file)+'</p>'+
        '<p><b>Fonction appelée</b><br>'+qr(t.method)+' · '+n+' attribution'+(n===1?'':'s')+'</p>'+
        '<ol>'+chain+'</ol>'+(leaf.container?'<p class="hint">Le chemin statique aboutit à la déclaration englobante.</p>':'')+
        '<button type="button" data-route="'+side+'">Lire la fiche '+ident(i,side)+'</button></article>';
    }
    detail.innerHTML='<div class="barline"><h3>'+escapeHtml(item.id+' · '+item.title)+'</h3>'+
      '<span class="badge">'+field.options.length+' famille'+(field.options.length===1?'':'s')+' dans la sélection</span></div>'+
      '<p>'+escapeHtml(origin(item))+' · '+(same(r)?'Une fonction pour les deux rôles':own(r)?'Deux fonctions propres à cette famille':'Deux fonctions distinctes avec réutilisation')+'</p>'+
      '<div class="gap-grid">'+column('M')+column('P')+'</div>';
    for(const el of detail.querySelectorAll('[data-route]'))el.onclick=()=>{
      const side=el.dataset.route,q=r[side].questions;
      go({view:'read',w:i,s:side,a:axis.value!==''&&q.includes(+axis.value)?+axis.value:q[0],i:0});
    };
  }
  function apply(wanted=field.value){
    sideFilter.disabled=axis.value==='';
    if(sideFilter.disabled)sideFilter.value='any';
    const items=bindings.flatMap((b,i)=>{
      const r=data.review.rows[i];
      if(!r||Boolean(b.initial)===(group.value==='extra'))return [];
      if(group.value==='same'&&!same(r)||group.value==='distinct'&&same(r)||group.value==='own'&&!own(r))return [];
      if(group.value==='separate'&&r.M.questions.some(q=>r.P.questions.includes(q)))return [];
      if(axis.value!==''){
        const m=r.M.questions.includes(+axis.value),p=r.P.questions.includes(+axis.value);
        const mode=m?(p?'both':'M'):(p?'P':'none');
        if(sideFilter.value==='any'?mode==='none':mode!==sideFilter.value)return [];
      }
      return [option(i,b.id+' · '+b.title)];
    });
    field.replaceChildren(...items);
    if(items.some(t=>t.value===String(wanted)))field.value=wanted;
    field.disabled=!items.length;draw();
  }
  field.onchange=draw;sideFilter.onchange=axis.onchange=group.onchange=()=>apply();
  apply(byId.get('W014'));
}

const losses=r=>fmt(r.lostGames)+' jeu'+(r.lostGames>1?'x':'')+' et '+fmt(r.lostLevels)+' niveau'+(r.lostLevels>1?'x':'')+' perdus';
function factorialPanel(){
  if(!joined.interactions?.length)return '';
  const sign=n=>(n>0?'+':'')+fmt(n);
  return joined.interactions.map(x=>{
    const lines=[['Jeux',x.games],['Niveaux',x.levels],['Gestes',x.gestures],['Annulations',x.undo],['Reprises',x.reset]];
    return '<h4>Les registres et les réécritures interagissent-ils ?</h4>'+
      '<p>A représente la lecture des registres, B les réécritures typées. Toutes les autres options sont conservées. L’interaction soustrait les deux effets séparés à l’effet combiné.</p>'+
      table(['Mesure',...['Socle','A seul','B seul','A + B'].map((l,i)=>l+' · '+qr(x.tags[i])),'Effet A','Effet B','Interaction'],
        lines.map(([label,r])=>[label,...r.values.map(fmt),sign(r.a),sign(r.b),sign(r.interaction)]))+
      '<p class="hint">Une interaction nulle sur les totaux peut masquer des effets opposés. Les scores et les gestes sont aussi comparés intégralement dans le tableau principal.</p>';
  }).join('');
}
function compareReaders(){
  if(!joined.unitSteps.length)return '';
  const signed=n=>(n>0?'+':'')+fmt(n),yn=value=>value?'Oui':'Non';
  return '<h4>Que change chaque correction sur le même code ?</h4>'+
    '<p>À chaque ligne, seule la règle indiquée change. Le code, les admissions antérieures et les jeux sont identiques. Les deux dernières colonnes comparent toutes les parties après et avant l’activation.</p>'+
    table(['Règle ajoutée','Avant','Après','Δ jeux','Δ niveaux','Δ gestes','Scores identiques','Gestes identiques'],
      joined.unitSteps.map(t=>[t.step,qr(t.off),qr(t.on),signed(t.games),signed(t.levels),signed(t.gestures),yn(t.sameScores),yn(t.sameMoves)]));
}
function panelHistory(native){
  const paired=joined.comparison;
  const summary=t=>native.find(v=>v.tag===t.tag);
  const usage=paired.filter(t=>t.parts);
  const delta=n=>(n>0?'+':'')+fmt(n);
  const isolated=joined.contrasts.length?'<h4>Effet de chaque option isolée</h4>'+
    '<p>On compare la version complète à la même version avec une seule option désactivée. Un nombre positif indique combien de jeux, de niveaux ou de gestes sont ajoutés quand on active cette option. Les deux empreintes portent sur ces deux passages uniquement.</p>'+
    table(['Option activée','Avec','Sans','Δ jeux','Δ niveaux','Δ gestes','Scores identiques','Gestes identiques'],
      joined.contrasts.map(t=>[qr(t.label),qr(t.on),qr(t.off),delta(t.games),delta(t.levels),delta(t.actions),t.scores?'Oui':'Non',t.moves?'Oui':'Non']))+
    '<p class="hint">Comparaisons à code et historique identiques, sans compteur. Un résultat nul ici reste compatible avec un rôle utile en combinaison ou dans un autre univers.</p>':'';
  const coverage=usage.length?'<h4>Répartition des familles par passage mesuré</h4>'+
    table(['Passage','Deux côtés','Modèle seul','Principe seul','Aucun appel','Deux fonctions avant le geste','Témoin sans compteur'],
      usage.map(t=>[qr(t.tag),...t.parts.map(fmt),fmt(summary(t).families.initial.twoAddressesDecision),
        t.control?(t.identical?'Identique à ':'Diffère de ')+t.control:'En attente']))+
    '<p class="hint">Les quatre premières catégories sont disjointes. La colonne des deux fonctions avant un geste est incluse dans la première.</p>':'';
  return '<section class="lab-gap" id="panelHistory"><h3>Les résultats du panel changent-ils ?</h3>'+
    '<p>Chaque ligne porte sur les mêmes 138 jeux. Les deux dernières colonnes comparent chaque score et toute la suite des gestes à la référence U313z. Une égalité des totaux seule ne suffit pas.</p>'+
    table(['Passage','Jeux','Niveaux','Gestes','Annulations','Reprises','Scores identiques','Gestes identiques'],paired.map(t=>{
      const r=summary(t),mark=v=>v?'Oui':'Non';
      return [qr(t.tag),fmt(r.totals.finished),fmt(r.totals.won),fmt(r.totals.gestures),fmt(r.cost.undo),fmt(r.cost.reset),mark(t.scores),mark(t.moves)];
    }))+isolated+factorialPanel()+compareReaders()+coverage+'<p class="hint">Les résultats avec et sans compteur servent à contrôler la mesure. Les passages répétés sur ce panel ne sont pas des évaluations sur de nouveaux univers.</p></section>';
}

function partialReport(rows){
  if(!rows.some(t=>t.partial))return '';
  const d=data.edits.groups;
  const cases=(t,k)=>d.fixed[t][k]+d.mixed[t][k];
  return '<h4>Conserver ce qui est déjà connu dans une suite incomplète</h4>'+
    '<p>Après deux insertions de A, l’apparition de B peut faire perdre la lecture des deux A. On conserve la largeur déjà vérifiée pour A et on teste plusieurs découpages pour B. L’autre affichage doit soutenir le résultat.</p>'+
    table(['Passage','Propositions avec mesure partielle','Effets comparés','Graduations décisives','Cas ambigus','Accords retrouvés','Accords perdus'],
      rows.filter(r=>r.partial).map(({tag,partial:p})=>[qr(tag),...[p.proposed,p.compared,p.marked,p.ambiguous,p.recovered,p.overturned].map(fmt)]))+
    '<p class="hint">Sur une même observation, le témoin requiert une mesure de tous les signes. Un compteur nul signifie que le cas n’a pas été observé. La mesure des accords est indépendante des victoires.</p>'+
    '<details id="editProof"><summary>Contrôle indépendant sur '+fmt(cases('unit','attempts'))+' suites d’édition artificielles</summary>'+
    '<p>On impose les insertions et effacements et on vérifie les adresses choisies. Les deux présentations diffèrent par la palette, les axes et les épaisseurs des signes. Le dernier groupe introduit un nouveau signe après la répétition du premier.</p>'+
    table(['Lecture','Présentation fixe','Présentation modifiée','Total','Dont introduction tardive'],
      [['runs','Plages'],['marks','Graduations'],['unit','Mesure complète'],['partial','Mesure partielle']].map(([k,title])=>
        [title,fmt(d.fixed[k].complete),fmt(d.mixed[k].complete),fmt(cases(k,'complete')),fmt(data.edits.challenge[k])+' / '+fmt(data.edits.challenge.total)]))+
    '</details>';
}
function registerMeasurements(native){
  const rows=native.filter(t=>t.units);
  if(!rows.length)return '';
  return '<section id="unitProof" class="card"><h3>Quand le pilote change-t-il le découpage d’un registre ?</h3>'+
    '<p>Le pilote confronte la forme continue, les graduations et la largeur observée lors d’une insertion. Une vérification sur la représentation portée par le mobile peut départager deux lectures. La longueur à prédire ne fait pas partie des indices admis.</p>'+
    table(['Passage','Lectures','Conflits de découpage','Découpage révisé','Doutes conservés','Largeur employée','Ajouts vérifiés','Mesures apprises','Invalidations'],
      rows.map(({tag,units:u})=>[qr(tag),...[u.inspections,u.splits,u.revised,u.unresolved,u.calibrated,u.witnessed,u.acquired,u.invalidated].map(fmt)]))+
    '<p>Une même commande peut comporter une lecture avant le geste et une après son effet. La comparaison suivante porte uniquement sur les effets des commandes retenues. Elle conserve la même prévision et les mêmes observations. Seule la lecture du registre change.</p>'+
    table(['Passage','Propositions','Gestes retenus','Prévisions conformes','Prévisions réfutées','Effets comparés','Nouveaux accords','Accords perdus'],
      rows.map(({tag,units:u})=>[qr(tag),...[u.proposals,u.selected,u.accepted,u.failed,u.compared,u.recovered,u.overturned].map(fmt)]))+
    '<p class="hint">Une prévision conforme peut ne rien apporter au score. Un changement de lecture ne prouve pas à lui seul que le geste aurait été différent.</p>'+partialReport(rows)+'</section>';
}
function activityPanel(native){
  const group=data.review.groups,base=group.initial,extra=group.extra;
  const v=native.findLast(t=>t.families);
  const label=(n,d)=>fmt(n)+' / '+fmt(d);
  const ratio=(n,d)=>d?label(n,d)+' · '+percent(n,d):'—';
  const top='<h2>Quelles familles le pilote mobilise-t-il ?</h2>'+
    '<section id="activityPanel" class="card"><div class="barline"><h3>Du test isolé à la partie</h3>'+
    '<span class="badge">'+data.review.tag+' · '+fmt(base.size)+' familles historiques</span></div>'+
    '<p>Une famille est vérifiée localement quand deux essais distincts ont exercé le modèle et le principe. Le compteur en partie détecte seulement l’appel de leurs fonctions. Il ne sait pas quelle hypothèse a motivé le geste.</p>';
  const access=v?.families,a=access?.initial;
  const row=(name,n,total)=>'<div class="flow-step"><div><span>'+name+'</span><b>'+ratio(n,total)+'</b></div>'+
    '<progress value="'+n+'" max="'+total+'" aria-label="'+name+'"></progress></div>';
  const linked='<div><h4>Essais dans le code</h4><div class="flow-rows">'+
    row('Familles avec les deux essais',data.review.initial,base.size)+
    row('Modèles reliés aux questions',base.model,base.possible)+
    row('Principes reliés aux questions',base.principle,base.possible)+
    row('Même question des deux côtés',base.both,base.possible)+'</div></div>';
  const shown=access?'<div><h4>'+v.tag+' · '+fmt(access.panel)+' jeux masqués</h4><div class="flow-rows">'+
    row('Fonctions appelées',a.invoked,a.functions)+
    row('Familles avec un appel côté modèle',a.model,a.pairs)+
    row('Familles avec un appel côté principe',a.principle,a.pairs)+
    row('Même geste, fonctions distinctes',a.twoAddressesTogether,a.pairs)+'</div></div>':'';
  const pair=v&&joined.comparison.find(t=>t.tag===v.tag);
  const control=pair?.control&&native.find(t=>t.tag===pair.control);
  const checked=control&&pair.identical;
  const comparison=checked?'<p class="hint">Contrôle de mesure · mêmes modules, mêmes scores et mêmes gestes que '+control.tag+' sans compteur.</p>':
    control?'<p class="caution">Le témoin '+control.tag+' diffère du passage mesuré.</p>':'';
  const count=(n,txt)=>'<div><b>'+fmt(n)+'</b><span>'+txt+'</span></div>';
  const detail=access?'<div class="gap-numbers">'+count(a.both,'familles appelées des deux côtés sur le panel')+
    count(a.sameGame,'dans une même partie')+count(a.together,'autour du même geste')+count(a.twoAddressesTogether,'avec deux fonctions distinctes')+
    count(a.unsharedTogether,'avec deux fonctions propres à la famille')+'</div>'+
    '<p>Les deux essais de '+fmt(a.sameAddress)+' familles utilisent la même fonction. Un seul appel peut donc figurer des deux côtés. On compte '+fmt(a.twoAddressesDecision)+' familles avec deux fonctions distinctes appelées avant un même geste.</p>'+
    (access.stepsWith?'<p>Sur '+fmt(access.actions)+' gestes, '+fmt(access.stepsWith.distinct)+' réunissent deux fonctions distinctes d’une famille historique, dont '+fmt(access.stepsWith.before)+' avant l’action. Un geste est compté une seule fois, même si plusieurs familles y participent.</p>':'')+comparison:'';
  const side=(z,q)=>z?label(z.called,z.contracts):fmt(q);
  return top+'<div class="gap-grid">'+linked+shown+'</div>'+detail+registerMeasurements(native)+routeExplorer()+
    '<h3>Quelles questions sont traitées dans le code ?</h3>'+
    '<p>Un modèle ou un principe peut contribuer à plusieurs questions. Les '+fmt(extra.size)+' extensions restent séparées. Les '+fmt(base.possible)+' liens possibles par côté correspondent aux '+fmt(base.size)+' familles historiques multipliées par '+fmt(questions.length)+' questions.</p>'+
    '<p id="axisDistribution">Sur ces '+fmt(base.possible)+' croisements, '+fmt(base.both)+' sont reliés aux deux essais, '+
      fmt(base.model-base.both)+' au modèle seul, '+fmt(base.principle-base.both)+' au principe seul et '+
      fmt(base.possible-base.model-base.principle+base.both)+' à aucun des deux. Le détail par famille permet de filtrer ces quatre cas en choisissant une question. Une question peut être sans objet pour une famille. Deux essais peuvent aussi en traiter deux différentes.</p>'+
    '<div id="activityQuestions">'+table(['Question',access?.sidesByAxis?'Modèles appelés / reliés':'Modèles reliés',access?.sidesByAxis?'Principes appelés / reliés':'Principes reliés',
      'Deux côtés reliés','Deux fonctions au même geste','Extensions M / P'],questions.map(([key,title],i)=>{
      const q=base.results[i],e=extra.results[i],m=access?.byAxis[key],s=access?.sidesByAxis?.[key];
      return ['<button data-q="'+i+'">'+title+'</button>',side(s?.M,q.model),side(s?.P,q.principle),fmt(q.both),
        m&&q.both?label(m.twoAddressesTogether,q.both):'—',label(e.model,e.principle)];
    }))+'</div><p class="hint">Un tiret signifie que la comparaison est indisponible. Les fonctions peuvent être partagées. Les tests de famille ne valident pas automatiquement les cent variations de chaque question. Ces chiffres ne mesurent pas les victoires causées par les fonctions.</p></section>';
}

function fieldSummary(){
  const {primary:p,all,order:{total:t},native}=joined;
  const last=native.at(-1),reference=native.findLast(r=>!r.lostGames&&!r.lostLevels);
  return '<h2>Du laboratoire à la décision</h2><section class="card" id="fieldSummary">'+
    '<div class="barline"><h3>Dernier panel masqué · '+last.tag+'</h3><span class="badge">'+last.totals.finished+' jeux sur 138</span></div>'+
    '<p>'+fmt(last.totals.won)+' niveaux gagnés sur 931 · '+fmt(last.totals.gestures)+' gestes · '+last.additions+' nouvelle'+(last.additions>1?'s admissions':' admission')+'.</p>'+
    (last.lostGames||last.lostLevels?'<p class="caution">Essai écarté · '+losses(last)+'. Dernier passage sans perte · '+reference.tag+', '+fmt(reference.totals.finished)+' jeux et '+fmt(reference.totals.won)+' niveaux.</p>':'<p>Aucune perte de jeu ou de niveau relevée par l’examinateur.</p>')+
    panelHistory(native)+flowPanel(native)+jointEffects()+roleSummary()+signalPanel(native)+native.map(r=>{
      const pulse=r.pulse,z=r.likeness,u=r.ordering;
      const notes=[];
      if(r.lostGames||r.lostLevels)notes.push('Essai écarté · '+losses(r)+'.');
      if(pulse)notes.push('Compteur · '+fmt(pulse.issued)+' prévisions dont '+fmt(pulse.pulse)+' avancées vérifiées, '+fmt(pulse.still)+' contradictions et '+fmt(pulse.unknown)+' lectures indisponibles. '+fmt(pulse.separated)+' essais discriminants et '+fmt(pulse.switched)+' choix changés.');
      if(z)notes.push('Analogie · '+fmt(z.selected)+' prévisions, '+fmt(z.measured)+' lectures, '+fmt(z.correct)+' premiers choix corrects, '+fmt(z.outside)+' résultats hors propositions et '+fmt(z.switched)+' gestes changés.');
      if(u)notes.push('Classement · '+fmt(u.right)+' réponses exactes contre '+fmt(u.simple)+' pour la règle simple, dont '+fmt(u.newRight)+' sur '+fmt(u.novel)+' valeurs nouvelles.');
      const v=r.outcomes;
      if(v)notes.push('Transit · '+fmt(v.hypotheses)+' liaisons envisagées, dont '+fmt(v.compatible)+' en accord avec la voie existante et '+fmt(v.disagreed)+' en désaccord. '+fmt(v.installed)+' ajouts dans la simulation. '+fmt(v.plans)+' plans choisis les empruntent. Les recalculs sont inclus.');
      if(r.paired)notes.push('Trajets · '+fmt(r.paired.alternatives)+' comparaisons, dont '+fmt(r.paired.same)+' propositions identiques et '+fmt(r.paired.changed)+' changements.');
      if(r.effort)notes.push('Effort collectif · '+fmt(r.effort.asked)+' demandes, '+fmt(r.effort.predicted)+' prévisions et '+fmt(r.effort.chosen)+' choix.');
      const h=r.signals;
      if(h)notes.push('Signal avant le geste · '+fmt(h.issued)+' essais proposés, '+fmt(h.changed)+' changement de geste, '+fmt(h.read)+' retours utilisables. '+fmt(h.rival)+' effets rivaux confirmés, '+fmt(h.neutral)+' réponses du témoin et '+fmt(h.other)+' autres effets.');
      return '<p><b>'+r.tag+' · '+fmt(r.totals.finished)+' jeux et '+fmt(r.totals.won)+' niveaux</b><br>'+notes.join('<br>')+'<br>'+qr(r.source.slice(0,12))+'</p>';
    }).join('')+
    (last.projections?table(['Question','Compatibles','Valeur exclusive','Exclusive confirmée'],last.projections.map((v,i)=>
      [questions[i][1],fmt(v.compatible),fmt(v.exclusive),fmt(v.confirmed)]))+
      '<p class="hint">Effectifs sur 100 idées par question. Une seule association possible à une mesure suffit pour être compatible. Une valeur exclusive n’a été proposée que par cette variation sur au moins un essai. Une confirmation exige que cette valeur ait effectivement été mesurée. Cela ne démontre pas que le geste a gagné un niveau.</p>':'')+
    '<p class="hint">Chaque décompte est propre à sa version. Une proposition peut coïncider avec le geste déjà prévu. Les jeux de ce panel ont déjà été rencontrés.</p></section>'+
    '<h2>Essais construits par couple</h2><p>Sur 207 modèles et 207 principes, '+fmt(p.pairs)+' applications de chaque côté. '+
    fmt(p.changed)+' permettent au critère de la variation de changer la réponse du modèle et '+fmt(p.observed)+' rendent le changement du modèle lisible par une sonde inverse. '+
    fmt(p.twoDirections)+' donnent les deux contrastes.</p>'+
    '<p>En ajoutant les sept couples de M0R0, on arrive à '+fmt(all.pairs)+' applications de chaque côté. Les relations sont imposées pour ces essais. Leur sens dans le jeu doit être vérifié indépendamment.</p>'+
    '<h2>Anticipation de la quatrième mesure</h2>'+
    '<p>Les 100 variations de la question étudiée sont exclues des sources. '+fmt(t.ranked)+' premiers choix corrects sur '+fmt(t.asked)+' lectures exploitables ('+percent(t.ranked,t.asked)+'). La règle simple obtient '+fmt(t.simple)+' réponses correctes. Elle garde la valeur répétée ou additionne les deux variations si les trois lectures diffèrent.</p>'+
    '<p>Sur '+fmt(t.novel)+' valeurs inédites, le classement en trouve '+fmt(t.novelRanked)+', la règle simple '+fmt(t.novelSimple)+' et l’addition systématique '+fmt(t.novelAdditive)+'. La série a servi au développement du classement.</p>'+
    table(['Question','Mesures','Justes','Taux','Écart face à la règle simple'],joined.order.byQuestion.map((d,i)=>
      [questions[i][1],fmt(d.asked),fmt(d.ranked),percent(d.ranked,d.asked),(d.ranked>d.simple?'+':'')+fmt(d.ranked-d.simple)]));
}

function signalPanel(native){
  const latest=native.find(t=>t.tag==='U298z'&&t.signals);
  if(!latest)return '';
  const h=latest.signals,{active:a,frozen:f}=data.signals;
  return '<div class="callout" id="signalSummary"><h3>Une ressemblance a-t-elle changé le geste ?</h3>'+
    '<p>Dans '+latest.tag+', les 100 simulations ont fourni '+fmt(h.issued)+' comparaisons avant le geste. '+
    fmt(h.read)+' retours sont lisibles. '+fmt(h.rival)+' confirment exactement l’effet rival, '+fmt(h.neutral)+' donnent la même mesure à contexte constant et '+fmt(h.other)+' donnent une autre réponse.</p>'+
    '<p>Sur '+fmt(h.flatRead)+' essais où les trois exemples avaient la même valeur, '+fmt(h.flatRival)+' confirment l’effet rival. Le premier choix du pilote donne '+fmt(h.correct)+' valeurs exactes au total, autant que la règle simple. Sur les '+fmt(h.novel)+' valeurs nouvelles, '+fmt(h.newCorrect)+' sont retrouvées au premier choix.</p>'+
    '<p>Le nouveau mécanisme a modifié '+fmt(h.changed)+' geste. La réponse observée a confirmé le témoin. Le total de niveaux reste identique.</p>'+
    box('Pourquoi le pilote garde deux possibilités',
      '<p>Dans les simulations, la première hypothèse de la bibliothèque complétée par la règle simple trouve '+fmt(a.correct)+' mesures sur '+fmt(a.examined)+
      ' après exclusion de la famille du cas observé. La règle simple seule en trouve '+fmt(a.simple)+'. Sur les témoins où le lien est coupé, '+fmt(f.flatWrong)+' fausses alertes après trois lectures identiques sur '+fmt(f.flat)+' cas. Une ressemblance justifie de comparer deux possibilités. Elle ne suffit pas à prouver que le signal agit.</p>')+'</div>';
}
function jointEffects(){
  const {games,gestures}=data.routeEvidence;
  const rows=games.map(g=>[g.code,...[7,5,6,4,8].map(i=>fmt(g.counts[i])),fmt(g.interaction)]);
  const arrows=seq=>seq.map(d=>['','↑','↓','←','→','5','clic','7'][d]).join(' ');
  return '<section class="lab-gap" id="operatorProof"><h3>Où les trois gestes sont-ils économisés ?</h3>'+
    '<p>Le pilote intact conserve la liaison historique. On croise la correction du simulateur avec l’autorisation de changer de trajet. Le dernier contrôle retire aussi le second raisonnement. Les chiffres sont des gestes jusqu’à la victoire, depuis la première image de deux jeux déjà gagnés.</p>'+
    table(['Témoin','Aucun ajout','Arbitrage','Correction','Les deux','Correction sans seconde vue','Interaction'],rows)+
    games.filter(g=>g.diff).map(g=>{
      const {after,before,gesture,level}=g.diff;
      return '<h4>'+g.code+' · niveau '+fmt(level)+' · geste '+fmt(gesture)+'</h4>'+
        '<p>Jusqu’ici, les deux versions ont fait les mêmes gestes. La première simule déjà le trajet concurrent. Le scénario où chaque apport inverse un état le rejette, car il ne transmet pas l’inversion à l’autre objet.</p>'+
        table(['Plan simulé','Suite proposée','Scénarios favorables'],[
          ['Retenu avant',arrows(before.plan),before.models.agreement+' / '+before.models.models],
          ['Écarté avant',arrows(before.candidate.steps),before.candidate.base.accepted+' / '+before.candidate.base.total],
          ['Retenu après',arrows(after.plan),after.models.agreement+' / '+after.models.models]])+
        '<p>La correction applique la bonne opération une fois au bon destinataire. Le premier moteur adopte alors le trajet de six gestes sans intervention du second. La longueur prévue au départ était identique dans les deux cas.</p>'+
        '<div class="gap-grid"><div><h4>Avant · '+fmt(before.executed.length)+' gestes réels</h4><b>'+arrows(before.executed)+'</b></div>'+
        '<div><h4>Après · '+fmt(after.executed.length)+' gestes réels</h4><b>'+arrows(after.executed)+'</b></div></div>';
    }).join('')+
    '<p class="hint">Contrôles U306a et U307a · '+fmt(gestures)+' gestes rejoués. L’interaction porte sur l’économie de gestes. Aucun jeu supplémentaire dans ces témoins.</p></section>';
}
function profileBox(v){
  const book=data.diversity;
  const group=book.classes[book.groups[v.id]];
  const members=group?.filter(t=>t!==v.id);
  return box('Quelle distinction le classement numérique conserve-t-il ?',
    !group?'<p>Aucune projection quantitative utilisable pour cette fiche.</p>':
    members.length?'<p>Sur les sept tailles testées, la fiche partage ses projections numériques avec '+fmt(members.length)+' autres fiches. Elles peuvent avoir des rôles très différents.</p>'+
      '<p class="hint">'+members.map(k=>qr(k)).join(' ')+'</p>':
      '<p>Sa combinaison de projections numériques est unique sur les sept tailles testées.</p>');
}
function sizesPanel(){
  const {curve,native,projections,largest,items,exposure,ranked,right,baseline,firstNovel}=data.diversity;
  const full=native.at(-1);
  const rows=c=>table(['Idées par question','Bonne valeur possible','Classée première','Inédite possible','Inédite première'],c.map(t=>[
    fmt(t.width),percent(t.covered,t.pairs),percent(t.first,t.pairs),percent(t.newCovered,t.newCases),percent(t.newFirst,t.newCases)]));
  return '<details id="sizeProof"><summary>Y a-t-il trop peu de variations ?</summary>'+
    '<p>Le classement numérique voit '+fmt(projections)+' profils pour '+fmt(items)+' fiches indexables. Le plus grand groupe en réunit '+fmt(largest)+
    '. Une projection commune peut cacher des programmes très différents. Chaque fiche indique ses voisines.</p>'+
    '<h4>Panel natif · '+fmt(native[0].pairs)+' mesures, dont '+fmt(native[0].newCases)+' inédites</h4>'+rows(native)+
    '<p>Sur les '+fmt(full.newCases)+' valeurs inédites, l’index complet ne propose pas la réponse dans '+fmt(full.newCases-full.newCovered)+' cas. '+
    (ranked?'Il la propose sans la classer première dans '+fmt(full.newCovered-full.newFirst)+' autres. ':'')+
    'Le nombre de prévisions exactes sur ces valeurs atteint '+fmt(full.newFirst)+' sur '+fmt(full.newCases)+'. Après prise en compte de l’apprentissage en cours de partie, le pilote en trouve '+fmt(firstNovel)+'. Au total il donne '+fmt(right)+' bonnes réponses sur '+fmt(full.pairs)+', contre '+fmt(baseline)+' avec la prévision simple.</p>'+
    '<p class="hint">'+qr(exposure)+' · Le classement initial est commun aux six tailles. Le tableau présente des moyennes sur vingt sous-ensembles équilibrés. À taille maximale chaque cas ne compte qu’une fois. Les mesures de composition relèvent d’une autre étude.</p>'+
    '<h4>Laboratoire · '+fmt(curve[0].pairs)+' mesures, dont '+fmt(curve[0].newCases)+' inédites</h4>'+rows(curve)+
    '<p>Dans cet essai de laboratoire on exclut la question entière du cas à prédire. À chaque largeur, vingt sélections équilibrées se relaient. La même valeur à deviner est conservée dans tous les essais. Une valeur est inédite si les trois mesures de départ ne la contiennent pas. On peut retrouver une bonne possibilité et ne jamais la classer première.</p>'+
    '</details>';
}
const evidenceLevels={numeric:'Trois valeurs',channel:'Nature de la mesure',related:'Autres effets visibles',scale:'Seconde échelle'};
function orderPanel(){
  const {bounds,neighbors}=data.diversity;
  const t=neighbors.totals.scale;
  return '<details id="orderProof"><summary>Départager les réponses dans les quatorze questions</summary>'+
    '<p>Une question entière à la fois est tenue à l’écart. Les autres familles votent à partir des lectures comparables. Ajouter une précision conserve le classement précédent si aucune famille ne possède de cas comparable. Les options numériques restent identiques.</p>'+
    '<p><b>'+fmt(t.first)+' premières réponses exactes sur '+fmt(t.readings)+'</b> au laboratoire, contre '+fmt(t.baseline)+
    '. Sur les valeurs inédites, '+fmt(t.newFirst)+' sur '+fmt(t.novel)+' contre '+fmt(t.newBaseline)+'.</p>'+
    '<label for="orderLevel">Détail par question selon l’information ajoutée</label> <select id="orderLevel">'+
    Object.entries(evidenceLevels).map(([key,value])=>'<option value="'+key+'" '+(key==='scale'?'selected':'')+'>'+value+'</option>').join('')+'</select>'+
    '<div id="orderRows"></div>'+
    '<p class="hint">Un nombre positif indique une correction nette. Les cas inédits sont ceux dont le résultat diffère des trois autres lectures. On ne les identifie qu’après observation. Les valeurs de cette section portent sur des interventions construites au laboratoire.</p>'+
    '<h4>Pourquoi certaines erreurs résistent-elles ?</h4>'+
    '<p>On regroupe les lectures que le classement ne peut pas distinguer. Après l’essai, la réponse la plus fréquente dans chaque groupe donne un plafond optimiste. Avec trois valeurs seulement, 13 066 groupes ne contiennent qu’un exemple.</p>'+
    table(['Information disponible','Cas impossibles à distinguer','Options insuffisantes au plafond','Marge de classement','Plafond après coup'],Object.entries(bounds.all).map(([k,b])=>[
      evidenceLevels[k],fmt(b.indistinguishable),fmt(b.missing),fmt(b.ranking),fmt(b.ceiling)]))+
    '<p>Les trois premières colonnes de chiffres répartissent les mêmes '+fmt(t.readings-t.baseline)+' erreurs de départ. Le plafond ne constitue pas une prévision réalisable. Sur un jeu inconnu, une seconde échelle ou une mesure associée ne sont utilisables que si le moteur les a effectivement observées.</p>'+
    '</details>';
}
function bindOrder(){
  const control=$('orderLevel'),{totals,folds}=data.diversity.neighbors;
  const delta=n=>(n>0?'+':'')+fmt(n);
  const line=(label,r)=>[label,fmt(r.readings),fmt(r.gain),fmt(r.loss),delta(r.first-r.baseline),
    fmt(r.newFirst)+' / '+fmt(r.novel),delta(r.newFirst-r.newBaseline)];
  const update=()=>{
    const k=control.value,total=totals[k];
    $('orderRows').innerHTML='<p aria-live="polite">'+fmt(total.improved)+' questions progressent et '+fmt(total.worse)+' reculent. '+
      'Gain net de '+delta(total.first-total.baseline)+' réponses sur '+fmt(total.readings)+', dont '+delta(total.newFirst-total.newBaseline)+' inédites.</p>'+
      table(['Question','Lectures','Corrections','Erreurs introduites','Bilan','Inédites exactes','Bilan inédit'],
        [...questions.map(([key,title],i)=>line('Q'+String(i+1).padStart(2,'0')+' · '+title,folds[key][k])),line('<b>Ensemble</b>',total)]);
  };
  control.onchange=update;
  update();
}
function framePanel(native){
  const frames=data.diversity.frames;
  if(!frames)return '';
  const names={original:'Initial',exchanged:'Échange des facteurs',inverted:'Inversions',square:'Huit symétries',
    signed:'Symétries et signe',scales:'Sept échelles',together:'Tous les changements'};
  const show=rows=>table(['Repère','Propositions','Bonne valeur présente','Classée première','Inédite présente','Inédite première','Corrections','Erreurs introduites'],
    rows.map(r=>[names[r.frame],fmt(r.answers),fmt(r.covered),fmt(r.first),fmt(r.available),fmt(r.newFirst),fmt(r.gain),fmt(r.loss)]));
  const [a]=frames.native,f=frames.native.at(-1);
  const baseline=native.find(t=>t.trajectory),matches=native.filter(t=>t.trajectory&&t.trajectory===baseline?.trajectory);
  const signed=n=>n>0?'+'+fmt(n):fmt(n);
  return '<details id="frameProof"><summary>Changer le repère avec les mêmes 1 400 idées</summary>'+
    '<p>Les deux facteurs peuvent échanger leurs rôles, inverser leur présence ou changer de taille. On autorise aussi un autre signe pour mesurer l’effet. Ces transformations s’appliquent aux contrastes de l’expérience, sans modifier les images du panel.</p>'+
    '<h4>Panel masqué U309z · '+fmt(a.pairs)+' mesures dont '+fmt(a.novel)+' inédites</h4>'+show(frames.native)+
    '<p>En croisant tous les repères, la bonne valeur devient accessible dans '+fmt(f.newAdded)+' cas inédits supplémentaires. La variation du nombre de premières réponses inédites correctes est de '+signed(f.newFirst-a.newFirst)+'. Les colonnes de droite mesurent les changements dans les deux sens sur toutes les lectures face au repère initial.</p>'+
    '<p class="hint">Les résultats portent seulement sur les gestes retenus par la voie d’analogie. Tous les classements sont calculés avant de recevoir l’effet du geste. Ces comparaisons restent sans commande sur le pilote.</p>'+
    '<h4>Laboratoire · '+fmt(frames.lab[0].pairs)+' mesures dont '+fmt(frames.lab[0].novel)+' inédites</h4>'+show(frames.lab)+
    '<p>La question cible entière est retirée des sources de l’analogie. Le croisement rend possibles 1 312 résultats inédits de plus et en classe correctement 132 de moins. Ces lectures proviennent des programmes du laboratoire. Elles ne sont pas des niveaux de jeu.</p>'+
    (baseline?'<p class="hint">Même empreinte des actions et observations que '+baseline.tag+' · '+matches.map(t=>t.tag).join(', ')+
      '. Les campagnes antérieures conservent seulement une empreinte des scores par jeu.</p>':'')+
    '</details>';
}
function flowPanel(native){
  const z=native.find(v=>v.tag===joined.headline.tag&&v.activity&&v.signals)??native.findLast(v=>v.activity&&v.signals),d=z?.activity;
  if(!d)return '';
  const bar=(label,n,base)=>'<div class="flow-step"><div><span>'+label+'</span><b>'+fmt(n)+'</b></div>'+
    '<progress value="'+n+'" max="'+base+'" aria-label="'+label+'"></progress></div>';
  const gates=(labels,keys)=>'<div class="flow-rows">'+keys.map((k,i)=>bar(labels[i],d[k],d[keys[0]])).join('')+'</div>';
  return '<section class="lab-gap" id="gapPanel"><div class="barline"><h3>Où une variation cesse-t-elle d’aider ?</h3><span class="badge">'+z.tag+' · '+fmt(z.totals.games)+' jeux</span></div>'+
    '<p>Les 100 compositions cherchent une conséquence mesurable. Un geste déjà prévu peut susciter une prédiction sans que la méthode puisse changer ce geste. Les deux colonnes posent donc deux questions indépendantes.</p>'+
    '<div class="gap-grid"><div><h4>Peut-on anticiper le résultat du geste initial ?</h4>'+
    gates(['Historique disponible','Une combinaison encore inconnue','Trois autres observations','Trois témoins stables','Prévision trouvée'],['prior','gap','ready','stable','original'])+
    '<p class="hint">'+fmt(d.protectedMatch)+' des '+fmt(d.original)+' prévisions concernent un choix que cette voie ne peut plus modifier.</p></div>'+
    '<div><h4>Peut-on choisir une autre expérience ?</h4>'+
    gates(['Décisions avec historique','Type de geste autorisé','Autre geste proche et non testé','Autre geste avec prévision','Essai admissible','Geste changé'],['prior','eligible','cheap','nominated','allowed','chosen'])+
    '<p class="hint">Un changement de geste reste à évaluer sur le score. Une même décision peut comporter plusieurs gestes candidats.</p></div></div>'+
    '<div class="gap-numbers">'+[[d.observedVarying,'résultats inédits observés'],[d.couldExplain,'parmi les possibilités'],[d.liveVarying,'premières rivales exactes'],[z.signals.newCorrect,'prévisions principales exactes']].map(([n,label])=>
      '<div><b>'+fmt(n)+'</b><span>'+label+'</span></div>').join('')+'</div>'+
    '<details id="repeatedProof"><summary>Que se passe-t-il si le pilote déclenche plus souvent ?</summary>'+
    '<p>Sur le même parcours, on dissimule à la méthode une valeur déjà rencontrée. Le rappel direct reste disponible au témoin. Les '+fmt(d.recovered)+' prévisions supplémentaires ne donnent aucune commande au pilote.</p>'+
    bar('Analogie',d.correct,d.tested)+bar('Dernière valeur',d.repeat,d.tested)+bar('Règle simple sur trois mesures',d.stableSimple,d.tested)+
    '<p>'+fmt(d.tested)+' résultats lisibles. Face au rappel direct, l’analogie corrige '+fmt(d.rightMore)+' prévisions et en dégrade '+fmt(d.lostMore)+'. Cette intervention teste la précision à gestes constants.</p></details>'+sizesPanel()+framePanel(native)+orderPanel()+'</section>';
}
function roleSummary(){
  return '<section id="roleProof"><div class="barline"><h3>Que change la conséquence dans le plan ?</h3><span class="badge">Deux témoins connus</span></div>'+
    '<p>Pour provoquer un blocage reproductible, on coupe la liaison historique entre le site demandé et le lieu atteint. Le témoin complet la conserve. Les deux pilotes démarrent au premier écran, avec la même mémoire initiale. Ces jeux étaient déjà gagnés.</p>'+
    '<div class="role-settings"><label>Jeu témoin<select id="trackGame"></select></label>'+
    '<label>Branchement des variations<select id="trackEdition"></select></label>'+
    '<label>Étape du parcours<select id="trackStage"></select></label></div>'+
    '<div aria-live="polite" id="trackNumbers"></div><div id="trackJoint"></div>'+
    '<div class="stepper"><button id="trackPrev" aria-label="Geste précédent">−</button>'+
    '<input type="range" id="trackPosition" min="1" value="1" aria-label="Geste du niveau">'+
    '<button id="trackNext" aria-label="Geste suivant">+</button><span id="trackIndex"></span></div>'+
    '<div id="trackEvents"></div><div class="tools"><button id="trackEffect">Première prédiction utilisée</button>'+
    '<button id="trackChange">Premier geste différent</button><button id="trackRebind">Première paire réévaluée</button></div>'+
    '<details><summary>Protocole et limites</summary><p>Les chiffres indiquent des niveaux cumulés depuis le début, puis tous les gestes de la partie, y compris le dernier niveau essayé. La comparaison au même numéro de geste ne correspond à une situation identique que tant que les parcours restent communs. Après divergence, chacun montre sa propre histoire. Un geste inchangé peut provenir d’une autre prévision.</p>'+
    '<p id="trackTests"></p></details></section>';
}
function prepareControl(){
  const runs=data.grounding;
  const game=$('trackGame'),profile=$('trackEdition'),stage=$('trackStage'),slider=$('trackPosition');
  const arms=[
    [2,'Liaison coupée · témoin bloqué'],
    [1,'Utiliser les arrivées observées'],
    [0,'Envisager aussi le retour'],
    [6,'Réviser le comptage localement'],
    [5,'Transmettre à de nouveaux objets'],
    [4,'Moteur habituel · témoin complet']
  ];
  const outcomes=(a,k)=>a.decisions.map((d,j)=>({...d,...a.steps[j]})).filter(t=>t.level===k);
  game.replaceChildren(...runs.map((r,i)=>option(i,r.code)));
  if(runs[0].trials.length>11)arms.splice(5,0,[12,'Tester chaque sens séparément'],[13,'Mémoriser pour la prochaine scène'],[11,'Réunir mémoire et vérification des deux sens']);
  if(runs[0].trials.length>18)arms.splice(arms.length-1,0,
    [22,'Mémoire seule · aucun des deux ajouts'],[21,'Réévaluer les partenaires'],[19,'Distinguer les sens du trajet'],
    [18,'Réunir sens du trajet et partenaires actuels'],[20,'Les deux sans souvenir antérieur']);
  profile.replaceChildren(...arms.map(([i,n])=>option(i,n)));
  const copy=t=>t.won+' / 6 · '+fmt(t.count)+' gestes';
  const pos=t=>t?'('+t.join(', ')+')':'—';
  const command=x=>x.point?pos([x.point.x,x.point.y]):['','↑','↓','←','→','action 5','clic','action 7'][x.action]??'action';
  function draw(){
    const r=runs[+game.value],selected=r.trials[+profile.value],test=r.trials[2];
    const level=+stage.value,rows=outcomes(selected,level),control=outcomes(test,level);
    const i=+slider.value-1,item=rows[i],old=control[i];
    const proof=d=>{
      if(!d)return '<p>Niveau ou geste non atteint.</p>';
      const x=d.extrapolation?.find(t=>t.index===0),v=d.result,f=d.revision;
      const message=x?'Arrivée prévue en '+pos(x.landing)+' · '+({proposed:'retour supposé',measured:'liaison mesurée',transferred:x.borrowed?'scène antérieure':'autres objets',rebound:x.status==='rebound'?(x.changed?'partenaire modifié':'sites déjà visités')+' · ajout prévu de '+fmt(x.increment)+' · total prévu de '+fmt(x.total):undefined})[x.status]:
        d.extrapolation?.length?'Une liaison est envisagée plus loin dans le trajet.':'Aucune liaison issue de cette voie au départ du geste.';
      return '<h4>Geste '+command(d)+'</h4><p>'+(d.plan?.length?fmt(d.plan.length)+' étape'+(d.plan.length>1?'s':'')+' prévue'+(d.plan.length>1?'s':''):'Longueur non consignée')+
        (d.destination?' · objectif '+pos(d.destination):'')+'</p><p>'+message+'</p>'+
        (x?'<p class="hint">'+x.questions.map(q=>qr(q)).join(' ')+'</p>':'')+
        (v?.distinct?'<p><b>Après le geste</b><br>Site '+pos(v.entry)+' · repère '+pos(v.carrier)+' · arrivée '+pos(v.landing)+'</p>':
        d.relay?'<p><b>Après le geste</b><br>Site '+pos(d.relay.from)+' · arrivée '+pos(d.relay.to)+'</p>':'')+
        (f?'<p>Compte local de '+fmt(f.count)+' · compteur lu à '+fmt(f.read)+'. '+(f.explanation?
          f.explanation.role==='revisited'?'Ajout mesuré de '+fmt(f.explanation.units)+' après réévaluation de la paire. ':
          'Le calcul par objet distingue '+fmt(f.explanation.units)+' exemplaire'+(f.explanation.units>1?'s':'')+' pour '+fmt(f.explanation.types)+' type. '+(f.explanation.transfer?'Autres objets prévus avant le geste.':''):'Le groupe d’obligations est abandonné.')+'</p>':'');
    };
    $('trackNumbers').innerHTML='<div class="gap-numbers">'+[[copy(test),'Témoin bloqué'],[copy(selected),'Variante choisie'],[copy(r.trials[4]),'Témoin complet']].map(([v,text])=>'<div><b>'+v+'</b><span>'+text+'</span></div>').join('')+'</div>';
    const both=+profile.value>=18;
    $('trackJoint').innerHTML=both?'<p>Les essais croisés avec mémoire donnent '+[22,19,21,18].map((id,i)=>fmt(r.trials[id].won)+' sur 6 '+['sans les ajouts','avec la direction seule','avec la réévaluation seule','avec les deux'][i]).join(', ')+
      '. Interaction de '+(r.combined>0?'+':'')+fmt(r.combined)+' niveau'+(Math.abs(r.combined)>1?'x':'')+' sur un parcours séquentiel.</p>':'';
    const prefix=old&&selected.steps.filter(t=>t.level===level).slice(0,i).every((s,j)=>s.after===control[j]?.after);
    $('trackEvents').innerHTML='<p class="hint">'+(prefix?'Même départ pour ce geste.':old?'Trajectoires déjà séparées.':'Le témoin bloqué ne va pas jusque-là.')+
      '</p><div class="gap-grid"><div><h3>Témoin bloqué</h3>'+proof(old)+'</div><div><h3>Variante choisie</h3>'+proof(item)+'</div></div>';
    $('trackIndex').textContent=fmt(i+1)+' / '+fmt(rows.length);
    $('trackPrev').disabled=!i;$('trackNext').disabled=i+1===rows.length;
    const first=rows.findIndex(t=>t.extrapolation?.some(p=>!p.index));
    const swap=rows.findIndex((t,j)=>control[j]&&command(t)!==command(control[j]));
    const pair=rows.findIndex(t=>t.extrapolation?.some(p=>!p.index&&p.status==='rebound'));
    $('trackRebind').hidden=pair<0;
    for(const [id,d]of [['trackEffect',first],['trackChange',swap],['trackRebind',pair]]){
      $(id).disabled=d<0;$(id).onclick=()=>{slider.value=d+1;draw()};
    }
    $('trackTests').textContent=selected.policy+' · '+selected.source.slice(0,12)+' · '+fmt(selected.count)+' gestes vérifiés en rejeu. Au même numéro de geste, les décisions des deux politiques ne sont jamais communiquées au moteur.';
  }
  function frame(n){
    slider.max=outcomes(runs[+game.value].trials[+profile.value],+stage.value).length;
    slider.value=Math.min(n,+slider.max);draw();
  }
  function choose(k,n){
    const levels=[...new Set(runs[+game.value].trials[+profile.value].steps.map(t=>t.level))];
    stage.replaceChildren(...levels.map(j=>option(j,'Niveau '+j)));stage.value=Math.min(k,levels.at(-1));frame(n);
  }
  profile.onchange=()=>choose(+stage.value,+slider.value);
  stage.onchange=()=>frame(1);slider.oninput=draw;
  $('trackPrev').onclick=()=>frame(+slider.value-1);
  $('trackNext').onclick=()=>frame(+slider.value+1);
  game.onchange=()=>{const start=+game.value===0;profile.value=start?0:5;choose(start?4:1,start?4:8)};
  game.onchange();
}
