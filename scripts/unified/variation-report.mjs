// Standalone, offline development report. No external service, no
// publication and no writing to the autonomous agent's memory.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {reviewExceptions} from './variation-exceptions.mjs';
import {questionGroups,contrasts,interactions,familyCandidate,compareUnitSteps} from './review-subsets.mjs';
import {archivedSubjects,questions,patterns,lawTest} from './variation-book.mjs';
import {transportOutcome} from '../../src/gsa/factors/relation-transport.mjs';
import {prepareIntervention} from '../../src/gsa/factors/variation-interventions.mjs';
import {review as codingReview,slim} from './variation-coding.mjs';
import {census} from './directed-census.mjs';
import {catalogue,shortlist} from './variation-selection.mjs';
import {axes,criteria} from './variation-book.mjs';
import {requirements} from './variation-feasibility.mjs';
import {decode} from './variation-richness.mjs';
import {describeFrames} from '../../src/gsa/factors/contrast-frames.mjs';
import {linkedExperiment,measureCorrespondence} from '../../src/gsa/factors/linked-experiments.mjs';

const here=name=>readFileSync(new URL('./variation-report/'+name,import.meta.url),'utf8').replaceAll('\r\n','\n');
const evidence=(tag,kind='verdict')=>{
  const path='docs/unified/evidence/'+tag+'-'+kind+'.json';
  return JSON.parse(kind==='verdict'?readFileSync(path,'utf8'):gunzipSync(readFileSync(path+'.gz')));
};
// Attach the most recent reviewed snapshot, never infer a relationship
// from a title, a proposed variation or a game's outcome. The trace is
// anchored to a test of a family, not to any of its future experiments.
export function scopeOf(book,pinned){
  const reference=readFileSync('docs/unified/README.md','utf8').match(/\*\*Registre (U\d+[a-z]*)\*\*.*?questions\.json\.gz/);
  if(!reference)throw Error('Missing review reference');
  const tag=pinned??reference[1],review=evidence(tag,'questions');
  const checks=JSON.parse(readFileSync('docs/unified/evidence/'+tag+'-expansion.json','utf8'));
  const byId=new Map(checks.checked.map(t=>[t.id,t]));
  if(review.cards!==book.length||checks.total.both!==review.pairedTests||
      byId.size!==review.pairedTests||review.rows.length!==book.length)
    throw Error('Inconsistent code review');
  const rows=book.map(({id,origin},i)=>{
    const detail=review.rows[i],row=byId.get(id);
    if(detail.id!==id||detail.origin!==origin)throw Error('Wrong review order');
    if(!row){
      if(Object.keys(detail.paths).length)throw Error('Undocumented check');
      return null;
    }
    if(row.contract!==detail.contract||row.origin!==origin)throw Error('Contract changed');
    const sides={};
    for(const side of ['M','P']){
      const path=detail.paths[side];
      if(!path?.call||path.test!==id+' '+side+' · '+row[side].check||
        !path.axes.length||path.axes.some(t=>!axes.includes(t)))throw Error('Untraced angle');
      sides[side]={method:path.call,test:row[side].check,file:row[side].file,
        questions:path.axes.map(t=>axes.indexOf(t))};
    }
    return sides;
  });
  return {tag,rows,groups:questionGroups(review.rows,axes),initial:review.initialPaired,both:review.pairedTests,
    panels:review.panels.map(t=>t.tag)};
}
export function anchored(selection,rows){
  const counts=[0,0,0],both=[],totals=axes.map(()=>[0,0]);
  for(const row of rows)if(row)for(const [i,part]of [row.M,row.P].entries())
    for(const k of part.questions)totals[k][i]++;
  for(const t of selection.blocks){
    const a=rows[t.w]?.[t.role[0]],b=rows[t.z]?.[t.role[1]];
    counts[Number(!!a)+Number(!!b)]+=t.codes.length;
    if(!a||!b)continue;
    for(const [j,c]of t.codes.entries()){
      const first=Math.floor(c/140000),second=Math.floor(c%1400/100);
      if(a.questions.includes(first)&&b.questions.includes(second))both.push(t.start+j);
    }
  }
  return {counts,both,totals};
}
// Only aggregate comparisons. Equal totals can hide different scores or
// different moves. A metered session is paired with the same policy and
// module manifest; it is never another independent replication.
export function usage(v){
  const u=v.families?.initial;
  if(!u)return;
  const parts=[u.both,u.model-u.both,u.principle-u.both,u.pairs-u.model-u.principle+u.both];
  if(!parts.every(n=>Number.isSafeInteger(n)&&n>=0)||
     !(u.pairs>=u.both&&u.both>=u.sameGame&&u.sameGame>=u.together&&
       u.together>=u.twoAddressesTogether&&u.twoAddressesTogether>=u.twoAddressesDecision&&
       u.twoAddressesTogether>=u.unsharedTogether&&u.unshared>=u.unsharedTogether))
    throw Error('Inconsistent family coverage');
  return parts;
}
export function pairedVerdicts(rows,baseline){
  const ref=rows.find(v=>v.tag===baseline);
  if(!ref)throw Error('Missing native baseline');
  const fingerprints=t=>[t.trajectory,t.footprint,t.manifest].every(k=>/^[a-f0-9]{64}$/.test(k));
  if(!rows.every(t=>fingerprints(t)&&t.totals.games===ref.totals.games&&t.totals.levels===ref.totals.levels&&
    t.cohort&&t.cohort===ref.cohort&&t.history))throw Error('Incomparable masked populations');
  if(new Set(rows.map(t=>t.tag)).size!==rows.length)throw Error('Duplicate verdict');
  return rows.map(v=>{
    const t=rows.find(t=>!t.families&&v.families&&t.policy===v.policy&&t.manifest===v.manifest&&t.history===v.history);
    const scores=v.footprint===ref.footprint,moves=v.trajectory===ref.trajectory;
    if(scores&&(v.totals.finished!==ref.totals.finished||v.totals.won!==ref.totals.won)||
       moves&&v.totals.gestures!==ref.totals.gestures)throw Error('Fingerprints disagree with totals');
    return {tag:v.tag,...v.families&&{parts:usage(v)},scores,moves,sameHistory:v.history===ref.history,...t&&{control:t.tag,
      identical:t.trajectory===v.trajectory&&t.footprint===v.footprint}};
  });
}

