import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {gzipSync,gunzipSync} from 'node:zlib';
import {questionGroups,familyCandidate} from './review-subsets.mjs';
import {corpus} from './expansion-coverage.mjs';

const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const root='docs/unified/',dist=root+'distillation/',evidence=root+'evidence/';
const json=p=>JSON.parse(read(p));
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const gz=p=>JSON.parse(gunzipSync(readFileSync(p)));
export const dimensions=['abstraction','substitution','quantification','reciprocity',
  'inversion','composition','decomposition','conditionality','temporality',
  'variability','controllability','scale','transposition','recursion'];

export function trace(){
  const files=readdirSync('tests/unified').filter(k=>/^expansion-[a-z-]+\.test\.mjs$/.test(k)).sort()
    .map(k=>'tests/unified/'+k);
  const dir=mkdtempSync(join(tmpdir(),'codex-hid-'));
  const results=[];
  try{
    execFileSync(process.execPath,['--import','./scripts/unified/codex-trace.mjs','--test','--test-concurrency=2',...files],{
      env:{...process.env,GSA_TEST_FUNCTIONS:dir},windowsHide:true,maxBuffer:32e6});
    for(const filename of readdirSync(dir)){
      assert.match(filename,/^\d+\.ndjson$/);
      for(const row of read(join(dir,filename)).trim().split('\n'))results.push(JSON.parse(row));
    }
  }finally{
    for(const filename of readdirSync(dir))if(/^\d+\.ndjson$/.test(filename))unlinkSync(join(dir,filename));
    rmdirSync(dir);
  }
  assert(results.length>0);
  return results.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
}

import {examine} from './widening-axes.mjs';
import {crosses} from './codex-crosses.mjs';

const labels=['Abstraction','Substitution','Quantification','Réciprocité',
  'Inversion','Composition','Décomposition','Conditionnalité','Temporalité',
  'Variabilité','Contrôlabilité','Échelle','Transposition','Récursivité'];

// A fingerprint removes the choice of unit, translation and order of
// presentation. It preserves slots, signs of differences, ratios and
// multiplicity. Grouping two response shapes is not a semantic claim.
function gcd(a,b){
  while(b)[a,b]=[b,a%b];
  return a;
}
function relative(values){
  const flat=values.flat(Infinity);
  assert(flat.length&&flat.every(Number.isSafeInteger));
  const zero=BigInt(flat[0]);
  const divisor=flat.reduce((g,v)=>gcd(g,BigInt(v)-zero),0n)||1n;
  const unit=divisor<0n?-divisor:divisor;
  const normalize=v=>Array.isArray(v)?v.map(normalize):String((BigInt(v)-zero)/unit);
  return normalize(values);
}
export function signature(options,normalize=true){
  assert(Array.isArray(options)&&options.length===2);
  return [options,options.toReversed()].map(pair=>JSON.stringify(normalize?relative(pair):pair)).sort()[0];
}

export function status(options,score){
  if(!options){assert.equal(score,null);return 'no-pair'}
  assert.equal(options.length,2);
  if(options.some(x=>x==null)){assert.equal(score,null);return 'unreadable'}
  if(JSON.stringify(options[0])===JSON.stringify(options[1])){
    assert.equal(score,null);return 'same';
  }
  assert.equal(score,true);
  return 'separated';
}

// Only count a counterexample to a named assumption at the scope actually
// tested. Lack of a witness does not establish the universal assumption.
const challenges={
  substitution:['Tout remplacement préserve la sortie.',d=>[d.substitution.changed+d.substitution.equivalent,d.substitution.changed]],
  reciprocity:['Toute permutation de deux rôles préserve le résultat.',d=>[d.reciprocity.invariant+d.reciprocity.asymmetric,d.reciprocity.asymmetric]],
  inversion:['Chaque effet admet une cause unique dans le domaine.',d=>[d.inversion.length,d.inversion.filter(q=>q.witnesses>1).length]],
  composition:['Une entrée alternative laisse la sortie du consommateur inchangée.',d=>{
    const v=d.composition.compatible.flatMap(t=>t.bridges).filter(b=>b.alternative!=null);
    return [v.length,v.filter(b=>b.sensitive).length];
  }],
  temporality:['Renverser la séquence ne change rien.',d=>{
    const v=d.temporality.reversed.filter(t=>t.value!=null);
    return [v.length,v.filter(t=>t.change).length];
  }],
  controllability:['À loi fixe le porteur ne peut jamais influer sur l’effet.',d=>{
    const m=d.controllability.matrix;
    const v=m[0].map((before,i)=>[before,m[1][i]]).filter(p=>p.every(t=>t!=null));
    return [v.length,v.filter(([a,b])=>JSON.stringify(a)!==JSON.stringify(b)).length];
  }]
};

