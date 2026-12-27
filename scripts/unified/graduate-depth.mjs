// Evidence ledger. Keep the winning run, the current pilot, the probes
// and the counterfactual evaluation distinct. Never imported by the agent.
import assert from 'node:assert/strict';
import {existsSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest,sum,matchSet} from './harness.mjs';
import {loadRegister,supportedPolicy} from './graduate-register.mjs';
import {verifyArm,verifyReplay} from './transfer-score.mjs';
import {allCases} from './graduate-extensions.mjs';
import {project,projections as views} from '../hid/strategy-views.mjs';
import {measures} from './graduate-measures.mjs';
import {prepare,results} from './graduate-identifications.mjs';
import {results as materialResults} from './graduate-materials.mjs';

const graduates='docs/unified/distillation/graduates/';
const count=(a,f)=>a.filter(f).length;

// The archived physical receipt is expressed in native coordinates.
// Apply the same public bijection used by independent replay.
export async function physicalDigests(rows,view,commands){
 const map=new Map();
 const adapter=project({send:async req=>({frame:[],availableActionIds:[],req})},view);
 for(const r of rows){
   const steps=[];
   for(const {action,point}of r.steps){
     if(action==='undo'||action==='reset'){steps.push([action,null,null]);continue}
     const {req}=await adapter.send({type:'action',actionId:action,data:point});
     steps.push([req.actionId,req.data?.x,req.data?.y]);
   }
   commands?.set(r.code,steps);
   map.set(r.code,digest(steps));
 }
 return map;
}
export async function visual(archives){
 const pool=new Map();
 for(const tag of archives){
   const file=read(evidence+tag+'-transforms.json.gz');
   assert.equal(file.digest,digest(file.arms));
   matchSet(file.arms.map(t=>({code:t.manifest.view})),views);
   const byCase=new Map();
   const {source,fingerprint,policy}=file.arms[0].manifest;
   assert(supportedPolicy(policy));
   for(const arm of file.arms){
     const {manifest:m,rows}=arm;
     assert.equal(m.source,source);
     assert.equal(m.fingerprint,fingerprint);
     assert.equal(m.policy,policy);
     const checked=verifyReplay({...arm,proof:[arm.proof]},[file.arms[0].rows.map(t=>t.code)],m.view,
       await physicalDigests(rows,m.view));
     for(const [code,r]of checked){
       if(!byCase.has(code))byCase.set(code,{source,tag,coverage:[]});
       byCase.get(code).coverage.push({view:m.view,won:r.won,levels:r.levels,steps:r.steps.length,hash:r.hash});
     }
   }
   // Replace the previous ten views together. No selection by score.
   for(const [key,value]of byCase)pool.set(key,value);
 }
 return pool;
}
export function anchorRows(item,d){
 const {source:r,trace,audit}=item;
 assert.equal(r.hash,d.source);
 assert.equal(d.review,'retrospective');
 assert.equal(r.code,d.code);
 for(const name of ['proposal','opening','rival','world','simulation','test','revision','principle','transfer','limit','recovery'])
   assert.equal(typeof d[name]==='string'&&!!d[name].trim(),true,name);
 for(const name of ['operators','coherences'])assert(d[name].length&&new Set(d[name]).size===d[name].length);
 for(const module of d.operators)assert(/^[a-z0-9-]+$/.test(module)&&existsSync('src/gsa/factors/'+module+'.mjs'),module);
 for(const id of d.coherences)assert(/^C(0[1-9]|1[0-9]|2[0-8])$/.test(id));
 if(d.oracle){
   assert.match(d.oracle.sha256,/^[0-9a-f]{64}$/);
   assert(d.oracle.contribution&&d.oracle.lines.length);
 }
 assert.equal(d.levels.length,r.levels);
 let start=0;
 return d.levels.map(({level,step,situation,experiment,implication},j)=>{
   assert.equal(level,1+j);
   assert(Number.isSafeInteger(step)&&step>0&&step<=r.cost[j],r.code+' '+level);
   assert(situation&&experiment&&implication);
   const i=start+step-1;
   start+=r.cost[j];
   const {before,after,forks}=audit.rows[i],event=trace.events[i];
   const action=r.steps[i],intent=r.intents[i];
   assert.equal(level,action.level);
   assert.equal(action.after,after.hash);
   return {level,step,i,before:before.hash,action,credit:event.credit,alternatives:forks.length,
     different:count(forks,q=>q.result.hash!==after.hash),outcome:intent.outcome,
     relation:intent.relation??intent.method,phase:intent.inference?.phase};
 });
}
// A matched partial figure has a different outcome measure from a
// predicted next screen. Keep its later, fixed-continuation failures.
export function identification(item,tag){
 const {code,source:r}=item;
 if(!r.intents.some(t=>t.inference?.law==='partialFigure'))return;
 const id=tag+'-'+code+'-answers';
 const packet=read(evidence+id+'.json.gz');
 const plan=prepare(item),{experiment}=packet;
 const summary=results(r,plan,experiment);
 assert.equal(digest({plan,experiment,summary}),digest(packet));
 const {changes,...detail}=summary;
 return {id,source:r.hash,kind:'identification sous occultation',
   observation:summary.positives+' réponses sur le trajet gagnant, '+summary.refuted+
     ' crédits sur '+summary.alternatives+' substitutions à suite fixée, dont '+
     summary.initiallyCompatible+' compatibles avec la dernière vue seule.',detail};
}
export function materialOrders(item,tag){
 const {code,source:r}=item;
 if(!r.intents.some(t=>t.inference?.law==='materialFlow'))return;
 const id=tag+'-'+code+'-orders';
 const packet=read(evidence+id+'.json.gz');
 const summary=materialResults(r,packet.experiment);
 assert.equal(digest(summary),digest(packet.summary));
 const {effects,...detail}=summary;
 const get=kind=>summary.groups.find(t=>t.kind===kind);
 const swap=get('exchange'),sub=get('replace'),control=get('otherControl');
 const notes=[];
 if(swap)notes.push(swap.sameResult+' bilans identiques en '+swap.n+' échanges de positions');
 if(sub)notes.push(sub.compatible+' autres productions conformes en '+sub.n+' substitutions');
 if(control)notes.push(control.unchanged+' bilans inchangés en '+control.n+' essais sur une autre commande');
 return {id,source:r.hash,kind:'arguments et effets d’une transformation',observation:notes.join(', ')+'.',detail};
}
export function latticeContribution(item,tag){
 const {code,source:r}=item;
 if(!r.intents.some(t=>t.inference?.law==='projectedLattice'))return;
 const id=tag+'-controls';
 const controls=read(evidence+id+'.json');
 const t=controls.native[0];
 assert.equal(controls.manifest.source,r.source);
 assert.equal(controls.manifest.policy,r.policy);
 assert.equal(t.physical,r.physical);
 assert.equal(t.gestures,r.steps.length);
 assert.equal(t.credit,r.won);
 const arm=suffix=>controls.native.find(z=>z.policy===r.policy+'without'+suffix);
 const noDepth=arm('depthindex'),noGrowth=arm('latticebuild'),noScale=arm('scalesearch');
 const withoutSigns=arm('glyphslexicon');
 const equivalent=controls.isolated.filter(x=>x.same).length;
 const levels=t.paths.filter(x=>x.coincidences).map(x=>x.level);
 const observation=t.visible+' prévisions de surface et '+t.credit+' franchissements confirmés. '+
   noGrowth.won+' niveau avec retrait de la construction, '+noScale.won+' à taille fixe, '+
   noDepth.won+' après interdiction des projections répétées. '+
   equivalent+' chemins retrouvés avec cette contrainte sur les ouvertures isolées.';
 return {id,code,source:r.hash,kind:'projection spatiale et profondeur',observation,
   detail:{levels,signIndependent:withoutSigns.same,isolated:controls.isolated}};
}
export function spatialContribution(item,tag){
 const {code,source:r}=item;
 const law=r.intents[0]?.inference?.law;
 if(!['lineContact','orderedResponses'].includes(law))return;
 const id=tag+'-controls',controls=read(evidence+id+'.json');
 const t=controls.native[0];
 assert.equal(controls.manifest.source,r.source);
 assert.equal(controls.manifest.policy,r.policy);
 assert.equal(t.physical,r.physical);
 assert.equal(t.gestures,r.steps.length);
 assert.equal(t.credit,r.won);
 assert.equal(t.missed,0);
 const ablations=controls.native.slice(1).map(({policy,won,gestures,missed,same})=>({policy,won,gestures,missed,same}));
 const arm=k=>ablations.find(z=>z.policy===r.policy+'without'+k);
 if(law==='orderedResponses'){
   const omissions=read(evidence+tag+'-omissions.json.gz');
   assert.equal(omissions.hash,r.hash);
   const {turns,models}=omissions.summary;
   const observation=t.visible+' prévisions visibles et '+t.credit+' franchissements confirmés. '+
     arm('registermemory').won+' niveau sans mémoire des rôles, '+arm('otherturns').won+
     ' sans les réponses des autres, '+arm('forecastcost').won+' sans arbitrage des retraits. '+
     models.measured.certain+' prévisions univoques confirmées sur '+turns+' tours avec une instruction retirée.';
   return {id,code,source:r.hash,kind:'référentiel et registres persistants',observation,
     detail:{ablations,omissions:omissions.summary}};
 }
 const observation=t.visible+' effets visibles et '+t.credit+' franchissements confirmés. '+
   arm('phaseaxes').won+' niveau sur les axes orthogonaux seuls, '+arm('phaseconstraint').won+
   ' en admettant aussi les diagonales, '+arm('extendedcontacts').won+' à courte portée, '+
   arm('pairedsites').won+' sans les paires et '+arm('arrivalattribute').won+' sans modification d’attribut.';
 return {id,code,source:r.hash,kind:'sous-trame et réduction par passage',observation,detail:{ablations}};
}
export async function depth(tag,cohort,transforms,projections){
 const entries=loadRegister().filter(t=>cohort.includes(t.tag));
 assert(cohort.every(t=>entries.some(q=>q.tag===t)));
 const transfer=read(evidence+tag+'-transfer.json');
 const panel=read(evidence+tag+'-results.json.gz');
 assert.deepEqual(panel.arms.map(a=>a.manifest.policy),transfer.order.slice(2));
 const policies=panel.arms.map(a=>verifyArm(a));
 const current=policies.at(-1);
 const visualCases=await visual(transforms);
 const targeted=measures(projections);
 const cases=allCases(entries);
 const rows=cases.map(item=>{
   const {source:r,code,summary}=item;
   const d=read(graduates+code+'.json');
   const anchor=anchorRows(item,d);
   const origin=entries.find(t=>t.code===code).tag;
   const views=visualCases.get(code),test=targeted.get(code)??identification(item,origin)??materialOrders(item,origin)??latticeContribution(item,origin)??spatialContribution(item,origin);
   assert(views&&test,code);
   if(test.source)assert.equal(test.source,r.hash);
   const t=transfer.rows.find(z=>z.code===code);
   const now=current.get(code);
   assert.equal(t.demonstrated,false);
   assert.equal(now.source,transfer.source);
   assert.equal(now.opening,r.opening);
   assert.deepEqual(t.levels.slice(2),policies.map(a=>a.get(code).won));
   assert.deepEqual(t.actions.slice(2),policies.map(a=>a.get(code).steps.length));
   const causal=!!t.games[5]&&![0,1,2,3].some(i=>t.games[i]);
   assert.equal(causal,transfer.summary.qualified.includes(code));
   const outcomes=Object.fromEntries(Object.entries(Object.groupBy(r.intents,x=>x.outcome)).map(([k,a])=>[k,a.length]));
   return {code,source:r.hash,first:entries.find(x=>x.code===code).tag,summary,review:digest(d),anchor,
     oracle:d.oracle?.sha256??null,principle:d.principle,limit:d.limit,operators:d.operators,coherences:d.coherences,
     outcomes,test,views,completeViews:count(views.coverage,q=>q.won===q.levels),
     native:{hash:now.hash,won:now.won,gestures:now.steps.length,claims:now.claims,restored:now.learning.restored,
       undo:count(now.steps,t=>t.action==='undo'),reset:count(now.steps,t=>t.action==='reset')},
     controlled:{levels:t.levels,actions:t.actions,interaction:t.interaction,kinship:t.kinship,causal}};
 });
 const totals={cases:rows.length,oracles:count(rows,r=>r.oracle),anchors:sum(rows,r=>r.anchor.length),
   decisions:sum(rows,r=>r.summary.steps),forks:sum(rows,r=>r.summary.forks),unpaired:sum(rows,r=>r.summary.unpaired),
   distinct:sum(rows,r=>r.summary.forks-r.summary.same),stopped:sum(rows,r=>r.summary.stopped),
   fullNative:count(rows,r=>r.native.won===r.summary.levels),fullViews:sum(rows,r=>r.completeViews),
   allViews:count(rows,r=>r.completeViews===views.length),
   won:sum(rows,r=>sum(r.views.coverage,t=>t.won)),
   causal:rows.filter(r=>r.controlled.causal).map(r=>r.code)};
 const data={tag,cohort,transforms,projections,source:transfer.source,order:transfer.order,totals,rows};
 return {...data,proof:digest(data)};
}
export function csv({rows,tag}){
 const header=['Univers','Premier lot','Niveaux','Source oracle','Situations commentées','Décisions du témoin',
   'Alternatives','Effets différents','Défaites alternatives','UNDO du banc','RESET du banc','Mécanisme étudié',
   'Mesure ciblée','Preuve','Natif '+tag,'Local seul','Transfert décisif','Gestes natifs','UNDO natifs','RESET natifs',
   'Vues terminées sur 10','Lot des vues','Vues incomplètes','Principe proposé','Limite documentée','Dossier'];
 const lines=rows.map(r=>{
   const {summary:s,test,controlled:c,native:n}=r;
   return [r.code,r.first,s.levels,r.oracle?'oui':'non',r.anchor.length,s.steps,s.forks,s.forks-s.same,s.stopped,
     s.undo,s.reset,test.kind,test.observation,test.id,n.won,c.levels[2],c.causal?'oui':'non',n.gestures,n.undo,n.reset,
     r.completeViews,r.views.tag,r.views.coverage.filter(q=>q.won<q.levels).map(q=>q.view+' '+q.won+'/'+q.levels).join(', '),
     r.principle,r.limit,graduates+r.code+'.json'];
 });
 return [header,...lines].map(t=>t.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [tag,...args]=process.argv.slice(2);
 assert.equal(args.length,3,'panel, enrollment tags, transform tags, projection tags');
 const audit=await depth(tag,...args.map(t=>t.split(',')));
 console.log(audit.totals);
 save(evidence+tag+'-depth.json.gz',audit);
 writeFileSync(evidence+tag+'-depth.csv',csv(audit));
}
