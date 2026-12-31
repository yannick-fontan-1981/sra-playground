// Offline, derived copy of the current section. Only the experiment
// commits and aggregate evidence files are linked. No data service.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {aggregate,render,milestones,contactEvidence,contactUse,surfaceEvidence,surfaceUse,development,developmentStatus} from './archetype-progress.mjs';
import {read} from './harness.mjs';
import {verify} from './meaning-transfer.mjs';
import {review} from './admission-comparison.mjs';

const root='docs/unified/evidence/';
const get=k=>read(root+k);
const site='https://github.com/yannick-fontan-1981/sra-playground/blob/feat/gsa-world-models/docs/unified/';
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(p,v)=>'<a href="'+site+html(p)+'" target="_blank" rel="noopener noreferrer">'+html(v)+'</a>';
const proof=(key,title)=>link('evidence/'+key,title);
const fmt=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:1});
const fraction=(n,d)=>d?fmt(n)+' / '+fmt(d)+' · '+fmt(n*100/d)+' %':'—';
const tr=(cells,active=false)=>'<tr'+(active?' class="strong"':'')+'>'+cells.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
const meter=(name,n,d,legend)=>'<div class="measure"><div class="label">'+html(name)+'</div><b>'+fmt(n)+'<span> / '+fmt(d)+'</span></b><div class="track" aria-hidden="true"><i style="width:'+100*n/d+'%"></i></div><small>'+html(legend)+'</small></div>';
const names={U587w:'Témoin',U587x:'Transport',U587y:'Reprise',U587z:'Transport et reprise',U591z:'Obligations',U592z:'Affectations',U593z:'Signes distincts',U594z:'Observation',U596z:'Effet recherché',U599z:'Révision locale',U607z:'Révision par opération',U610z:'Suivi des réflecteurs',U612z:'Suppléance à la demande',U614z:'Reprise et préconditions',U623z:'Arrangements proposés',U624z:'Précédence vérifiée',U626z:'Mémoire des mouvements',U630z:'Destination et faisabilité',U638z:'Destinations de surface',U640z:'Trajets réévalués',U641z:'Continuité du modèle',U644z:'Justification des choix',
  U667z:'Construction des moyens',U671z:'Régions et préconditions',U676z:'Comparaison des trajets'};
const choices={base:'Témoin',local:'Rôles indépendants',joint:'Rôles exclusifs',wait:'Attente initiale',retainedLocal:'Mémoire et rôles indépendants',retainedWait:'Mémoire et attente',retained:'Mémoire, exclusivité et initiative'};

