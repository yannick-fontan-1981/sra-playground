// Examiner-only loader for the autonomy control. Link a separate module
// graph. Only the measured functions below survive from mixed modules.
// It never edits the checkout or the ordinary reference imports.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const root=new URL('../../src/',import.meta.url);
const graphSuffix='?relations-without-proposals';
const common='gsa/knowledge/common/',atlas='gsa/knowledge/atlas/',factors='gsa/factors/';
const name=(base,stem)=>base+stem+'.mjs';
const pureParts=new Map([
  [name(atlas,'address-reader'),[[7,7],[20,57]]],
  [name(atlas,'address-intent'),[[10,45]]],
  [name(atlas,'address-conditions'),[[4,5],[7,77]]],
  [name(atlas,'conditional-argument'),[[4,5],[10,12],[15,42]]],
  [name(atlas,'projects'),[[11,18]]],
  [name(factors,'visits'),[[32,43]]],
  [name(factors,'itinerary'),[[115]]],
  [name(factors,'allowance'),[[1,1],[7,22]]],
  [name(factors,'continuations'),[[1,65]]],
  [name(factors,'effect-arguments'),[[4,5],[8,8],[12,38]]],
  [name(factors,'relative-edits'),[[17,27]]],
  [name(factors,'regularities'),[[4,5],[7,7],[9,124]]],
  [name(factors,'diverse-search'),[[45,61]]],
  [name(factors,'site-roles'),[[4,4],[8,34]]],
  [name(factors,'references'),[[6,6],[10,87]]]
]);
// Directional conversion retains visual measurements and the local step
// relation. No historical task, ordering, plan, abandonment or command.
const measurements=new Map([
  [name(factors,'tiling'),[[4,54]]],
  [name(atlas,'pledges'),[[109,176]]],
  [name(atlas,'contact-observation'),[[4,73]]]
]);
// The public grid sensor keeps matching and one-step dynamics, including
// refutation by a later observation. No proposed route or victory test.
// The moving-site branch is inaccessible without a tracking prior.
const localFacts=new Map([
  [name(atlas,'surfaces'),[[3,6],[9,205]]],
  [name(factors,'travel-space'),[[21,33]]],
  [name(factors,'processes'),[[5,6],[8,83],[86,373]]],
  [name(factors,'condition-pairs'),[[4,5],[8,17]]],
  [name(factors,'variation-programs'),[[6,20]]],
  [name(factors,'opportunity'),[[4,28]]],
  [name(factors,'common-probe'),[[4,46],[105]]],
  [name(factors,'relativity'),[[4,4],[28,35]]],
  [name(factors,'moving-destinations'),[[48,49],[61,61]]],
  [name(factors,'motion-view'),[[6,6],[33,35]]],
  [name(factors,'facets'),[[3,5],[9,60],[111,113]]],
  [name(factors,'marks'),[[5,59],[107,123]]]
]);
// Read borders, individual marks, geometric contacts and changes of
// orientation. Exclude every historical question and completion routine.
const markings=[
  [name(factors,'notation'),[[4,59],[89]]],
  [name(factors,'ribbons'),[[2,3],[5,12]]]
];
const denied=['role-experiment','coexistence','learner','reading-order','field-reader',
  'placement-reader','complementary-roles','address-restoration','address-recovery',
  'address-discharge','address-analogy','address-cooperation','inventory-reader','indicator-reader','indicator-hedge'].map(t=>name(atlas,t));
