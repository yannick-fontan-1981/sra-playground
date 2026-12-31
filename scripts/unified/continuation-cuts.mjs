// Diagnostic privileges for a paired experiment only, never read by K.
// No command, role value, target, score, game identity or level number can
// cross into this control. It can erase local memory or suspend a right.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const groups=['memory','connections','confirmed','single','areas','outlines',
  'simultaneous','laws','fragmentEvidence','activation','motifs','motionView'];
const names=['watch','mute','normal'];
const study=a=>a.inferences.probes.find(t=>t.constructor.name==='Relative');
function seal(v){
  const s=JSON.stringify([v],(_,x)=>x instanceof Map?Array.from(x.entries()):
    x instanceof Set?Array.from(x):x);
  return createHash('sha256').update(s).digest('hex');
}
function record(r){
  return Object.fromEntries(groups.map(k=>[k,{seal:seal(r[k]),
    entries:r[k]?.size??(r[k]===undefined?0:1)}]));
}
export function controls(config,policy){
  const {omit=[],post='normal',blank=false,keep}=config;
  assert(Object.keys(config).every(k=>['omit','post','blank','keep','policy'].includes(k)));
  assert.equal(typeof blank,'boolean');
  assert(keep===undefined||Number.isSafeInteger(keep)&&keep>=0);
  assert.equal(policy,config.policy);
  assert(Array.isArray(omit)&&omit.every(k=>groups.includes(k)));
  assert(names.includes(post));
  let consulted=false,changed=false;
  const identities=new Map();
  const actor=x=>{
    if(!identities.has(x))identities.set(x,identities.size);
    return identities.get(x);
  };
  function contents(r){
    return [...r.confirmed].map(([key,v])=>({actor:actor(key),from:v.from,to:v.to,
      chain:v.chain,translation:!!v.translation,permute:!!v.permute,area:v.area,
      contrasts:r.laws.samples.get(key)?.size??0}));
  }
  return {
    enter(a,fresh){
      if(!consulted||changed)return;
      // The host issues enter at a credit, never at a commanded reset.
      changed=true;
      const r=study(a),previous=record(r),before=contents(r),t=study(fresh());
      for(const key of groups)if(blank||omit.includes(key))r[key]=t[key];
      if(keep!==undefined){
        assert(!blank&&r.confirmed.size<=8&&keep<2**r.confirmed.size);
        const discovered=[...r.confirmed.keys()];
        for(const [k,name] of discovered.entries())if(!(keep&(1<<k)))r.confirmed.delete(name);
      }
      const advisor=a.modelAdvisor;
      if(post==='watch')advisor.options.observePeer=true;
      if(post==='mute')advisor.options.actModel=false;
      return {previous,remaining:record(r),before,after:contents(r),post};
    },
    afterChoice(a){
      consulted=true;
      const advisor=a.modelAdvisor,p=advisor?.record,r=study(a);
      if(r.scene)for(const tone of r.scene.tones)actor(tone);
      return {proposal:p?.proposed,incumbent:p?.incumbent,owner:p?.owner,
        selected:!!advisor?.selected,authority:advisor?.options.actModel,
        localRules:contents(r),
        phase:a.pending?.plan?.inference?.proof?.phase};
    }
  };
}
