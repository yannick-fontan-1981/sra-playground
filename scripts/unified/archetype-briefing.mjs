// Offline, derived copy of the current section. Only the experiment
// commits and aggregate evidence files are linked. No data service.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {aggregate,render} from './archetype-progress.mjs';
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
const names={U587w:'Témoin',U587x:'Transport',U587y:'Reprise',U587z:'Transport et reprise',U591z:'Obligations',U592z:'Affectations',U593z:'Signes distincts',U594z:'Observation'};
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
  const stats=native.trials.at(-1).counts;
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
  const opened=pilot.find(t=>t.code==='RLAI');
  const future=get('U574c-reserved.json.gz').summary.active;
  const captions=[
    observed+' modèles et '+activated+' principes appelés sur '+n,
    fmt(-get('U587z-comparison.json').effects.gestures.resumption)+' gestes économisés sur les 138 jeux avec la reprise',
    future.solved+' situations construites réussies sur '+future.situations,
    pilot.reduce((n,t)=>n+t.won,0)+' niveaux sur '+pilot.reduce((n,t)=>n+t.levels,0)+' sur deux jeux transformés',
    opened.readings.retained+' retours à l’ouverture reconnus sur RLAI',
    controls.contrasts.filter(t=>!t.same).length+' écart de trajectoire sur '+controls.contrasts.length+' comparaisons de contrôle'
  ];
  const chapters=head.map((s,i)=>{
    const [,title,detail,question]=s.split('|').map(x=>x.trim());
    const reference=title.match(/\((#[a-z0-9-]+)\)/)[1];
    return '<details><summary><span class="idx">0'+(i+1)+'</span><span>'+html(clean(title).slice(3))+'</span><span class="reading">'+html(captions[i])+'</span></summary><div class="detail"><p>'+html(clean(detail))+'</p><p>'+html(clean(question))+'</p>'+link('README.md'+reference,'Expérience et limites')+'</div></details>';
  }).join('');
  const status=fmt(a.steps)+' gestes · '+a.undo+' annulations · '+a.reset+' réinitialisations · Niveaux gagnés / perdus face à U447z '+a.levels.join(' / ');
  const last=a.r.jointPurpose,fit=get('U595a-demand.json.gz').totals,roles=a.r.meaningAssignment;
  const question='Sur les 60 jeux de développement, la nouvelle perception a produit '+stats.distantSigns.parsed+' lectures possibles et enregistré '+stats.distantSigns.recorded+' transitions. Le calcul des affectations a été appelé '+stats.meaningAssignment.calls+' fois.'+
    (last?' Sur les 138 jeux, la recherche d’obligations communes compte '+last.started+(last.started>1?' enquêtes ouvertes':' enquête ouverte')+' et '+last.proposed+(last.proposed>1?' propositions.':' proposition.'):'')+
    (roles?' Le calcul des affectations a guidé '+roles.active+' geste(s), dont '+roles.verified+' avec succès immédiat prévu et vérifié.':'')+
    ' Sur les parcours connus, '+fmt(fit.tied)+' prévisions donnent lieu à un désaccord entre règles de même coût. '+fit.tiedFocus+' portent sur l’effet choisi par le plan. Un désaccord isolé ne démontre aucun besoin de changer de geste.';
  const source=readFileSync(new URL('./archetype-briefing.html',import.meta.url),'utf8');
  const values={
    revision:a.tag+' · '+a.r.source.slice(0,9),
    date:new Date(a.r.recordedAt).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC',
    lead:'Les résultats natifs mesurent la résolution sans aide. Les essais de développement isolent les contributions des différentes méthodes.',
    metrics:meter('Jeux terminés',a.finished,138,fmt(100*a.finished/138)+' % du panel')+
      meter('Niveaux gagnés',a.won,931,fmt(100*a.won/931)+' % du panel')+
      meter('Nouvelles réussites',a.eligible,10,'Éligibles sur cette édition'),
    status,chapters,question,blind:benchmarks,views:treatments,axes:table,
    controls:'Sur les neuf jeux de contrôle, le témoin et la nouvelle lecture ont les mêmes parcours. Ils gagnent '+u.won+'/'+u.levels+' niveaux avec la transformation complète et '+v.won+'/'+v.levels+' avec la transformation réduite. Ces jeux sont exclus des nouvelles réussites.',
    links:[link('README.md#avancement','Rapport du chantier'),proof('U587z-comparison.json','Intégration de HT'),proof('U593j-paired.json.gz','Rejeux des deux palettes'),proof('U593k-controls.json.gz','Neuf contrôles'),proof('U594u-native.json.gz','Trajectoires de développement'),link('README.md#questions-u595','Les effets demandés par le plan')].join('')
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
