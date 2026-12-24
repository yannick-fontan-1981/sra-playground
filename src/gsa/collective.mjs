// Organize a joint investigation only where the public geometry and
// earlier contacts warrant it. Never prescribe a sequence or assume that
// opening a passage means the goal has been reached.
import { mixedField, oscillate, compareSites } from './polarity.mjs';
import { alignments, bridge, reserveTest } from './approach.mjs';
import { Capacity, lift } from './contact-strength.mjs';
import { partitions, sharedLocks, investigate, meeting, coveredButtons, release } from './rendezvous.mjs';
import { concealedReflectors, echoLayers } from './occluded-layers.mjs';
import { crossing } from './crossing.mjs';
import { stepsUsed } from './conditional-surfaces.mjs';

const key=p=>[p%64,p>>6].join();
const tile=(f,p)=>f.scene.tiles.get(key(p));
const cell=k=>{const [x,y]=k.split(',').map(Number);return x+64*y;};
const core=(f,p)=>f.shape.mask.map(i=>tile(f,p)?.pixels[i]).join();
const protectedBy=(f,p,control)=>tile(f,p)?.gate?.accent===tile(f,control)?.plateAccent;

export class Collective {
  constructor(knowledge,options) {
    this.k=knowledge;
    this.options=options;
    this.strength=new Capacity(this.k);
  }
  boundary(){
    this.enabled=false;
    this.investigation=undefined;
    this.mixed=undefined;
    this.surfaceCheck=undefined;
    this.registered=new Set();
  }
  engage(m,s,f,roles,claims,anchor){
    this.anchor=anchor;
    this.boundary();
    const {capacity,bounds}=this.strength.project(roles,m.capacity,claims);
    this.bounds=bounds;
    this.ordinary=claims.length>0;
    const informed=bounds.some(b=>b.proofs.length);
    // A body already holding a control is a live intervention. Do not
    // release it for a speculative shortcut on an uncalibrated field.
    const holding=s.actors.some(p=>f.scene.plates.includes(key(p)));
    const unexplained=m.gates.some(g=>g.closedWhenPressed&&g.control==null);
    if(!this.ordinary&&!informed&&(holding||unexplained))return false;
    if(!this.ordinary&&!(s.reflectors.length&&m.water.size&&
      (informed||echoLayers(m,s,f).length)))return false;
    this.enabled=true;
    this.tested=new Set();
    this.plates=f.scene.plates.map(cell);
    this.movable=new Set(s.loads.map(p=>core(f,p)));
    this.locks=sharedLocks(m,f);
    this.hidden=this.options.rendezvous?concealedReflectors(m,s,f):[];
    if(this.options.bounds)m.capacity=capacity;
    if(this.locks.length&&this.hidden.length){
      // The actual release will check whether the conjunction was needed.
      for(const {controls,doors} of this.locks){
        for(const g of m.gates)if(doors.includes(g.cell))
          g.opensWhen=x=>controls.every(p=>[...x.actors,...x.loads,...x.reflectors].includes(p));
      }
    }
    for(const t of this.hidden){
      m.floor.add(t.p);
      s.reflectors.push(t.p);
      m.arms.push(t.arms);
    }
    return true;
  }
  anticipate(m,s,f){
    if(this.enabled&&this.options.polar)this.mixed=mixedField(m,s,f);
    this.pressed=[];
    if(!this.enabled||!this.options.rendezvous||!s.subjects?.length)return;
    this.pressed=coveredButtons(m,s,f);
    if(!this.pressed.length)return;
    m.cancelAdjacentSubjects=true;
    for(const p of this.pressed){
      m.floor.add(p);
      s.subjects.push(p);
    }
    s.subjects.sort((a,b)=>a-b);
  }
  report(){
    if(!this.enabled)return {};
    return {bounds:this.bounds.map(t=>({min:t.min,max:Number.isFinite(t.max)?t.max:null,
      conflict:!!t.conflict,proofs:t.proofs})),concealed:this.hidden.map(t=>t.p)};
  }
  propose(m,s,who,left,guard) {
    if(!this.enabled)return;
    if(this.options.release&&this.pressed?.length&&s.subjects?.length){
      const clear=release(m,s,who,left,guard,this.pressed);
      if(clear)return {result:clear,method:'release',provenance:{controls:this.pressed,predictions:clear.tests}};
    }
    if(this.mixed){
      const result=oscillate({...m,nearestReflection:false},s,who,left,guard);
      if(result?.path?.length){
        m.nearestReflection=false;
        return {result,method:'alternate',provenance:{stable:result.stable,change:result.focus,marks:m.platforms}};
      }
    }
    const event=this.options.rendezvous&&this.locks.length&&this.hidden.length;
    if(event){
      const questions={hidden:this.hidden.some(t=>s.reflectors.includes(t.p)),body:!!s.subjects?.length};
      const q=investigate(m,s,who,left,guard,this.locks,this.plates,this.tested,questions);
      if(q){
        this.investigation={...q,end:q.path.at(-1).after};
        return {test:q.path,trial:{purpose:q.purpose,at:q.at,cost:stepsUsed(q.path,who)}};
      }
      const joint=meeting(m,s,who,left,guard,this.locks);
      if(joint)return {result:joint,method:'rendezvous',provenance:{launch:joint.launch,
        hold:joint.hold,via:joint.via,event:joint.event}};
    }
    if(this.ordinary||!this.options.project)return;
    if(this.options.approach){
      const plans=alignments(m,s).filter(p=>p.gap.length&&p.controls.length);
      if(plans.length&&s.subjects?.length){
        const controls=this.plates.filter(p=>!this.tested.has(p)&&!m.gates.some(g=>g.control===p));
        const q=reserveTest(m,s,who,left,guard,controls,plans[0],this.bounds);
        if(q){
          this.investigation={...q,end:q.path.at(-1).after};
          return {test:q.path,trial:{purpose:q.purpose,at:q.at,cost:stepsUsed(q.path,who)}};
        }
      }
      for(const request of plans.slice(0,3)){
        const found=bridge(m,s,who,left,guard,request);
        if(found)return {result:found,method:'bridge',provenance:{request,prefix:found.prefix}};
      }
    }
    // Give short, untested capacity changes a chance only on a frontier
    // where a train and a disconnected target can both be identified.
    const raise=this.options.bounds&&s.actors.some(p=>!partitions(m,s).has(p))?lift(m,s,this.bounds):[];
    const limit=Math.max(1800,Math.floor(24000/Math.max(1,s.actors.length-1)**3));
    const attempts=[];
    for(const h of [null,...raise]){
      const capacity=m.capacity.slice();
      if(h)capacity[h.actor]=h.next;
      // Requiring both beams to be clear is a conservative alternative
      // when asking whether a larger displacement will suffice.
      const test=h?{...m,capacity,nearestReflection:false}:m;
      const r=crossing(test,s,who,left,guard,{cap:limit,wet:4});
      attempts.push({capacity,nodes:r.nodes,nearest:test.nearestReflection});
      if(r.path?.length){
        if(h){m.capacity=capacity;m.nearestReflection=false;}
        return {result:r,method:'projected-route',provenance:{attempts}};
      }
    }
    return {failed:true};
  }
  reconcile(f,expected,loads,reflectors){
    if(!this.enabled)return;
    if(this.mixed)this.surfaceCheck=compareSites(this.mixed,f,loads,expected);
    for(const h of this.hidden){
      if(!reflectors.includes(h.p)&&expected.reflectors.includes(h.p)&&
        tile(f,h.p)?.pixels.join()===h.observed.join())reflectors.push(h.p);
    }
    for(const p of this.plates){
      if(!expected.actors.includes(p)&&!loads.includes(p)&&!reflectors.includes(p)&&
        this.movable.has(core(f,p)))loads.push(p);
    }
  }
  receive(trial){
    const {before,after,expected,model:m,field:f,ref,source,prior}=trial;
    this.strength.observe(trial);
    if(!this.enabled)return;
    if(this.surfaceCheck){
      const {unseen,conflict}=this.surfaceCheck;
      for(const t of this.mixed){
        const active=expected.loads.includes(t.control)||expected.actors.includes(t.control);
        const signature=[t.cell,active].join('/');
        if(unseen.includes(t.cell)||(!conflict.includes(t.cell)&&this.registered.has(signature)))continue;
        const id=this.k.expect({scope:'universe',subject:{control:t.control},relation:'surface-on-contact',
          object:{site:t.cell,activeWhenPressed:t.activeWhenPressed},when:{scene:this.anchor,active},
          alternative:'permanent surface or independent toggle'});
        this.k.justify(id,!conflict.includes(t.cell),{kind:'surface-return',ref,source});
        this.registered.add(signature);
      }
      if(conflict.length){this.mixed=undefined;this.surfaceCheck=undefined;return {contradiction:true};}
    }
    const q=this.investigation;
    if(!q||q.end!==expected)return;
    this.investigation=undefined;
    this.tested.add(q.at);
    const released=[];
    const occupied=['actors','loads','reflectors'].some(k=>after[k].includes(q.at));
    for(const p of [...before.reflectors,...before.loads,...(before.subjects??[])]){
      const gate=tile(f,p)?.gate;
      if(!gate||tile(prior,p)?.gate||!occupied||!protectedBy(f,p,q.at))continue;
      released.push(p);
      if(!m.gates.some(g=>g.cell===p))m.gates.push({cell:p,control:q.at,closedWhenPressed:!gate.open});
    }
    const id=this.k.expect({scope:source,subject:{site:q.at},relation:'reveals-remote-obstruction',
      object:q.purpose,when:{intervention:q.purpose},alternative:'pressure without visible distant effect'});
    if(occupied)this.k.justify(id,released.length>0,{kind:'site-test',ref,source,released});
    return {completed:true};
  }
}