// Fixed completed checkpoints, without single-mechanism controls or
// instrumented runs. Never choose the best score after looking at it.
export function headline(review,native){
  const {base,last,meter}=familyCandidate(native);
  const n=review.groups.initial.size;
  const bindings=review.rows.slice(0,n);
  const count=k=>bindings.filter(r=>r?.[k]?.test&&r[k].method).length;
  const models=count('M'),principles=count('P');
  if(!base||bindings.length!==n||Math.min(models,principles)<review.initial)
    throw Error('Incomplete headline evidence');
  const result={n,models,principles};
  if(!last)return result;
  return {...result,tag:last.tag,base:base.tag,meter:meter?.tag??null};
}

// Counts at the final width are full-sample counts, not 20 independent
// replications. At smaller widths the balanced subsamples are averaged.
export function forecastSizes(t){
  const native=decode(t.curve),order=t.analogyOrder;
  const full=native.at(-1);
  if(full.width!==100||!order||!native.every(s=>s.pairs===order.measured&&s.newCases===order.novel&&
      s.covered>=0&&s.covered<=s.pairs&&s.first>=0&&s.first<=s.pairs&&s.newCovered>=0&&s.newCovered<=s.newCases&&
      s.newFirst>=0&&s.newFirst<=s.newCases)||
      ![full.newCases,full.newCovered,full.newFirst,full.covered,full.first,order.right,order.newRight,order.simple].every(k=>Number.isSafeInteger(k)&&k>=0)||
      order.right>full.pairs||order.newRight>order.right||order.newRight>full.newCases||order.simple>full.pairs)
    throw Error('Incoherent forecast size controls');
  // If no ranking exists, the policy may fall back to a simple guess.
  // Only decompose first place into hits and misses when all were ranked.
  const ranked=full.supported===full.pairs;
  if(ranked&&(full.newCovered<full.newFirst||full.covered<full.first))throw Error('Unreachable first place');
  return {native,ranked,right:order.right,baseline:order.simple,firstNovel:order.newRight};
}
export function checkedPartial(t){
  if(!t.partialUnits)return;
  const counts=checkedUnits(t),p=t.partialUnits;
  const fields=['proposed','compared','marked','ambiguous','recovered','overturned'];
  if(!counts||!fields.every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)||
     p.proposed>counts.proposals||p.compared>counts.compared||
     p.marked+p.ambiguous>p.compared||p.recovered+p.overturned>p.compared)
    throw Error('Inconsistent partial unit comparison');
  return Object.fromEntries(fields.map(k=>[k,p[k]]));
}
export function checkedUnits(t){
  if(!t.unitChecks)return;
  const u=t.unitChecks;
  const keys='inspections splits unresolved revised marked calibrated refuted proposals selected accepted failed compared recovered overturned witnessed acquired contradicted invalidated credit'.split(' ');
  if(!keys.every(k=>Number.isSafeInteger(u[k])&&u[k]>=0)||
     u.selected!==u.accepted+u.failed||u.selected>u.proposals||u.selected>t.totals.gestures||
     u.recovered+u.overturned>u.compared||u.compared>u.selected||
     u.splits>u.inspections||u.revised>u.inspections||u.unresolved>u.splits||
     u.marked+u.calibrated>u.inspections||u.witnessed>u.accepted||
     u.acquired+u.contradicted>u.witnessed||u.credit>u.selected)
    throw Error('Inconsistent register comparison');
  return Object.fromEntries(keys.map(k=>[k,u[k]]));
}

