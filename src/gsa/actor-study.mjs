// Local transfer of interaction concepts. Only the preceding observations
// of this pilot can license a hypothesis in a new scene. Never read the
// benchmark name, ordinal, budget table, or the outcome of a later step.
import { Dispositions } from './interaction-concepts.mjs';
import { disclose, echoLayers, hiddenReflector, unclassified } from './occluded-layers.mjs';
import { SupportEvidence, conditionalField, prepareSurface, stepsUsed, surfacePaint, distinguishPaint } from './conditional-surfaces.mjs';
import { serializeGoals } from './serial-planning.mjs';
import { crossing } from './crossing.mjs';
import { cuts, secure } from './dependencies.mjs';

const key=p=>[p%64,p>>6].join();
const cell=k=>{const [x,y]=k.split(',').map(Number);return x+y*64;};
const tile=(f,p)=>f.scene.tiles.get(key(p));
const remove=(a,p)=>{if(a.includes(p))a.splice(a.indexOf(p),1);};
const occupied=(s,p)=>['actors','reflectors','loads','subjects'].some(k=>s[k]?.includes(p));
const mark=(f,p)=>f.shape.mask.map(i=>tile(f,p)?.pixels[i]).join();
const increase=(prior,current)=>current.filter(p=>!prior.includes(p));

