// A demand states a public outcome and its domain, never a tactic.
// Unit, direction and time of the reading matter in both directions.
// The support of a link licenses an attempt, not its conclusion.
import {immutable} from './knowledge.mjs';
import {indexServices} from './service-properties.mjs';
import {assemble} from './obligation-profiles.mjs';

function port(kind,unit,phase='before'){
  return {kind,unit,phase,select:'whole',type:'relation',
    space:'current-support@'+unit,meaning:'conditional'};
}
export const request=port('successor','reading','return');
const transfer=port('projectable','relation');
const order=port('coordinates','site');
const meaning=port('interpretation','value');
const link=port('reversible','site');
const definitions=[
  ['compare',request,[transfer],['complete','change-testable'],1,
    'preserve a prediction until receipt','falsifiable public change',
    'missing return','obtain the next view on the same support'],
  ['pointwise',transfer,[],['shared-marker','all-values-bound'],1,
    'apply a value relation point by point','individual value identity',
    'multiple images of a value','permute positions while preserving the values'],
  ['compose',transfer,[order,meaning],['shared-marker','earlier-step'],2,
    'transport a measured relation','independent coordinate and value witnesses',
    'incompatible coverage','keep both transformations fixed through the comparison'],
  ['unaltered',order,[],['same-pattern'],1,
    'compare the same arrangement','position',
    'moved constituents','change one relative position'],
  ['reindex',order,[link],['different-pattern'],2,
    'read in a different frame and restore the result','same frame throughout',
    'frame drift','remove the inverse while retaining the changed view'],
  ['repeatable',link,[],['measured-map','complete-inverse'],1,
    'reuse a reversible relation on places','bijective measured change',
    'non-injective movement','compose the observation with its inverse'],
  ['apparent',port('reversible','site','during'),[],['measured-map'],1,
    'consider a transient ordering','alignment at a single instant',
    'not observed at rest','compare the projected order against the resting layout'],
  ['stable',meaning,[],['same-values'],1,
    'preserve each material','unchanged alphabet',
    'renaming','check the whole observed vocabulary'],
  ['rename',meaning,[],['preservable-classes','conversion-allowed'],2,
    'substitute values by their equality classes','equal occurrences stay equal',
    'fresh output value','withhold a constituent of the proposed range']
];

const parent=['negative space stays separate','same interaction evidence','withdraw on contradiction'];
export function profiles({inherited=false}={}){
  return definitions.map(([id,effect,requires,conditions,effort,operation,keep,risk,probe])=>{
    const limited=inherited&&effect!==request;
    const assumptions=limited?[]:conditions;
    return immutable({id,subject:'unresolved consequence',parent:'conditional effect',
      effect:limited?{...effect,meaning:'unspecialized'}:effect,requires,assumptions,
      inherits:{roles:['input','observer','intervention','consequence'],unit:effect.unit,guarantees:parent},
      precise:limited?[]:[{operation,phase:effect.phase}],adds:assumptions,
      invalidates:[risk,'observed exception','change of support','boundary without credit'],
      protects:[...parent,keep],threatens:[risk],exceptions:[risk],
      hints:limited?[]:[operation],authority:'hypothesis only',
      order:'align the input before predicting, restore the output before comparing',
      conversion:'preserve scope, foreground classes, cardinality and inverse on positions',
      complementary:requires,substitutes:'any supplier preserving scope, unit, phase and commitments',
      horizon:'until observation or contradiction within one start',contrast:probe,
      price:{order:effort,unit:'ordinal for feasible alternatives, shared operations'},
      risk:'mistaking an available transformation for an invariant'});
  });
}

// Kept separate to test the value of finding a composition through the
// published properties against a direct interpreter with the same laws.
function direct(f){
  if(!f.complete||!f['change-testable']||!f['shared-marker'])return [];
  if(f['all-values-bound'])return ['pointwise','compare'];
  if(!f['earlier-step'])return [];
  const a=f['same-pattern']?['unaltered']:f['different-pattern']&&
    f['measured-map']&&f['complete-inverse']?['repeatable','reindex']:[];
  const b=f['same-values']?'stable':f['preservable-classes']&&f['conversion-allowed']?'rename':null;
  if(!a.length||!b)return [];
  return [...a,b,'compose','compare'];
}

export function consult(facts,cost,g,options={}){
  const context=Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,
    v==null?'unknown':v?'established':'contradicted']));
  if(!g.spend('formed',Object.keys(context).length+definitions.length))return;
  if(options.directSuccessor){
    const selected=direct(facts);
    return {direct:true,request,context,supported:!!selected.length,selected};
  }
  const rows=profiles({inherited:options.inheritedSuccessor});
  if(options.reverseSuccessor)rows.reverse();
  const pool=indexServices(rows,cost);
  if(!pool.index)return;
  const incidence=assemble(pool.index,request,context,cost,g);
  if(options.withholdSuccessor){
    incidence.suppressed=incidence.selected;
    incidence.selected=[];
    incidence.supported=false;
  }
  return {...incidence,request,context,indexWork:pool.work};
}