export function checkMeter(v,review){
  if(!v.families)return;
  const data=v.families,{initial,extra}=review.groups;
  if(data.panel!==v.examined||data.panel!==v.totals.games||data.actions!==v.totals.gestures||
    data.initial.pairs!==initial.size||data.extra.pairs!==extra.size)throw Error('Incomplete panel counter');
  const functions=new Set(review.rows.flatMap(t=>[t.M.method,t.P.method].map(s=>s.split('@')[0])));
  const hash=createHash('sha256').update(JSON.stringify([...functions].sort())).digest('hex');
  if(data.schema!==hash)throw Error('Different function register');
  for(const {axis,model,principle,both}of initial.results){
    const sides=data.sidesByAxis?.[axis];
    if(data.byAxis[axis]?.pairs!==both||data.sidesByAxis&&(sides?.M.contracts!==model||sides?.P.contracts!==principle))
      throw Error('Different question counts');
  }
}
function joinedTrials(book,ideas,review){
  const {panels}=review;
  const batch=evidence('U295a','bindings');
  const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
  if(batch.source!==hash(book.map(t=>[t.id,t.contract,t.samples,t.expected]))||
    batch.ideaDigest!==hash(ideas))throw Error('Changed intervention or model');
  const order=evidence('U294a','ordering');
  const links=Object.fromEntries(book.map(t=>{
    const r=batch.rows[t.id];
    if(r.counts.pairs!==ideas.length)throw Error('Incomplete interventions');
    const samples=r.evidence.map(u=>{
      const outputs=t.expected.map(v=>transportOutcome(t.contract.formula,v,u.n));
      if(u.on.length!==ideas.length||u.off.length!==ideas.length||
        /[^A-O]/.test(u.on+u.off))throw Error('Incomplete evidence');
      return {...u,outputs};
    });
    return [t.id,{...r,evidence:samples}];
  }));
  const interventions=Object.fromEntries(ideas.map(p=>[p.id,batch.scales.map(size=>
    prepareIntervention(p.key,Number(p.id.slice(4)),{size}).readings.map(t=>[t.value,t.actual]))]));
  const start=panels.indexOf('U277z');
  if(start<0)throw Error('Missing trial baseline');
  const native=panels.slice(start).map(tag=>{
    const t=evidence(tag);
    checkMeter(t,review);
    return {tag,...t.unitChecks&&{units:checkedUnits(t)},...t.partialUnits&&{partial:checkedPartial(t)},totals:t.totals,policy:t.policy,lostGames:t.lostGames,lostLevels:t.lostLevels,
      additions:t.enrolled.length,source:t.source,cohort:t.reference,history:t.prior,cost:t.cost,manifest:t.code.manifest,footprint:t.footprint,
      ...t.families&&{families:t.families},trajectory:t.trajectory??null,paired:t.paired??null,effort:t.jointEffort??null,needs:t.needs??null,...t.pulse&&{pulse:t.pulse},
      ...t.likeness&&{likeness:t.likeness,projections:t.projections},
      ...t.analogyOrder&&{ordering:t.analogyOrder},...t.signalTests&&{signals:t.signalTests},...t.activity&&{activity:t.activity},...t.extrapolations&&{outcomes:t.extrapolations}};
  });
  return {links,order,interventions,scales:batch.scales,all:batch.all,primary:batch.primary,
    byQuestion:batch.byQuestion,adversarial:batch.adversarial,native,
    headline:headline(review,native),unitSteps:compareUnitSteps(native),contrasts:contrasts(native),interactions:interactions(native),comparison:pairedVerdicts(native.slice(native.findIndex(t=>t.tag==='U313z')),'U313z')};
}
function groundDisplay(result){
  const {rows,results}=result;
  return results.summary.map(({code,cells,combined})=>({code,combined,trials:cells.map(item=>{
    const row=rows.find(r=>r.code===code&&r.policy===item.policy);
    if(!row||item.count!==row.steps.length||item.won!==row.run.won)throw Error('Inconsistent control');
    return {...item,source:row.source,
      steps:row.steps.map(({level,action,point,after})=>({level,action,...point!=null&&{point},after})),decisions:row.decisions};
  })}));
}
export function routeTable(review,tag){
  const result=JSON.parse(readFileSync('docs/unified/evidence/'+tag+'-routes.json','utf8'));
  const expected=new Set(review.rows.filter(Boolean).flatMap(t=>[t.M.method,t.P.method].map(s=>s.split('@')[0])));
  if(result.functions!==expected.size||result.reachable!==result.functions||result.pairsMissing.length||
     result.entries.length!==expected.size)throw Error('Incomplete reference table');
  for(const item of result.entries)if(!expected.delete(item.fn)||item.path?.at(-1)!==(item.container??item.fn)||
    !['factors/agent#agent','factors/agent#configuration'].includes(item.path[0]))throw Error('Mismatched path');
  return {tag,entries:result.entries};
}
export function packet(){
  // The dashboard joins specific frozen meter and decision campaigns.
  // Do not silently treat a newly admitted card as part of those runs.
  const edition='U344a';
  const book=archivedSubjects(evidence(edition,'questions').rows.map(t=>t.id));
  const ideas=patterns();
  const bindings=book.map(r=>({id:r.id,origin:r.origin,initial:r.initial,
    title:r.description,m:r.model,p:r.principle,c:r.context,contract:r.contract,
    witness:r.source.test??r.source.alternative,source:r.source.refs.map(t=>t.files)}));
  const {rows,nodes,stats}=census(book);
  const spans=Object.fromEntries(axes.map((axis,i)=>[i,ideas.filter(t=>t.axis===i)]));
  const fields=axes.filter((t,i)=>spans[i].length);
  const structures=Object.fromEntries([...new Set(ideas.map(t=>t.bits))].map(k=>[k,lawTest(k)]));
  const review=scopeOf(book,edition);
  const releases=review.panels.map(tag=>{
    const {source,policy,totals,lostLevels,lostGames,candidates}=evidence(tag);
    return {tag,source,policy,...totals,lostGames,lostLevels,new:candidates.length};
  });
  const selection=shortlist({catalog:catalogue({book,ideas})});
  const anchors=anchored(selection,review.rows);
  const checked=codingReview(undefined,ideas);
  const coding=slim(checked),exceptions=reviewExceptions(checked);
  const priority=evidence('U296a','priorities');
  if(priority.rows.length!==100||priority.rows.some(r=>r.results.length!==7||!selection.blocks.some(t=>
    t.w===r.w&&t.z===r.z&&t.role===r.role&&r.i>=t.start&&t.codes[r.i-t.start]===1400*r.a+r.b)))throw Error('Invalid priority selection');
  const experiments=evidence('U297a','experiments');
  if(experiments.rows.length!==priority.rows.length||experiments.rows.some((t,j)=>
    t.id!==priority.rows[j].id||t.results.length!==7||t.results.some(r=>r.forecasts.length!==4)))
      throw Error('Missing counterexample');
  const conditioned=evidence('U298a','conditioned');
  const trials=new Map(conditioned.rows.map(t=>[t.system+'/'+t.n,t.trials]));
  for(const row of experiments.rows)for(const t of row.results){
    const points=trials.get(row.system+'/'+t.n);
    if(!points||points.length!==4||points.some((p,i)=>p.active.actual!==t.rows[i].actual||
      p.frozen.actual!==t.fixed[i]))throw Error('Mismatched upstream proof');
    t.checks=points;
  }
  const signals={active:conditioned.active,frozen:conditioned.frozen};
  const joined=joinedTrials(book,ideas,review);
  const exposure=joined.headline.tag??'U305z';
  const sizes=forecastSizes(evidence(exposure));
  const {curve,classes}=evidence('U305a','richness');
  const frames={lab:evidence('U309a','frames').results,native:describeFrames(evidence('U309z').frameSeries)};
  const diversity={frames,bounds:evidence('U314a','ambiguity'),neighbors:evidence('U314a','neighbors'),curve,exposure,...sizes,projections:classes.length,largest:Math.max(...classes.map(t=>t.length)),items:classes.flat().length,
    groups:Object.fromEntries(classes.flatMap((t,i)=>t.map(k=>[k,i]))),classes};
  const routeEvidence=evidence('U308b','cooperation').results;
  const data={edits:JSON.parse(readFileSync('docs/unified/evidence/U340a-dialogues.json','utf8')),exceptions,references:routeTable(review,'U340a'),diversity,routeEvidence,grounding:groundDisplay(evidence('U305b','grounded')),bindings,coding,priority,experiments,signals,joined,review,anchors,criteria:criteria(ideas),questions,variants:spans,structures,fields,stats,nodes,rows,releases,selection,guards:requirements(selection.transmission)};
  const files=['report.html','report.css','report.js','selection.js','couplings.js','priorities.js','experiments.js'].map(here);
  const checks=[linkedExperiment,measureCorrespondence].map(f=>f.toString().replaceAll('\r\n','\n'));
  const version=createHash('sha256').update(JSON.stringify([data,files,checks])).digest('hex').slice(0,12);
  return {...data,version};
}
export function render(data=packet()){
  const inline=JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
  return here('report.html').replace('/*sheet*/',()=>here('report.css'))
    .replace('/*records*/',()=>inline).replace('/*logic*/',()=>here('report.js').replace('/*couplings*/',()=>here('couplings.js')+'\n'+here('priorities.js')+'\n'+here('experiments.js')).replace('/*selected*/',()=>[linkedExperiment,measureCorrespondence].map(f=>f.toString().replaceAll('\r\n','\n')).join('\n')+'\n'+here('selection.js')));
}
if(import.meta.main){
  const target=process.argv[2];
  if(!target||!target.endsWith('.html'))throw Error('Provide an HTML output path');
  const data=packet(),html=render(data);
  mkdirSync(dirname(resolve(target)),{recursive:true});
  writeFileSync(target,html);
  console.log({target,version:data.version,subjects:data.bindings.length,questions:data.fields.length,
    bytes:Buffer.byteLength(html)});
}
