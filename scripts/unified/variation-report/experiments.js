const challenges=data.experiments;
const responseLabels={same:'Effet constant',invariant:'Sortie inchangée',conditional:'Effet conditionnel',reversal:'Effet inversé',variable:'Amplitude variable'};
const byStudy=new Map(challenges.rows.map(t=>[t.id,t]));
const subjectType=r=>byStudy.get(r.id).results[0].response;
function experimentTotals(){
  const t=challenges.totals,c=challenges.counts;
  return '<h3>Ce qui change dans les simulations concrètes</h3>'+
    '<p>'+t.byType.conditional+' effets n’apparaissent que dans un contexte. '+t.byType.reversal+' s’inversent et '+t.byType.variable+' changent d’amplitude. '+
    t.byType.same+' restent constants et '+t.byType.invariant+' interventions laissent le résultat inchangé.</p>'+
    '<p>Sur '+fmt(c.tested)+' mesures cachées à tour de rôle, le premier choix de GSA en retrouve '+fmt(c.correct)+
    ' contre '+fmt(c.baseline)+' pour la règle simple. La réponse figure parmi les analogies '+fmt(c.covered)+' fois. Sur les '+
    fmt(c.novel)+' valeurs absentes des trois exemples, GSA en trouve '+fmt(c.novelCorrect)+'.</p>'+
    '<p class="hint">Ces mesures portent sur sept tailles de 100 scénarios construits. Elles ne représentent pas '+fmt(c.tested)+' jeux indépendants. Le premier test porte sur la transmission logique. Cette seconde expérience vérifie à quel point la conclusion dépend du contexte concret.</p>';
}
function experimentPanel(row){
  const q=byStudy.get(row.id);
  return '<section id="experiment" class="card"><div class="barline"><span class="eyebrow">Situation simulée · '+qr(q.system)+'</span>'+
    '<span class="badge">'+responseLabels[subjectType(row)]+'</span></div>'+
    '<p class="primary">'+escapeHtml(row.hypothesis)+'</p><p><b>Contre-épreuve</b> · '+escapeHtml(row.challenge)+'</p>'+
    '<div class="block">'+blocksFrom(q)+'</div>'+
    '<div class="tools"><label for="physicalSize">Taille</label><select id="physicalSize">'+q.results.map((r,k)=>'<option value="'+r.n+'">'+r.n+'</option>').join('')+'</select>'+
    '<label for="hold">Mesure masquée</label><select id="hold">'+[0,1,2,3].map(i=>'<option value="'+i+'">E'+(i+1)+'</option>').join('')+'</select>'+
    '<button id="seeAnswer" type="button" aria-pressed="false">Révéler la réponse</button></div>'+
    '<div id="experimentReadout" aria-live="polite"></div>'+
    '<p class="hint">Pour prévoir la mesure masquée, le moteur reçoit les trois autres nombres et leur disposition. '+
    'L’index des analogies exclut '+q.removed.join(' et ')+'. La règle simple reprend la valeur répétée et additionne les écarts si les trois nombres diffèrent.</p></section>';
}
function blocksFrom(q){
  return [['Intervention A',q.a],['Contexte B',q.b]].map(([label,entries])=>'<div><h3>'+label+'</h3><p>'+
    entries.map((text,i)=>'<b>'+i+'</b> · '+escapeHtml(cap(text))).join('<br>')+'</p></div>').join('');
}
function bindExperiment(row){
  const q=byStudy.get(row.id),el=$('seeAnswer');
  let visible=false;
  $('hold').value='3';
  function display(){
    const t=q.results.find(r=>r.n===+$('physicalSize').value),at=+$('hold').value,actual=t.forecasts[at];
    const render=(x,j)=>[
      'E'+(j+1),'A'+(j%2)+' · B'+(j>>1),reading(x.message),
      !visible&&at===j?'<b>Masqué</b>':reading(x.actual),
      visible?reading(t.fixed[j]):'—'
    ];
    const possible=actual.possible.length?actual.possible.slice(0,12).join(', ')+(actual.possible.length>12?'…':''):'aucune';
    const diff=t.effects;
    const detail=visible?
      '<p class="primary">'+(actual.actual===actual.ranked?'Prévision exacte.':'Écart de prévision.')+
      ' La valeur mesurée est <b>'+fmt(actual.actual)+'</b>. '+
      (actual.novel?'Elle n’apparaît dans aucun des trois exemples.':'Elle figurait dans les exemples.')+'</p>'+
      '<p>L’effet de A vaut '+fmt(diff[0])+' en B0 et '+fmt(diff[1])+' en B1. L’interaction vaut <b>'+fmt(t.interaction)+
      '</b>. En imposant le même signal aux deux interventions d’un contexte, l’effet est nul.</p>':
      '<p>Comparer les choix avant de révéler la mesure E'+(at+1)+'.</p>';
    const probe=t.checks[at];
    const input=probe.active;
    const conditioned=input.supported?'<p><b>Signal disponible avant le geste</b> · En excluant cette fois toute la famille de la simulation, le témoin à contexte constant propose '+fmt(input.neutral)+
      (input.ask?' et l’analogie propose de tester '+fmt(input.rival)+'.':'. Les deux essais ne sont pas départagés.')+'</p>':
      '<p>La comparaison avec les signaux des autres familles ne propose pas d’expérience ici.</p>';
    const follow=visible&&input.ask?'<p>La mesure '+fmt(input.actual)+' '+(input.actual===input.rival?'confirme la possibilité rivale.':input.actual===input.neutral?'confirme la réponse du témoin.':'contredit les deux prévisions.')+
      ' Quand on coupe la transmission et qu’on maintient le signal visible, la valeur devient '+fmt(probe.frozen.actual)+'.</p>':'';
    $('experimentReadout').innerHTML='<p><b>Signal</b> · '+escapeHtml(q.via)+'<br><b>Mesure</b> · '+escapeHtml(q.quantity)+'</p>'+
      table(['Essai','Conditions','Signal','Mesure','Signal figé'],t.rows.map(render),'challengeData')+
      '<p><b>Premier choix de GSA</b> · '+fmt(actual.ranked)+' &nbsp; <b>Règle simple</b> · '+fmt(actual.simple)+'</p>'+
      '<p class="hint">Valeurs proposées par analogie ('+actual.possible.length+') · '+possible+'</p>'+conditioned+detail+follow;
    el.textContent=visible?'Masquer de nouveau':'Révéler la réponse';
    marker(el,visible);
  }
  el.onclick=()=>{visible=!visible;display()};
  $('physicalSize').onchange=$('hold').onchange=()=>{visible=false;display()};
  display();
}
