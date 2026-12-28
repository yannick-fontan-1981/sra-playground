// Within-world evidence for roles of candidate objects. The local
// tables are private to one world. The language exported to another
// world contains only comparisons, never a pigment, point or gesture.
import {key,locus} from './scene.mjs';
import {encode} from './induction.mjs';
import {targetClasses,vocabularies} from './target-classes.mjs';
import {continuation,linkMask} from './action-chains.mjs';

const aspects=['kind','shape','material','site'];
const properties=['reacts','inert','reused','advances','recent','reliable'];
const slots=aspects.flatMap(k=>properties.map(p=>k+'.'+p));
export const dimensions=[...Object.values(vocabularies),slots];
export const names=[...Object.entries(vocabularies).map(([k,a])=>a.map(s=>k+'.'+s)),slots];
const blank=()=>aspects.map(()=>new Map());
const labels=t=>[t.kind,t.shape,t.color,key(t.point)];
function flags(t,now,ever){
  const active={};
  for(const [i,id]of labels(t).entries()){
    const past=ever[i].get(id),here=now[i].get(id);
    const local=!!here?.yes;
    const values=[!!past?.yes,!!past?.no,(past?.yes??0)>1,!!past?.credit,local,
      !!past&&past.yes>past.no];
    for(const [j,name]of properties.entries())active[aspects[i]+'.'+name]=values[j];
  }
  return encode(active,slots);
}
export class ChoiceHistory{
  constructor(){this.world=blank();this.boundary()}
  boundary(){
    this.now=blank();
    // Addresses are not portable between two arrangements.
    this.world[aspects.indexOf('site')]=new Map();this.interrupt();
  }
  interrupt(){this.prior=undefined}
  candidates(scene){
    const input=targetClasses(scene);
    const prior=this.prior;
    const links=prior&&continuation(prior.scene,prior.p,scene);
    return scene.objects.map(t=>{
      const {shape,structure,point}=input.get(key(t.point));
      const chain=links?linkMask(links,t.point)??0:0;
      return {p:t.point,terms:[shape,structure,point,chain,flags(t,this.now,this.world)]};
    });
  }
  observe(scene,p,responded,credit){
    if(!p){this.interrupt();return}
    this.prior={scene,p};
    const t=locus(scene,p);
    if(!t)return;
    for(const [i,id]of labels(t).entries()){
      for(const buckets of [this.now,this.world]){
        const a=buckets[i].get(id)??{yes:0,no:0,credit:0};
        a[responded||credit?'yes':'no']++;
        a.credit+=+!!credit;
        buckets[i].set(id,a);
      }
    }
  }
}

// Forward-only control. No feedback or weights from another world.
export const localVotes=slots.map(k=>[k,k.endsWith('.inert')?-1:1]);
