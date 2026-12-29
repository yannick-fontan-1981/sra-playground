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
    box('Prédire une quatrième mesure sans les variantes de cette question',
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
function fieldSummary(){
  const {primary:p,all,order:{total:t},native}=joined;
  const last=native.at(-1);
  return '<h2>Du laboratoire à la décision</h2><section class="card" id="fieldSummary">'+
    '<div class="barline"><h3>Dernier panel masqué · '+last.tag+'</h3><span class="badge">'+last.totals.finished+' jeux sur 138</span></div>'+
    '<p>'+fmt(last.totals.won)+' niveaux gagnés sur 931 · '+fmt(last.totals.gestures)+' gestes · '+last.additions+' nouvelle admission · '+last.lostLevels+' niveau perdu face à la référence historique.</p>'+
    signalPanel(native)+native.map(r=>{
      const pulse=r.pulse,z=r.likeness,u=r.ordering;
      const notes=[];
      if(pulse)notes.push('Compteur · '+fmt(pulse.issued)+' prévisions dont '+fmt(pulse.pulse)+' avancées vérifiées, '+fmt(pulse.still)+' contradictions et '+fmt(pulse.unknown)+' lectures indisponibles. '+fmt(pulse.separated)+' essais discriminants et '+fmt(pulse.switched)+' choix changés.');
      if(z)notes.push('Analogie · '+fmt(z.selected)+' prévisions, '+fmt(z.measured)+' lectures, '+fmt(z.correct)+' premiers choix corrects, '+fmt(z.outside)+' résultats hors propositions et '+fmt(z.switched)+' gestes changés.');
      if(u)notes.push('Classement · '+fmt(u.right)+' réponses exactes contre '+fmt(u.simple)+' pour la règle simple, dont '+fmt(u.newRight)+' sur '+fmt(u.novel)+' valeurs nouvelles.');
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
