// Local transfer of interaction concepts. Only the preceding observations
// of this pilot can license a hypothesis in a new scene. Never read the
// benchmark name, ordinal, budget table, or the outcome of a later step.
import { RemoteTrace } from './remote-trace.mjs';
import { relativeOrder, orderControls } from './relative-order.mjs';
import { indirectBodies } from './pressure-chain.mjs';
import { Roster } from './reduced-roster.mjs';
import { Collective } from './collective.mjs';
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
    if(options.remoteTrace)this.remoteTrace=new RemoteTrace(this.k);
    this.footing=new SupportEvidence(this.k);
    if(options.condense)this.roster=new Roster(this.k);
    if(options.collective)this.group=new Collective(this.k,options);
    this.boundary();
  }
  credit(proposal,ref){this.roster?.credit(proposal,ref);}
  recover(o,rows,surplus=false){
    if(surplus&&!this.options.recallShape)return;
    return this.roster?.recover(o,rows,this.options.recallShape);
  }
  boundary(){
    this.roster?.boundary();
    this.footing.boundary();
    this.group?.boundary();
    this.model=undefined;
    this.plan=undefined;
    this.pending=false;
    this.applied=undefined;
    this.active=false;
    this.retry=0;
  }
  prepare(m,s,f,roles,ref){
    if(this.options.relative&&s.actors.length===m.goals.length){
      const basis=this.basis??relativeOrder(s,cell(f.scene.active.cell));
      if(basis&&!this.basis)this.basis={...basis,source:ref};
      orderControls(m,this.basis);
      // Points of equal geometric cost can belong to different causal
      // routes. Keep the public actor frame for the *backward* search too.
      if(this.options.relativeWalk&&this.basis)m.routeAxes=this.basis.axes;
      if(this.options.relativePose&&this.basis)m.poseAxes=this.basis.axes;
    }
    if(this.model===m)return;
    this.model=m;
    this.active=false;
    this.plan=undefined;
    if(s.actors.length!==m.goals.length)return;
    this.roster?.propose(f,ref);
    // Axes are factorial. Keep the same opportunity detector in the
    // control arm, but withhold the inferred transitions from planning.
    const candidates=this.studies.retrieve(roles);
    const claims=this.options.induction?candidates:[];
    if(!this.group?.engage(m,s,f,roles,claims,ref)&&!candidates.length)return;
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
    const substrate=this.options.supports&&this.group?.exchanges&&this.footing.available(m,s,f);
    if(surfaces.length||substrate)m.observedLoadSupport=true;
    const conditional=this.options.control&&conditionalField(m,s,f,!!this.displacement);
    this.paint=surfacePaint(m,f);
    const unknown=this.options.masked&&this.group?.exchanges&&
      (s.reflectors.length||this.options.chain&&m.gates.length&&m.platforms?.length);
    const extra=this.options.layers&&m.plate!=null&&(unknown||m.gates.length&&s.reflectors.length)?unclassified(m,f):[];
    this.subjectMarks=new Set();
    if(extra.length&&extra.length<=4){
      s.subjects=extra;
      for(const p of extra){m.floor.add(p);this.subjectMarks.add(mark(f,p));}
    }
    this.group?.anticipate(m,s,f,this.displacement);
    this.applied={claims,patches,surfaces,...(this.basis?{basis:this.basis}:{}),...(substrate?{substrate}:{}),subjects:s.subjects??[],...conditional,...this.group?.report(),
      ...(this.roster?.using?{destination:this.roster.using}:{}),
      ...(conditional?.effect?{analogue:this.displacement}:{})};
  }
  route(m,s,who,left,guard) {
    if(!this.active||!this.pending||!this.options.combinations)return;
    this.pending=false;
    this.plan=undefined;
    const obligations=cuts(m,s);
    const tests=[];
    const attempt=(method,r,details)=>{
      const path=r?.path;
      const cost=path?.length?stepsUsed(path,who):null;
      tests.push({method,cost,...(r?.nodes!=null?{expanded:r.nodes}:{})});
      if(cost===null||cost>left||!m.goals.every(p=>path.at(-1).after.actors.includes(p)))return;
      this.plan={from:this.origin,method,tests,obligations,...this.applied,...details};
      this.path=new WeakSet(path);
      return path;
    };
    const joint=this.group?.propose(m,s,who,left,guard);
    if(joint?.test){
      this.questionSteps=new WeakSet(joint.test);
      this.trial={from:this.origin,...joint.trial,alternative:'no remote effect'};
      return joint.test;
    }
    if(joint?.result)return attempt(joint.method,joint.result,joint.provenance);
    if(joint?.failed)return;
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
    this.group?.reconcile(field,expected,objects,mirrors);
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
    if(this.group?.enabled&&mirrors.length===m.arms.length&&mirrors.every(p=>tile(field,p)?.mirror)){
      const pool=mirrors.slice();
      const order=m.arms.map(arms=>{
        const index=pool.findIndex(p=>tile(field,p).mirror.every(([x,y])=>arms.includes(x+y*64)));
        return index<0?undefined:pool.splice(index,1)[0];
      });
      if(!pool.length)mirrors.splice(0,mirrors.length,...order);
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
    this.remoteTrace?.observe({role,actor,axis,before,after,prior,field,ref,source});
    // Sample the public marks, including those now on a control. Omitting
    // an observed body from the return would fabricate a release on every
    // unchanged frame. Its simulated location is not evidence of occupancy.
    if(this.options.closure&&this.subjectMarks?.size&&this.model===model&&before.subjects?.length){
      after.subjects=[...field.scene.tiles.keys()].map(cell).filter(p=>this.subjectMarks.has(mark(field,p)));
    }
    const probe=this.group?.receive({role,actor,axis,before,after,model,ref,source,field,prior,expected});
    if(probe?.completed){this.pending=true;this.plan=undefined;}
    if(probe?.rebuilt){
      this.applied.observedCorrection=probe.rebuilt.id;
      this.masks.splice(probe.rebuilt.device,1);
      return {rebuilt:true};
    }
    if(probe?.contradiction){this.plan=undefined;return {};}
    const external=this.options.chain?indirectBodies(model,before,after):undefined;
    this.studies.observe({role,actor,axis,before,after,model,ref,source,external});
    if(this.active&&this.options.online&&axis&&after.actors[actor]===before.actors[actor]+axis){
      const origin=before.actors[actor];
      const pulled=before.loads.includes(origin-axis)&&after.loads.includes(origin)&&
        !after.loads.includes(origin-axis);
      if(pulled&&!model.pull?.[actor]){
        const claim=this.studies.retrieve([role])[0];
        if(claim){
          model.pull??=[];
          model.pull[actor]=true;
          this.applied.claims.push({...claim,actor,from:ref});
        }
      }
    }
    if(this.options.supports)this.footing.witness(before,after,field,ref,this.options.reciprocal?prior:undefined);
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
    if(this.group?.pressed?.length&&expected.subjects?.length<before.subjects?.length){
      const seen=[...field.scene.tiles.keys()].map(cell).filter(p=>this.subjectMarks.has(mark(field,p))).sort((a,b)=>a-b);
      const id=this.k.expect({scope:this.origin,subject:'projected contact',relation:'cancels-in-pairs',
        object:'marked bodies',when:{pose:before.subjects},alternative:'ordinary displacement'});
      const agrees=seen.join()===expected.subjects.join();
      this.k.justify(id,agrees,{kind:'paired-projection',source,ref,seen,expected:expected.subjects});
      if(!agrees){
        model.cancelAdjacentSubjects=false;
        this.pending=true;
        this.plan=undefined;
        return {observed:seen};
      }
    }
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
  question(step){return this.questionSteps?.has(step)?{probe:this.trial}:{};}
  evidence(step){
    const inference=this.plan&&this.path.has(step)?this.plan:this.remoteTrace?.paths.get(step);
    return inference?{inference}:{};
  }
}

export function actorStudy(world) {
  if(world?.options?.study&&world.knowledge)return new ActorStudy(world);
}
