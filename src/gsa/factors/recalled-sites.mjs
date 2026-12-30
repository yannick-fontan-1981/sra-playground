// The remembered scene supplies an alternative for planning only.
// Never promote a reconstructed pixel to a new local measurement.
import {key} from './scene.mjs';
import {situate} from './passage.mjs';
import {readComparisons,ComparisonsOverTime} from './condition-witness.mjs';

export const recallMeasures='frames active ready missing registered compared hidden references connections supporting matching newSites skipped inherited candidates projected offered selected approach denied ended credited disconfirmed';
export function traceable(scene,site,q){
  if(!scene?.remembered||!site||!q?.area||scene.remembered({bbox:q.area}))return;
  const remembered=scene.remembered(site);
  if(!remembered?.refs?.length||remembered.refs.some(t=>t==null))return;
  return {refs:remembered.refs,parts:remembered.places.length};
}
export class RecalledSites{
  constructor(){
    this.counts=Object.fromEntries(recallMeasures.split(' ').map(k=>[k,0]));
    this.reset();
  }
  reset(){
    this.history=new ComparisonsOverTime();
    this.attempted=new Set();
  }
  // A comparison may be justified by an earlier target and a currently
  // visible display. If the latter is itself reconstructed, defer.
  read(s,view,scene,measured,strict){
    const c=this.counts;c.frames++;
    const original=readComparisons(s,view.m);
    if(!scene?.remembered){this.history.observe(original);return}
    c.active++;
    const future=situate(scene,view.ref);
    if(!future){c.missing++;this.history.observe(original);return}
    c.ready++;
    const {m,actor}=future;
    if(key(actor.p)!==key(view.actor.p)||m.stride!==view.m.stride||
      key(m.phase)!==key(view.m.phase)||m.cells.length!==view.m.cells.length){
      this.history.observe(original);return;
    }
    c.registered++;
    const added=new Map(),comparisons=new Map(original);
    for(const [id,q]of readComparisons(scene,m)){
      c.compared++;
      if(original.has(id))continue;
      if(scene.remembered({bbox:q.area})){c.hidden++;continue}
      const site=m.cells[q.site],provenance=traceable(scene,site,q);
      if(!provenance||site===actor||site.flat)continue;
      c.references++;
      const t=measured.tracks.get(id);
      if(t?.observed)c.supporting++;
      if(strict&&!t?.observed)continue;
      comparisons.set(id,q);
      if(!q.holds)continue;
      c.matching++;
      if(!t)c.newSites++;
      added.set(id,{...provenance,previous:t?.observed??0});
    }
    this.history.observe(comparisons);
    const active=new Map();
    for(const [id,t]of this.history.tracks){
      if(t.last!==this.history.step-1)continue;
      if(!added.has(id)&&!original.has(id))continue;
      if(t.holds&&t.outcomes.size>1)c.connections++;
      if(this.attempted.has(id))continue;
      active.set(id,t);
    }
    return {view:future,stream:{tracks:active,step:this.history.step},added};
  }
  observe(test,credit,moved,where){
    if(!test?.proof?.recalled)return;
    const c=this.counts;c.selected++;
    if(credit){c.credited++;return}
    if(!moved){c.denied++;return}
    if(!test.terminal){c.approach++;return}
    if(test.proof.destination===where){
      c.ended++;c.disconfirmed++;
      this.attempted.add(test.rememberedId);
    }
  }
}