export function initialExperiment(){
  const observations=new Map();
  const result=examine(undefined,(c,d,q,scores)=>{
    const tests={};
    for(const k of dimensions){
      const event={state:status(q[k],scores[k])};
      if(q[k])event.options=q[k];
      if(challenges[k]){
        const [trials,refuted]=challenges[k][1](d);
        assert(trials>=refuted&&refuted>=0);
        event.challenge={trials,refuted};
      }
      tests[k]=event;
    }
    assert(!observations.has(c.origin));
    observations.set(c.origin,{contract:c.contract,tests});
  });
  assert.equal(digest(result),digest(gz(evidence+'U238b-questions.json.gz')),'U238b changed');
  return observations;
}

// The assignments of axes are human-readable editorial judgments. Runtime
// traces prove that a named code path ran in this test, no more.
export function bind(pairs,reviews,traces){
  const known=new Set(pairs.map(p=>p.id)),tests=new Map();
  for(const t of traces){
    const m=/^(W\d{3}) ([MP]) · (.+)$/.exec(t.name);
    assert(m&&known.has(m[1]),'Unknown check '+t.name);
    const key=m[1]+m[2];
    assert(!tests.has(key),'Duplicate '+key);
    tests.set(key,t);
  }
  for(const id of Object.keys(reviews)){
    assert(known.has(id),'Unknown pair '+id);
    assert.deepEqual(Object.keys(reviews[id]).sort(),['M','P']);
  }
  const rows=pairs.map(t=>{
    const paths={};
    if(reviews[t.id])for(const side of ['M','P']){
      const k=t.id+side,review=reviews[t.id][side],test=tests.get(k);
      assert(test,'Unexercised '+k);
      tests.delete(k);
      const hits=test.methods.filter(value=>value.split('@')[0]===review.entry);
      assert.equal(hits.length,1,'Missing or ambiguous call '+k+' '+review.entry);
      assert(review.axes.length&&review.axes.every(a=>dimensions.includes(a)));
      assert.equal(new Set(review.axes).size,review.axes.length);
      paths[side]={axes:review.axes,call:hits[0],test:test.name};
    }
    return {...t,paths};
  });
  assert.equal(tests.size,0,'Unclassified '+[...tests.keys()].slice(0,5));
  return rows;
}

export function summarize(rows,matrices){
  const stats={};
  for(const [i,k] of dimensions.entries()){
    const seen=rows.filter(r=>r.initial),measure=r=>r.symbolic.tests[k];
    const separated=seen.filter(r=>measure(r).state==='separated');
    const count=state=>seen.filter(r=>measure(r).state===state).length;
    const exact=new Set(),relative=new Set(),contracts=new Set();
    for(const t of separated){
      const options=measure(t).options;
      exact.add(signature(options,false));relative.add(signature(options));
      contracts.add(JSON.stringify([t.symbolic.contract,signature(options)]));
    }
    const has=(r,side)=>r.paths[side]?.axes.includes(k);
    const m=rows.filter(r=>has(r,'M')),p=rows.filter(r=>has(r,'P')),both=m.filter(r=>has(r,'P'));
    const challenge=challenges[k]&&seen.map(r=>measure(r).challenge);
    const crossings=matrices.filter(t=>t.axes.includes(k));
    stats[k]={label:labels[i],initial:seen.length,separated:separated.length,
      exact:exact.size,shapes:relative.size,typedShapes:contracts.size,
      same:count('same'),unreadable:count('unreadable'),noPair:count('no-pair'),
      beyondInitial:rows.length-seen.length,
      challenge:challenge?{claim:challenges[k][0],pairsTested:challenge.filter(c=>c.trials).length,
        pairsRefuted:challenge.filter(c=>c.refuted).length,tests:challenge.reduce((a,c)=>a+c.trials,0),
        counterexamples:challenge.reduce((a,c)=>a+c.refuted,0)}:null,
      model:m.length,principle:p.length,both:both.length,unindexed:rows.length-m.length-p.length+both.length,
      fixtureCrosses:crossings.filter(x=>x.kind==='fixture').map(x=>x.key),
      gameCrosses:crossings.filter(x=>x.kind==='admitted-game').map(x=>x.key),blindContribution:null};
    const s=stats[k];assert.equal(s.separated+s.same+s.unreadable+s.noPair,s.initial);
  }
  return stats;
}

