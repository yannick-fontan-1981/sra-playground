// Require an effect at the right time. An observed trace, a conserved
// support and a repeated displacement provide different services.
import {immutable} from './knowledge.mjs';
import {indexServices} from './service-properties.mjs';
import {assemble} from './obligation-profiles.mjs';

const port=(kind,phase,unit)=>({kind,phase,unit,space:'current-surface',type:'feasibility',
  meaning:'projected',select:'whole'});
export const request=port('availability','through-interval','command');
const period=port('duration','before','command'),exposure=port('risk','through-interval','site');
const range=port('reach','after','site'),footprint=port('occupiable','through-interval','site');
const claims=[
  ['maintain',request,[period,exposure,range,footprint],['reserve','motion'],1,
    'remain able to act until release','reserve above zero','loss of control','check release and reserve separately'],
  ['counter',period,[],['counter','prospective'],1,
    'use the projected interval','last tick included','different consumption','measure one tick after the action'],
  ['instant',period,[],['instant'],2,
    'restrict to immediate response','one dispatch','insufficient duration','compare remaining interval'],
  ['avoid',exposure,[],['other-actors','exposure'],1,
    'admit approach by another participant','open escape sites','unmodeled encounter','check displacement and stock together'],
  ['prior',exposure,[],['no-approach-model'],2,
    'use stationary occupancy','no invented velocities','closing distance','check projected neighbors'],
  ['before',port('risk','before','site'),[],['other-actors'],1,
    'inspect current separation','instant reading','ignored future','test simultaneous contact'],
  ['observe',range,[],['displacement-measured','adjust'],1,
    'bind travel distance to the current signal','same indication','blocked movement','compare an unobstructed continuation'],
  ['minimal',range,[],['one-possible'],2,
    'project one spacing','grounded address','forced follow-through','locate the moving body again'],
  ['consume',footprint,[],['persistent'],1,
    'reserve former occupancy','avoid used support','false blockage','inspect departure site'],
  ['provisional',footprint,[],['uncertain-release'],1,
    'keep an unverified site in reserve','future choice','needless detour','inspect the site once vacated'],
  ['release',footprint,[],['reusable'],2,
    'permit return to a freed site','possible retreat','temporary residue','look for marks after departure']
];

export function profiles({inherited=false}={}){
  return claims.map(([id,effect,requires,conditions,price,operation,guard,risk,contrast])=>{
    const basic=inherited&&effect!==request,assumptions=basic?[]:conditions;
    const guarantees=['same public reference','conditional on return','preserve remaining stock'];
    return immutable({id,subject:'continuity of control',parent:effect.kind==='availability'?
      'maintain an active role':'forecast '+effect.kind,effect:basic?{...effect,meaning:'unspecialized'}:effect,
      requires,assumptions,inherits:{unit:effect.unit,roles:['actor','site','other','counter'],guarantees},
      precise:basic?[]:[{operation,phase:effect.phase}],adds:assumptions,
      invalidates:[risk,'identity change','loss of address'],protects:[...guarantees,guard],
      threatens:[risk],exceptions:[risk],hints:basic?[]:[operation],contrast,
      authority:'conditional projection only',horizon:'until next command or revised condition',
      conversion:'site per command only with a measured scale',order:'establish interval and sites before projecting',
      complementary:requires,substitutes:'same service with compatible measurement and phase',
      price:{order:price,charge:'same forecast and search ledger'},risk});
  });
}

export function support(facts,cost,g,options={}){
  const context=Object.fromEntries(Object.entries(facts).map(([k,v])=>[k,
    v==null?'unknown':v?'established':'contradicted']));
  if(!g.spend('formed',Object.keys(context).length+claims.length))return;
  const rows=profiles({inherited:options.inheritedDuration});
  if(options.reverseDuration)rows.reverse();
  const pool=indexServices(rows,cost);
  if(!pool.index)return;
  const result=assemble(pool.index,request,context,cost,g);
  if(options.withholdDuration){
    result.suppressed=result.selected;
    result.selected=[];
    result.supported=false;
  }
  return {...result,request,context,indexWork:pool.work};
}