export class ActorStudy {
  constructor({knowledge,options}) {
    this.k=knowledge;
    this.options=options;
    this.studies=new Dispositions(this.k);
    this.footing=new SupportEvidence(this.k);
    this.boundary();
  }
  boundary(){
    this.footing.boundary();
    this.model=undefined;
    this.plan=undefined;
    this.pending=false;
    this.applied=undefined;
    this.active=false;
    this.retry=0;
  }
  prepare(m,s,f,roles,ref){
    if(this.model===m)return;
    this.model=m;
    this.active=false;
    this.plan=undefined;
    if(s.actors.length!==m.goals.length)return;
    // Axes are factorial. Keep the same opportunity detector in the
    // control arm, but withhold the inferred transitions from planning.
    const candidates=this.studies.retrieve(roles);
    if(!candidates.length)return;
    const claims=this.options.induction?candidates:[];
    this.active=true;
    this.pending=true;
    this.origin=ref;
    this.retry=0;
    m.pull=[...(m.pull??[])];
    for(const c of claims){
      m.pull[c.actor]=true;
      if(c.resist)m.capacity[c.actor]=0;
    }
    this.masks=s.reflectors.map(p=>tile(f,p)?.pixels);
    const patches=this.options.layers?disclose(m,s,f):[];
    const surfaces=this.options.supports?this.footing.apply(m,s,f):[];
    if(surfaces.length)m.observedLoadSupport=true;
    const conditional=this.options.control&&conditionalField(m,s,f,!!this.displacement);
    this.paint=surfacePaint(m,f);
    const extra=this.options.layers&&m.plate!=null&&m.gates.length&&s.reflectors.length?unclassified(m,f):[];
    this.subjectMarks=new Set();
    if(extra.length&&extra.length<=4){
      s.subjects=extra;
      for(const p of extra){m.floor.add(p);this.subjectMarks.add(mark(f,p));}
    }
    this.applied={claims,patches,surfaces,subjects:s.subjects??[],...conditional,
      ...(conditional?.effect?{analogue:this.displacement}:{})};
  }
  route(m,s,who,left,guard) {
    if(!this.active||!this.pending||!this.options.combinations)return;
    this.pending=false;
    this.plan=undefined;
    const obligations=cuts(m,s);
    const tests=[];
    const attempt=(method,r)=>{
      const path=r?.path;
      const cost=path?.length?stepsUsed(path,who):null;
      tests.push({method,cost,...(r?.nodes!=null?{expanded:r.nodes}:{})});
      if(cost===null||cost>left||!m.goals.every(p=>path.at(-1).after.actors.includes(p)))return;
      this.plan={from:this.origin,method,tests,obligations,...this.applied};
      this.path=new WeakSet(path);
      return path;
    };
    // Several simultaneous cuts and unknown bodies make an inexpensive
    // pressure experiment more informative than a blind joint search.
    if(obligations.length>1&&s.subjects?.length)return;
    let path;
    if(m.platforms?.length){
      path=attempt('preserve-access',prepareSurface(m,s,who,left,guard));
      if(path)return path;
    }
    if(obligations.length>1){
      path=attempt('maintain-controls',secure(m,s,who,left,guard,obligations));
      if(path)return path;
    }
    if(!s.subjects?.length){
      path=attempt('serialize',{path:serializeGoals(m,s,who,left,guard,{cap:5000})});
      if(path)return path;
    }
    const uncertain=!!s.subjects?.length;
    for(const wet of uncertain?[4,1]:[1,4]){
      path=attempt(wet===1?'joint':'joint-with-gaps',crossing(m,s,who,left,guard,
        {cap:uncertain?43000:20000,wet}));
      if(path)return path;
    }
  }
  reconcile(m,expected,field,prior,objects,mirrors) {
    if(!this.active||!this.options.layers)return;
    distinguishPaint(this.paint,field,objects);
    const proposals=echoLayers(m,{...expected,loads:objects.slice()},field);
    for(const {at} of proposals)if(!expected.loads.includes(at))remove(objects,at);
    const index=expected.reflectors.findIndex(p=>!mirrors.includes(p));
    if(index!==-1){
      const p=hiddenReflector(field,prior,expected.reflectors,mirrors,this.masks[index]);
      if(p!=null){
        mirrors.push(p);
        remove(objects,p);
      }
    }
    if(mirrors.length===expected.reflectors.length&&mirrors.every(p=>expected.reflectors.includes(p))){
      // Preserve the association of different orientations, even when
      // their raster order reverses. Disallow a mismatched orientation.
      const order=expected.reflectors;
      const orientation=t=>t.mirror?.map(([x,y])=>x+y*64);
      if(order.every((p,i)=>{
        const a=orientation(tile(field,p));
        return !a||a.every(d=>m.arms[i].includes(d));
      }))mirrors.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
    }
  }
  observe({role,actor,axis,before,after,model,ref,source,field,prior,expected,select}){
    if(select)return;
    this.studies.observe({role,actor,axis,before,after,model,ref,source});
    if(this.options.supports)this.footing.witness(before,after,field,ref);
    const pressed=prior.scene.plates.map(cell).filter(p=>!occupied(before,p)&&occupied(after,p));
    // A load left its site and an adjacent obstruction became visible
    // during a remote intervention. This is an analogy, not proof that
    // another control has the same effect.
    if(this.options.control&&pressed.length===1){
      const control=pressed[0];
      for(const p of before.loads){
        const gate=tile(field,p)?.gate;
        if(after.loads.includes(p)||!gate||gate.open||gate.accent!==tile(prior,control)?.plateAccent)continue;
        if(Math.abs(p%64-control%64)+Math.abs((p>>6)-(control>>6))<2)continue;
        if(!increase(before.loads,after.loads).length&&!increase(before.supports,after.supports).length)continue;
        this.displacement=this.k.expect({subject:'pressure',scope:'universe',relation:'displaces-load',
          when:{under:'matching obstruction'},object:'occupied site',alternative:'independent or spontaneous motion'});
        this.k.justify(this.displacement,true,{kind:'coupled-change',source,ref,control,origin:p});
      }
    }
    if(!this.active)return;
    let absent;
    if(expected.subjects?.length){
      const matches=p=>this.subjectMarks.has(mark(field,p));
      const gone=expected.subjects.filter(p=>!matches(p));
      if(gone.length){
        const seen=[...field.scene.tiles.keys()].map(cell).filter(matches);
        absent=seen.filter(p=>!expected.subjects.includes(p)).length?undefined:gone;
        if(absent?.length){
          const id=this.k.expect({subject:'unclassified body',scope:this.origin,relation:'persists',
            when:{pressed},object:absent,alternative:'removed or concealed by a control'});
          this.k.justify(id,false,{kind:'appearance-lost',source,ref});
          for(const p of absent){
            const gate=tile(field,p)?.gate;
            const control=pressed.find(q=>tile(prior,q)?.plateAccent===gate?.accent);
            if(gate&&control!=null&&!model.gates.some(g=>g.cell===p))
              model.gates.push({cell:p,control,closedWhenPressed:!gate.open});
          }
        }
      }
    }
    const refresh=!!absent?.length||
      (pressed.length>0&&increase(expected.loads,after.loads).length>0);
    if(refresh&&++this.retry<=4){
      this.pending=true;
      this.plan=undefined;
      return {absent};
    }
  }
  evidence(step){return this.plan&&this.path.has(step)?{inference:this.plan}:{};}
}

export function actorStudy(world) {
  if(world?.options?.study&&world.knowledge)return new ActorStudy(world);
}
