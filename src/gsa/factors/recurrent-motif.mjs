// A lesson is a moving fragment and a unit of distance. It has neither
// an address nor a destination. At a boundary a known form can move to
// another place, turn, change pigment or change sampling period.
import {grain} from './scene.mjs';
import {orbit,emblems,shapeParts} from './marks.mjs';
import {tiles} from './tiling.mjs';
import {annotate,rate} from './facets.mjs';
import {support} from './grounds.mjs';

export const motifCounts=()=>Object.fromEntries(
  'retained repeated considered compatible absent competing proposed changed scaled accepted tested matched refuted selected predicted fulfilled premature credits'.split(' ').map(k=>[k,0]));

// Reduce a mask only if every reduced pixel corresponds to a complete
// block of identical ownership in the observed fragment.
export function motif(mask,d,step){
  if(!Number.isSafeInteger(step)||step<=0||d%step!==0||!mask.length)return;
  const width=d/step;
  if(width<2||mask.length>=d*d)return;
  const small=new Set();
  for(const n of mask){
    if(!Number.isSafeInteger(n)||n<0||n>=d*d)return;
    small.add(Math.floor(n/d/step)*width+Math.floor((n%d)/step));
  }
  if(small.size*step*step!==mask.length)return;
  return width+'/'+orbit([...small],width);
}

export class MovingRoles{
  constructor(counts=motifCounts()){
    this.counts=counts;this.forms=[];
  }
  boundary(){this.observed=undefined}
  observe(view,tone,scene,cell){
    if(view?.tracked||!cell)return;
    const first=shapeParts(view.active.lines).find(t=>t.tone===tone);
    if(!first||!shapeParts(cell.lines).some(t=>t.tag===first.tag))return;
    const step=grain(scene);
    if(this.observed?.source!==view){
      this.observed={source:view,support:new Set(),view:{d:view.d,floor:view.floor,
        active:{fragments:[first]},tracked:{tag:first.tag,tone,step}}};
    }
    this.observed.support.add(cell.p.join(','));
  }
  credit(view){
    if(view?.tracked)this.save(view);
    else if(this.observed?.source===view&&this.observed.support.size>=2)this.save(this.observed.view);
  }
  save(view){
    if(!view?.tracked)return;
    const {tag,tone,step=1}=view.tracked;
    const part=view.active.fragments.find(p=>p.tag===tag);
    if(!part)return;
    const form=motif(part.mask,view.d,step);
    if(!form)return;
    const item=this.forms.find(z=>z.form===form&&z.tone===tone);
    if(item){this.counts.repeated++;item.hits++;return}
    // Retain only a bounded set of feature descriptions from this run.
    this.forms.push({form,width:view.d/step,pitch:view.d,tone,floor:view.floor,hits:1});
    this.counts.retained++;
    if(this.forms.length>8)this.forms.shift();
  }
  propose(s,roles,known,build){
    const m=this.counts;
    if(!this.forms.length)return;
    m.considered++;
    const step=grain(s),views=[];
    for(const d of new Set(this.forms.map(f=>f.width*step))){
      const map=tiles(s,d);
      if(!map)continue;
      const models=this.forms.filter(f=>f.width*step===d);
      const grid=annotate(emblems(map)),candidates=new Map();
      for(const [tag,locations]of grid.signs){
        if(locations.length!==1)continue;
        const active=locations[0],part=active.fragments.find(p=>p.tag===tag);
        const shape=motif(part.mask,d,step);
        if(!shape)continue;
        for(const f of models){
          if(f.form!==shape)continue;
          const changed=f.tone!==part.tone;
          const floor=support(grid,active,changed?undefined:known);
          if(floor==null||floor===part.tone)continue;
          const guards=[],score=rate(roles?.actor,active,guards);
          const evidence=Number(!changed)+Number(f.floor===floor);
          const view={d,phase:grid.phase,m:grid,active,floor,guards,score,
            tracked:{tag,tone:part.tone,step,inherited:true,changed,scaled:d!==f.pitch}};
          const key=active.p.join(',');
          const previous=candidates.get(key);
          if(!previous||previous.evidence<evidence)candidates.set(key,{view,evidence});
        }
      }
      views.push(...candidates.values());
    }
    m.compatible+=views.length;
    if(!views.length){m.absent++;return}
    views.sort((a,b)=>b.evidence-a.evidence);
    if(views[1]?.evidence===views[0].evidence){m.competing++;return}
    const {view}=views[0];
    m.proposed++;
    const map=build(view,view.tracked.changed?undefined:known);
    if(!map)return;
    m.accepted++;
    m.changed+=+view.tracked.changed;m.scaled+=+view.tracked.scaled;
    return map;
  }
}