export function currentTags(){
  const doc=readFileSync('docs/unified/README.md','utf8').split('<!-- unified-progress -->')[1].split('<!-- /unified-progress -->')[0];
  const tags=Array.from(doc.matchAll(/\[(U\d+[a-z]+)\]\(evidence\/U\d+[a-z]+-verdict\.json\)/g),r=>r[1]).filter(x=>x!=='U447z');
  assert(tags.length);
  return tags;
}
export function briefing(tags=currentTags()){
  const current=render(tags),anchor=get('U447z-verdict.json');
  const rows=tags.map(tag=>{
    const r=get(tag+'-verdict.json');
    return {tag,r,...aggregate(r,anchor)};
  });
  const a=rows.at(-1),q=a.r.families;
  assert.equal(q.actions,a.steps);
  const initial=q.initial,x=q.extra,paired=get('U593j-paired.json.gz'),controls=get('U593k-controls.json.gz');
  verify(paired);verify(controls);
  const native=get('U593l-native.json.gz');review(native);
  const {f,denial,conditions:c,acquisition:g,changed,unchanged}=milestones();
  const counts=get('U448e-questions.json.gz'),axes=Object.keys(counts.angles);
  const n=initial.pairs+x.pairs,observed=initial.model+x.model,activated=initial.principle+x.principle;
  assert.equal(n,counts.cards);assert.equal(axes.length,14);
  const table=axes.map(k=>{
    const {M,P}=q.sidesByAxis[k],t=q.byAxis[k];
    return tr([html(counts.angles[k].label),fraction(M.called,M.contracts),fraction(P.called,P.contracts),fraction(t.twoAddressesDecision,t.pairs)]);
  }).join('');
  const benchmarks=rows.map(t=>tr([proof(t.tag+'-verdict.json',t.tag+' · '+(names[t.tag]??'Expérience')),t.finished,t.won,t.levels.join(' / '),fmt(t.steps),fmt(t.cpu)],t===a)).join('');
  const treatments=Object.entries(choices).map(([k,name])=>{
    const [l,r]=paired.results.totals.filter(t=>t.key===k);
    return tr([html(name),l.won+'/'+l.levels,fmt(l.paid),r.won+'/'+r.levels,fmt(r.paid)],k==='retained');
  }).join('');
  const [u,,v]=controls.results.totals;
  const clean=v=>v.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
  const head=current.split('\n').filter(x=>/^\| \[\d+\. /.test(x));
  assert.equal(head.length,6);
  const pilot=paired.trials.filter(t=>t.key==='retained'&&t.salt==='first');
  const future=get('U574c-reserved.json.gz').summary.active;
  const contact=contactEvidence(),publicCount=contact.publicCount;
  const phases=['Témoin du retrait','Veto corrigé','Suite vérifiée','Deux corrections','Mémoire et continuité','Désaccord aussi sur le trajet','Preuve de la destination','Sans exiger de crédit passé'];
  const substitutions=contact.repeated.concat(contact.goals).map((x,i)=>tr([phases[i],x.won+'/'+contact.levels,fmt(x.gestures),x.selected],x.won===contact.levels)).join('');
  const motions=['Repartir de zéro','Retrouver les marques','Transmettre aussi le mouvement','Privilégier la cible analogue'];
  const inheritance=contact.transfer.map((x,i)=>tr([motions[i],x.won+'/'+contact.levels,fmt(x.gestures),x.recognized],i===2)).join('');
  const captions=[
    observed+' modèles et '+activated+' principes appelés sur '+n,
    fmt(-get('U587z-comparison.json').effects.gestures.resumption)+' gestes économisés sur les 138 jeux avec la reprise',
    future.solved+' situations construites réussies sur '+future.situations,
    pilot.reduce((n,t)=>n+t.won,0)+' niveaux sur '+pilot.reduce((n,t)=>n+t.levels,0)+' sur deux jeux transformés',
    denial.saved+' gestes économisés sur '+denial.diverged+' des '+denial.paired+' parcours appariés',
    c.recovered+'/'+g.possible+' niveaux et '+c.completed+'/'+g.sample+' jeux de développement avec le raisonnement isolé'
  ];
  const chapters=head.map((s,i)=>{
    const [,title,detail,question]=s.split('|').map(x=>x.trim());
    const reference=title.match(/\((#[a-z0-9-]+)\)/)[1];
    return '<details><summary><span class="idx">0'+(i+1)+'</span><span>'+html(clean(title).slice(3))+'</span><span class="reading">'+html(captions[i])+'</span></summary><div class="detail"><p>'+html(clean(detail))+'</p><p>'+html(clean(question))+'</p>'+link('README.md'+reference,'Expérience et limites')+'</div></details>';
  }).join('');
  const status=(a.levels[1]||a.games[1]?'Édition écartée · ':'')+fmt(a.steps)+' gestes · '+a.undo+' annulations · '+a.reset+' réinitialisations · Niveaux gagnés / perdus face à U447z '+a.levels.join(' / ');
  const question='U596z · Le lecteur est disponible pour les '+fmt(f.trials)+' commandes ordinaires. Il ne relève pas de contraste pour '+fmt(f.unasked)+' d’entre elles. GSA ouvre '+fmt(f.asked)+' enquêtes. Il manque des exemples dans '+fmt(f.sparse)+' cas, des observations se contredisent dans '+f.ambiguous+' cas et les règles essayées laissent '+fmt(f.unexplained)+' situations sans explication.';
  const decisions='Sur '+fmt(f.models)+' prévisions, '+f.deferred+' sont différées, '+f.veto+' sont écartées, '+f.aligned+' confirment le geste envisagé et '+f.changed+' changent la commande. Sur les '+f.measured+' retours mesurables, '+f.correct+' prévisions sont justes contre '+f.last+' en reprenant le dernier effet. Le droit de choisir autrement coûte '+f.steps+' gestes et apporte '+f.gained+' niveau supplémentaire.';
  const suffix='Après une prévision démentie sur les 20 jeux de vérification, l’omission du geste conserve la victoire dans '+changed.omitWin+' suites sur '+changed.omit+' quand la scène change et '+unchanged.omitWin+' sur '+unchanged.omit+' quand elle reste identique. Les commandes suivantes sont fixées. Une scène identique peut masquer une préparation.';
  const source=readFileSync(new URL('./archetype-briefing.html',import.meta.url),'utf8');
  const model=development(),recent=developmentStatus(model);
  const rowsOfModels=model.lines.map(({id,label,native:n,views:v},i)=>tr([
    proof(id+'b-projects.json.gz',id+' · '+label),n.won+'/80',n.gained+' / '+n.lost,
    fmt(n.actions),fmt(n.developed),v?proof(id+'d-projects.json.gz',v.won+'/800'):'À vérifier'
  ],i===model.lines.length-1)).join('');
  const values={
    progression:html(recent.intro),models:rowsOfModels,
    pilotcomparisons:[
      ...model.pilots.map((r,i)=>({...r,id:i?'U644l':'U644k',mode:i?'privation de référence':'pilote intact de référence'})),
      ...model.checks
    ].map(({id,mode,won,commands})=>tr([proof(id+'-model.json.gz',id),
      html(mode),fmt(won)+'/80',fmt(commands)],false)).join(''),
    analysis:html(a.r.modelAdvice?
      'Dans le pilote partagé '+a.tag+', '+fmt(a.r.modelAdvice.absent)+' occasions sans lecture du modèle sur '+
      fmt(a.r.modelAdvice.observations)+', '+fmt(a.r.modelAdvice.limited)+' limitées par les ressources, '+
      fmt(a.r.modelAdvice.offers)+' propositions et '+fmt(a.r.modelAdvice.displaced)+' décisions remplacées.':
      'Mesures de mobilisation du modèle indisponibles sur cette édition.'),
    revision:a.tag+' · '+a.r.source.slice(0,9),
    date:new Date(a.r.recordedAt).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC',
    lead:'Les résultats natifs mesurent la résolution sans aide. Les essais de développement isolent les contributions des différentes méthodes.',
    metrics:meter('Jeux terminés',a.finished,138,fmt(100*a.finished/138)+' % du panel')+
      meter('Niveaux gagnés',a.won,931,fmt(100*a.won/931)+' % du panel')+
      meter('Nouvelles réussites',a.eligible,10,'Éligibles sur cette édition'),
    status,chapters,question,decisions,suffix,blind:benchmarks,views:treatments,axes:table,
    substitutions,inheritance,world:html(contact.code),
    compared:'Sur les dix départs de développement, les deux lecteurs divergent '+contact.comparison.certified.conflicts+
      ' fois. Rejouer leurs plans dans le monde du lecteur historique utilise '+fmt(contact.comparison.certified.projections)+
      ' transitions simulées. Les trois arbitrages donnent '+contact.comparison.certified.won+
      ' niveaux sur 80. Faire confiance à l’annonce d’achèvement économise '+
      (contact.comparison.certified.steps-contact.comparison.declared.steps)+' gestes sans débloquer de niveau. '+surfaceEvidence(),
    admission:'Sur les 40 jeux ouverts, le lecteur limité aux arrangements et aux reprises a formulé '+fmt(publicCount.proposed)+' propositions pour '+fmt(publicCount.selected)+' substitution. Avec la permission de sonder, '+contact.changed+' gestes changent et '+contact.loss+' niveaux sont perdus.',
    active:[contactUse(a.r.contactAdvice,a.r.contactInheritance),surfaceUse(a.r.surfaceAdvice)].filter(Boolean).join(' ')||
      'Le lecteur de contact n’a pas encore été mesuré sur cette édition.',
    transformed:'Sur les '+contact.views+' transformations de '+contact.code+', '+contact.adapted.won+' parcours terminés contre '+contact.prior.won+' auparavant, en '+fmt(contact.adapted.gestures)+' gestes contre '+fmt(contact.prior.gestures)+'. Les '+contact.remaining+' autres parcours transformés sont identiques.',
    controls:'Sur les neuf jeux de contrôle, le témoin et la nouvelle lecture ont les mêmes parcours. Ils gagnent '+u.won+'/'+u.levels+' niveaux avec la transformation complète et '+v.won+'/'+v.levels+' avec la transformation réduite. Ces jeux sont exclus des nouvelles réussites.',
    links:[link('README.md#avancement','Rapport du chantier'),link('README.md#qualifier-u623','Arbitrage partagé'),link('README.md#resultat-u624','Comparaison par retrait'),link('README.md#analogie-u625','Mémoire entre niveaux'),proof('U587z-comparison.json','Intégration de HT'),proof('U593j-paired.json.gz','Rejeux des deux palettes'),proof('U593k-controls.json.gz','Neuf contrôles'),proof('U594u-native.json.gz','Trajectoires de développement'),link('README.md#evaluation-u596','Les effets demandés par le plan'),link('README.md#evaluation-u599','Le coût de la révision locale'),link('README.md#utilite-u601','Le contrôle par omission'),link('README.md#sollicitation-u612','La suppléance à la demande'),link('README.md#experience-u613','La reprise de l’enquête'),link('README.md#reprise-u614','Conserver un sous-objectif'),link('README.md#contribution-u614','Décisions avec et sans suppléance'),link('README.md#effets-u616','Prévisions hors du déplacement'),link('README.md#continu-u617','Lecture continue et décision'),link('README.md#centre-u637','Reconnaître les destinations')].join('')
  };
  return source.replace(/\{\{([a-z]+)\}\}/g,(_,k)=>{assert(Object.hasOwn(values,k));return values[k]});
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const target=process.argv[2];assert(target?.endsWith('.html'));
  const result=briefing();
  if(existsSync(target))assert(readFileSync(target,'utf8').startsWith('<!doctype html>\n<!-- gsa-unified-brief-v1 -->'));
  writeFileSync(target,result);
  console.log(currentTags().at(-1),result.length);
}