const digest=t=>createHash('sha256').update(t).digest('hex');
const loaded=new Map();
export async function detached(entry='model'){
  assert(['model','inquiry','inherited','acquisition','episode','conditioned','mobile','reachable','incidence','constraint-inquiry','surface-inquiry','symbol-observations','expression-inquiry','term-inquiry','free-inquiry'].includes(entry));
  if(loaded.has(entry))return loaded.get(entry);
  const privateGraph=entry==='model'?graphSuffix:'?'+entry+'-without-proposals';
  const free=entry==='free-inquiry';
  const terms=entry==='term-inquiry'||free;
  const expressions=terms||entry==='expression-inquiry';
  const terrain=entry==='surface-inquiry'||expressions;
  // Preserve measurement, transduction and physical hypotheses. No
  // suggested answer, historical priority or previous action generator.
  const symbols=expressions?[...markings,
    [name(factors,'phrases'),[[3,4],[8,8],[11,89],[94,103],[120,143]]],
    [name(factors,'interventions'),[[134,138]]],
    [name(factors,'equations'),[[1,1],[3,57]]],
    // Domain propagation and enumeration only. Retain no historical
    // solution, preference, destination, steering, change or trial.
    ...terms?[[name(factors,'synthesis'),[[9,29]]],
      [name(factors,'operators'),[[4,4],[7,11],[17,48]]]]:[]
  ]:[];
  const positions=terrain?[[name(atlas,'backward-supply'),[[6,17]]],
    [name(factors,'permutation'),[[36,66]]]]:[];
  const condition=entry==='constraint-inquiry'||terrain;
  const physical=entry==='mobile'||entry==='reachable'||condition;
  const referenceFacts=[
    [name(factors,'insets'),[[9,12],[19,78],[146,168]]],
    [name(factors,'symbols'),[[5,21]]]
  ];
  const observing=entry==='symbol-observations';
  const fragments=observing?new Map([...markings,[name(factors,'orbits'),[[7,19]]]]):physical?new Map([...pureParts,...measurements,...positions,...symbols,...(entry==='reachable'||terrain?localFacts:[]),...(condition?referenceFacts:[])]):
    entry==='incidence'?new Map([...pureParts,[name(common,'means'),[[3,6]]]]):pureParts;
  const records=new Map();
  const hooks=registerHooks({
    resolve(specifier,options,next){
      if(!options.parentURL?.endsWith(privateGraph))return next(specifier,options);
      assert(/^\.\.?\//.test(specifier),'Non-local dependency');
      const request=new URL(specifier,options.parentURL);
      assert(request.href.startsWith(root.href)&&!request.search&&!request.hash);
      return {shortCircuit:true,url:request.href+privateGraph};
    },
    load(url,options,next){
      if(!url.endsWith(privateGraph))return next(url,options);
      assert(url.startsWith(root.href));
      const path=url.slice(root.href.length,-privateGraph.length);
      assert(!denied.includes(path),path);
      if(expressions)assert(!['missing','reconstruction',...terms?[]:['synthesis','operators'],'credence','series-study','table-trials']
        .some(k=>path===name(factors,k)),path);
      if(observing)assert(!['missing','reconstruction','equations','phrases','synthesis','operators','laws'].some(k=>path===name(factors,k)),path);
      if(physical)assert(!['learner','effect-access','mobile-support','rival-support','layered-plans','projects-solver','causal-order','turnstile','supports','staging'].some(s=>path===name(atlas,s)),path);
      if(entry==='incidence')assert(!['occupation','mobile','reachable','proximity','continuity'].some(s=>path===name(common,s)),path);
      if(entry==='incidence'||entry==='acquisition'||entry==='episode'||entry==='conditioned'||physical)assert(!['common-coverage','inherited','possibility-family','supplied']
        .some(stem=>path===name(common,stem)),path);
      assert(!['supplied','inspect-schedules','legacy-schedules'].some(s=>path===name(common,s)),path);
      assert(/^(?:gsa|logos-engine)\//.test(path)&&/\.(?:mjs|ts)$/.test(path),path);
      const source=readFileSync(fileURLToPath(url),'utf8').replaceAll('\r\n','\n');
      if(free){
        // Removed at linkage, before any opportunity to act. Retain the
        // ordinary geometry of a transfer with an already available input.
        let cut;
        if(path===name(common,'prepared-input'))
          cut="export function prepareInput(){throw Error('No supplied method')}";
        if(path===name(common,'prescribed-effects'))
          cut="export function prescribed(){throw Error('No supplied link')}";
        if(path===name(common,'crossing-realization')){
          const start=source.indexOf('        if(!destination.has(i)&&!destination.has(k))continue;');
          const end=source.indexOf('      }\n    }\n  }\n  return best;',start);
          assert(start>=0&&end>start&&source.slice(start,end).includes('preparation.walk.to'));
          cut=source.slice(0,start)+"        throw Error('Missing binding');\n"+source.slice(end);
          assert(!cut.includes('preparation.walk'));
        }
        if(cut){
          records.set(path,{hash:digest(cut),from:digest(source),removed:'supplied-connection'});
          return {format:'module',source:cut,shortCircuit:true};
        }
      }
      const protection=path===name(atlas,'protect-schedule');
      if(protection)assert(entry==='inherited','historical protection in strict control');
      const parts=protection?[[1,37],[39,41]]:fragments.get(path);
      const lines=source.split('\n');
      const kept=parts?parts.map(([a,b])=>lines.slice(a-1,b).join('\n')).join('\n'):source;
      if(protection)assert(!kept.includes('.rank')&&lines[37].includes('t.rank='));
      if(parts||path.startsWith(common))
        assert(!/\b(?:choose|conditional|sharedChoice|optionsFor|tour|create[A-Z][a-z]+Reader|coexistence)\s*\(/.test(kept),path);
      records.set(path,{hash:digest(kept),...(parts&&{parts,from:digest(source)})});
      if(!parts)return next(url,options);
      return {format:'module',source:kept,shortCircuit:true};
    }
  });
  try{
    const module=await import('../../src/gsa/knowledge/common/'+(free?'term-inquiry':entry)+'.mjs'+privateGraph);
    const createCommon=entry==='model'?module.createCommon:module.createInquiry;
    for(const path of fragments.keys())assert(records.has(path),path);
    const receipt=Object.fromEntries([...records].sort(([a],[b])=>a<b?-1:a>b?1:0));
    loaded.set(entry,observing?{observeMarks:module.observeMarks,receipt}:{createCommon,receipt});
    return loaded.get(entry);
  }finally{hooks.deregister()}
}
