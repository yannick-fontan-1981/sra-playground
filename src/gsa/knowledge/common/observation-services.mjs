// A contrast is valuable only if its witnesses survive the available
// observation channel. A test of reachability may precede the measurement.
// Profiles describe capabilities. No reference to a particular control.
import {immutable} from './knowledge.mjs';
import {indexServices} from './service-properties.mjs';
import {assemble} from './obligation-profiles.mjs';

const port=(kind,phase='return')=>({kind,phase,type:'feasibility',meaning:'observable',
  unit:'member',space:'current-collection',select:'whole'});
export const request=port('identification');
const check=port('distinction'),address=port('address','dispatch'),local=port('localized-effect');
const terms=[
  ['measure',request,[check],['open'],1,'individuate an alternative',
    'identity across a comparison','unreceived response','read only committed witnesses'],
  ['single',check,[address],['individual'],1,'test one potential completion',
    'isolation','not a sufficient condition','verify completion before releasing the reference'],
  ['spread',check,[address],['choice','testable'],2,'separate populations by reach',
    'comparable witnesses','contrast may disappear','contrast selected and unselected recipients'],
  ['flash',port('distinction','during'),[address],['choice'],1,'read a transient difference',
    'common sampling instant','short impulse','check observation window'],
  ['select',check,[local],['direct-access'],3,'expose one member and verify receipt',
    'continue only while effect is bound','undirected feedback','observe the same effect around another member'],
  ['border',local,[],['outside-visible','local-test'],1,'observe a surrounding trace',
    'unique enclosed recipient','encloses several members','compare closure before and after dispatch'],
  ['point',check,[],['targetable'],4,'try the referent itself',
    'direct designation','decorative site','observe an individual effect or address change'],
  ['restrict',check,[address],['refinable'],5,'reach a smaller testable scope',
    'conservation of members','hidden alternative','verify that the union equals the proposed scope'],
  ['restore',check,[],['elsewhere','wider'],6,'recover a larger scope',
    'possibility outside this view','irreversible restriction','verify recovery of former addresses'],
  ['mark',address,[],['named'],1,'refer by a shared visual token',
    'local address','reassigned token','verify affected region against local partition']
];

// An extension can publish services before any known consumer uses
// them. An address, a reading and a possible completion have distinct
// requirements. Retain the primitive services for unordered collections.
const view=port('comparable-view');
const extra=[
  ['consult',check,[address,view],['ordered','unseen'],2,'expose another address and compare',
    'same cue before and after','unrelated change','check marker and cue independently'],
  ['adjacent',address,[],['step-available'],2,'advance by one adjacent address',
    'order','inverted or immobile control','read the resulting index before interpreting the value'],
  ['exemplar',view,[],['coincident-scale','persistent-reference'],1,'look for a co-located set of marks',
    'complete pattern at the same scale','partial occurrence','compare the conjunction at every surviving site']
];

const adapted=[
  ['transform',view,[],['common-structure','conversion-available','bounded-change'],2,
    'retain an invariant through a change of presentation','scope and evidence of correspondence',
    'an alias is not a unique witness','test the referent after the change and measure the independent outcome']
];
export function profiles({inherited=false,expanded=false,variable=false}={}){
  const inventory=(expanded?terms.concat(extra):terms).concat(variable?adapted:[]);
  return inventory.map(([id,effect,requires,conditions,effort,operation,protect,threat,probe])=>{
    const abstain=inherited&&effect!==request;
    const inheritedTerms=['identity in the same collection','no negative from an absent reading'];
    const assumptions=abstain?[]:conditions;
    return immutable({id,...effect===check&&!abstain&&{dispatch:id},subject:'unresolved members',
      parent:effect.kind==='address'?'name a scope':effect.kind==='identification'?
        'acquire evidence':'make a distinction possible',
      effect:abstain?{...effect,meaning:'unspecialized'}:effect,requires,assumptions,
      inherits:{roles:['subject','recipient','witness'],unit:'member',guarantees:inheritedTerms},
      precise:abstain?[]:[{operation,phase:effect.phase}],
      adds:assumptions,invalidates:[threat,'new collection','changed address map'],
      protects:[...inheritedTerms,protect],threatens:[threat],exceptions:[threat],
      hints:abstain?[]:[operation],authority:'proposal only',order:'check address before dispatch, then measure',
      conversion:'no transfer across phase or population',complementary:requires,
      substitutes:'any producer matching population, phase and available observation',
      horizon:'through next observation in this episode',contrast:probe,
      price:{order:effort,unit:'ordinal, charge against shared ledger'},risk:'uninformative expenditure'});
  });
}

export function seekService(facts,cost,g,options={}){
  const expanded=Object.hasOwn(facts,'ordered'),variable=Object.hasOwn(facts,'common-structure');
  const context=Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,
    v==null?'unknown':v?'established':'contradicted']));
  if(!g.spend('formed',Object.keys(context).length+terms.length+(expanded?extra.length:0)+(variable?adapted.length:0)))return;
  const rows=profiles({inherited:options.inheritedReception,expanded,variable});
  if(options.reverseReception)rows.reverse();
  const pool=indexServices(rows,cost);
  if(!pool.index)return;
  const link=assemble(pool.index,request,context,cost,g);
  if(options.withholdReception){
    link.suppressed=link.selected;
    link.selected=[];
    link.supported=false;
  }
  const dispatch=link.selected.flatMap(id=>pool.index.claim(id).dispatch??[]);
  return {...link,request,context,indexWork:pool.work,dispatch:dispatch.length===1?dispatch[0]:null};
}