export function overlaps(rows){
  const result=[];
  for(const [i,a] of dimensions.entries())for(const b of dimensions.slice(i+1)){
    const joint=rows.filter(t=>t.initial&&[a,b].every(k=>t.symbolic.tests[k].state==='separated'));
    const shared=joint.filter(t=>signature(t.symbolic.tests[a].options)===signature(t.symbolic.tests[b].options));
    result.push({a,b,joint:joint.length,sameShape:shared.length});
  }
  return result;
}
function history(tags){
  const arm=tag=>{
    assert.match(tag,/^U\d+[a-z]*$/);
    const v=json(evidence+tag+'-verdict.json');
    const {policy,source,footprint,totals,lostGames,lostLevels}=v;
    assert.equal(v.examined,totals.games);
    assert(v.replay.length);
    return {tag,policy,source,footprint,totals,lostGames,lostLevels,newGames:v.candidates.length,
      additions:v.enrolled.length,trajectory:v.trajectory,cohort:v.reference,manifest:v.code?.manifest,history:v.prior,
      ...v.families&&{families:v.families}};
  };
  return tags.map(arm);
}
export function report(tags,receipts=trace()){
  const cases=initialExperiment();
  const rows=bind(corpus(),json(dist+'codex-questions.json'),receipts);
  assert.equal(rows.filter(r=>r.initial).length,cases.size);
  for(const row of rows){
    assert.equal(cases.has(row.origin),row.initial);
    if(row.initial)row.symbolic=cases.get(row.origin);
  }
  const matrices=crosses();
  assert.equal(new Set(matrices.map(t=>t.key)).size,matrices.length);
  for(const t of matrices){
    assert(t.ids.length&&t.ids.every(k=>rows.some(r=>r.id===k)));
    assert.equal(new Set(t.axes).size,2);
    assert(t.axes.every(k=>dimensions.includes(k)));
  }
  const angles=summarize(rows,matrices);
  return {schema:1,scope:'Offline review, finite contrasts and explicit crossed experiments. No estimate of total generality.',
    cards:rows.length,pairedTests:rows.filter(r=>r.paths.M&&r.paths.P).length,
    initialPaired:rows.filter(r=>r.initial&&r.paths.M&&r.paths.P).length,
    initialSize:cases.size,angles,overlaps:overlaps(rows),matrices,panels:history(tags),rows};
}
const start='<!-- codex-questions -->',stop='<!-- /codex-questions -->';
// Keep the same candidate, test baseline and instrumented twin as the
// standalone report. An unattributed function call proves no decision.
export function qualification(rows,initial,angles){
  if(!rows.some(t=>t.tag==='U313z'))return [];
  const {base,last,meter}=familyCandidate(rows);
  if(!last)return [];
  const badge=t=>'['+t.tag+'](evidence/'+t.tag+'-verdict.json)';
  const ratio=(n,d)=>n+' / '+d;
  const pct=(n,d)=>d?ratio(n,d)+' ('+(100*n/d).toFixed(1).replace('.',',')+' %)':'—';
  const score=t=>ratio(t.totals.finished,t.totals.games)+' jeux, '+ratio(t.totals.won,t.totals.levels)+' niveaux et '+
    t.totals.gestures+' gestes';
  const losses=last.lostGames||last.lostLevels?'Le pilote perd '+last.lostGames+' jeu'+(last.lostGames>1?'x':'')+
    ' et '+last.lostLevels+' niveau'+(last.lostLevels>1?'x':'')+'.':'Aucune perte de jeu ou de niveau.';
  const enrollment=last.additions?last.additions+' nouvelle'+(last.additions>1?'s admissions.':' admission.'):'Aucune nouvelle admission.';
  const lines=['**Candidat intégral '+badge(last)+'** · '+score(last)+'. Référence '+badge(base)+' avec '+score(base)+
    '. '+losses+' '+enrollment,''];
  if(!meter)return lines.concat('L’activité des fonctions sur cette version reste à contrôler. Les résultats des variantes antérieures sont archivés ci-dessous.','');
  const f=meter.families,h=f.initial;
  assert.equal(f.panel,last.totals.games);assert.equal(f.actions,last.totals.gestures);
  assert.equal(h.pairs,initial.size);
  assert.equal(meter.totals.finished,last.totals.finished);assert.equal(meter.totals.won,last.totals.won);
  assert.equal(meter.totals.gestures,last.totals.gestures);
  lines.push('**Appels observés sur '+badge(meter)+'** · Les empreintes des scores et des gestes sont identiques à celles du candidat sans compteur sur la même version. Sur les '+initial.size+' familles historiques, '+
    pct(h.model,h.pairs)+' ont un appel côté modèle et '+pct(h.principle,h.pairs)+' côté principe. Les deux sont présents dans '+
    h.both+' familles sur le panel. Pour '+h.twoAddressesDecision+' familles, deux fonctions distinctes sont appelées avant un même geste. Un appel ne démontre pas que la fonction a changé le geste.','');
  if(!f.sidesByAxis)return lines;
  lines.push('<details><summary>Quelles fonctions reliées aux 14 questions ont été appelées en jeu ?</summary>','',
    'Le dénominateur compte les familles dont l’essai porte explicitement sur la question. Le numérateur compte celles dont la fonction a été appelée au moins une fois sur le panel. Une fonction peut servir plusieurs questions. Un appel ne précise pas la question effectivement traitée. Les cent variations par question correspondent à un autre relevé.','',
    '| Question | Modèles appelés / reliés | Principes appelés / reliés | Deux fonctions distinctes avant un même geste / familles reliées des deux côtés |',
    '|---|---:|---:|---:|');
  for(const {axis,model,principle,both}of initial.results){
    const {M,P}=f.sidesByAxis[axis],a=f.byAxis[axis];
    assert.equal(M.contracts,model);assert.equal(P.contracts,principle);assert.equal(a.pairs,both);
    for(const [n,d]of [[M.called,model],[P.called,principle],[a.twoAddressesDecision,both]])
      assert(Number.isSafeInteger(n)&&n>=0&&n<=d);
    lines.push('| '+[angles[axis].label,pct(M.called,model),pct(P.called,principle),pct(a.twoAddressesDecision,both)].join(' | ')+' |');
  }
  lines.push('','</details>','');
  return lines;
}
export function table(snapshot,name){
  const {initialSize,pairedTests,initialPaired,cards,angles,matrices,panels}=snapshot;
  const rows=Object.values(angles);
  const {initial,extra}=questionGroups(snapshot.rows,dimensions);
  assert.equal(initial.size,initialSize);assert.equal(extra.size,cards-initialSize);
  for(const [i,t]of rows.entries())for(const side of ['model','principle','both'])
    assert.equal(t[side],initial.results[i][side]+extra.results[i][side]);
  const total=k=>rows.reduce((a,r)=>a+r[k],0);
  const joint=snapshot.overlaps.find(t=>t.a==='abstraction'&&t.b==='transposition');
  const matrixCount=matrices.filter(t=>t.kind==='fixture').length;
  const bySide=t=>[t.model,t.principle,t.both].join(' / ');
  const lines=[
    start,'<a id="questions-codex"></a>','## Suivi ouvert de l’élargissement côté Codex','',
    '**Aucune proportion de la généralité totale n’est connue.** On peut rouvrir un couple, le combiner à d’autres ou ajouter une dimension. Les inventaires et expériences bornés ci-dessous ont chacun leur unité. Leur épuisement ne clôt pas la recherche.','',
    '**Registre '+name+'** · [Détail des réponses, croisements et fonctions exercées](evidence/'+name+'-questions.json.gz) · [Attributions relues](distillation/codex-questions.json) · [Formulation des quatorze questions](#elargissement)','',
    ...qualification(panels,initial,angles),
    'Sur les '+initialSize+' couples historiques, '+total('separated')+' contrastes sont séparés, '+total('same')+' aboutissent à une égalité, '+total('unreadable')+' sont illisibles et '+total('noPair')+' n’ont pas deux réponses à comparer. Les '+(cards-initialSize)+' ajouts ultérieurs n’ont pas participé à cette expérience. Le suivi du code porte sur '+cards+' couples. Pour '+pairedTests+' d’entre eux, dont '+initialPaired+' historiques, les deux tests ont exercé leur fonction annoncée.','',
    'Parmi les '+initial.possible+' liens possibles avec une question de ce registre, '+initial.model+' sont documentés côté modèle et '+initial.principle+' côté principe. Les deux côtés traitent la même question dans '+initial.both+' cas. Ces liens comptent des questions traitées explicitement dans les essais du code. Les '+extra.size+' familles ajoutées sont isolées dans leur propre colonne.','',
    '| Question | Contrastes | Formes | Égaux | Sans paire | Réfutations / couples éprouvés | M / P / les deux sur '+initial.size+' | M / P / les deux sur '+extra.size+' | Croisements simulés / en jeu |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...rows.map((t,i)=>'| '+[t.label,t.separated,t.shapes,t.same,t.noPair,
      t.challenge?t.challenge.pairsRefuted+' / '+t.challenge.pairsTested:'—',bySide(initial.results[i]),bySide(extra.results[i]),
      t.fixtureCrosses.length+' / '+t.gameCrosses.length].join(' | ')+' |'),'',
    'Une forme désigne les deux vecteurs de sortie, à translation, unité positive et permutation des deux propositions près. Des explications différentes peuvent partager une forme. Pour '+joint.sameShape+' des '+joint.joint+' couples comparables, abstraction et transposition ont produit la même forme. Ne pas additionner les questions pour compter des inventions.','',
    'M et P indiquent respectivement modèle et principe. Les axes sont attribués à la lecture du test. Une trace V8 confirme l’appel de la fonction. Un essai peut concerner deux questions. Un tiret indique une réfutation non chiffrée. Une réponse égale ne prouve aucune invariance générale.','',
    '<details><summary>Hypothèses mises en défaut et expériences croisées</summary>','',
    ...rows.filter(t=>t.challenge).map(t=>'- **'+t.label+'** — « '+t.challenge.claim+' » '+t.challenge.counterexamples+' contre-exemples sur '+t.challenge.tests+' essais interprétables. Un même couple peut en produire plusieurs.'),'',
    'Les '+matrixCount+' expériences construites dans [le banc de croisements](../../scripts/unified/codex-crosses.mjs) éprouvent aussi une modification des conditions de validité. Le score est binaire. Pour M0R0, déjà admis et étudié ouvertement, le score est le nombre de niveaux franchis. Les colonnes suivent l’ordre socle, A, B, A et B.','',
    '| Expérience | A | B | Résultats | Interaction | Contre-épreuve |','|---|---|---|---|---:|---|',
    ...matrices.map(t=>'| '+[t.kind==='fixture'?t.ids.join(', '):'[M0R0](evidence/'+t.artifact+')',t.a,t.b,t.observed.join(' / '),t.interaction,
      t.control?t.decoy+' → '+t.control.join(' / '):'étude ouverte'].join(' | ')+' |'),
    '','</details>','',
    '**Évaluation native masquée.** Les pertes sont mesurées face à la référence historique de l’examinateur. Les résultats agrégés ne permettent pas d’attribuer un gain ou une perte à une question précise.','',
    '| Vague | Jeux | Niveaux | Gestes | Pertes jeux / niveaux | Nouveaux |','|---|---:|---:|---:|---:|---:|',
    ...panels.map(t=>'| '+['['+t.tag+'](evidence/'+t.tag+'-verdict.json)',t.totals.finished+' / '+t.totals.games,t.totals.won+' / '+t.totals.levels,t.totals.gestures,t.lostGames+' / '+t.lostLevels,t.newGames].join(' | ')+' |'),'',
    'Depuis la racine, `node scripts/unified/codex-review.mjs --pair '+name+' W016` lit un dossier, `--check '+name+'` rejoue les tests à la révision du registre. Pour une nouvelle vague, conserver les anciens relevés, ajouter les axes justifiés, puis lancer `--save Uxxx U264z …` avec les verdicts à comparer.','',
    stop];
  return lines.join('\n');
}
export function page(section){
  const content=read(root+'README.md');
  if(content.includes(start)){
    assert.equal(content.split(start).length,2);
    assert.equal(content.split(stop).length,2);
    return content.slice(0,content.indexOf(start))+section+content.slice(content.indexOf(stop)+stop.length);
  }
  const position=content.indexOf('**Élargissement à l’aveugle.');
  assert(position>0);
  return content.slice(0,position)+section+'\n\n## Repères de lecture\n\n'+content.slice(position);
}
if(import.meta.main){
  const [mode,name,...tags]=process.argv.slice(2);
  assert.match(name,/^U\d+[a-z]*$/);
  const path=evidence+name+'-questions.json.gz';
  if(mode==='--pair'){
    const item=gz(path).rows.find(r=>r.id===tags[0]);assert(item);console.log(JSON.stringify(item,null,2));
  }else{
    assert(['--save','--check'].includes(mode));
    const archived=mode==='--check'?gz(path):null;
    if(!archived)assert(tags.length>0);
    const data=report(archived?archived.panels.map(t=>t.tag):tags);
    const result=page(table(data,name));
    if(archived){
      assert.equal(digest(data),digest(archived),'Stale evidence');
      assert.equal(result,read(root+'README.md'),'Stale table');
    }else{
      writeFileSync(path,gzipSync(JSON.stringify(data)),{flag:'wx'});
      writeFileSync(root+'README.md',result);
    }
    console.log({cards:data.cards,paired:data.pairedTests,initial:data.initialPaired,
      axes:Object.keys(data.angles).length,matrices:data.matrices.length,digest:digest(data)});
  }
}
