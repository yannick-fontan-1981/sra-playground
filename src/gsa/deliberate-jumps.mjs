import {act,click,licensed,Investigation} from './law-program.mjs';
import {readBasis,orientations} from './visual-axes.mjs';
import {readLandingWorld,landingModels,observeLanding,matchesLanding,surfaceMotif,surfaceRole} from './landing-policy.mjs';
import {measureAllowance} from './landing-search.mjs';
import {indexJumps,priorities,denial} from './jump-atlas.mjs';
import {findMeter,predict,visibleReturn,tests} from './jump-projection.mjs';

const liveBudget=(m,b)=>Math.min(b.left,m.bounds.high-m.elapsed);
const signature=(world,g)=>surfaceMotif(world.scene,world.opening,g);
const agrees=(t,value,credit)=>{
  const a=t.read(value,null,credit);
  return a==null|| (t.compare?t.compare(a,t.expect):JSON.stringify(a)===JSON.stringify(t.expect));
};

export class DeliberateJumps extends Investigation{
  constructor(k,options={}){super(k,'deliberate-jumps');this.effects=new Map();this.options=options}
  recognize(b){
    if(!licensed(b,6)||b.o.available_action_refs.some(a=>!['ACTION6','ACTION7'].includes(a)))return;
    const basis=readBasis(b.rows);
    if(!basis?.ticks||basis.reverseX==null)return;
    const {local,point}=orientations(b.rows,basis).next().value;
    const world=readLandingWorld(local,this.transfer);
    if(!world)return;
    const meter=findMeter(world);
    if(!meter)return;
    const {scene}=world;
    const observed=observeLanding(world,local);
    const remembered=scene.groups.map(g=>this.options.motifs===false?null:this.effects.get(signature(world,g)));
    const live=landingModels(scene).filter(t=>matchesLanding(world,t,observed));
    if(!live.length)return;
    for(const t of live){
      const kinds=scene.groups.map(g=>surfaceRole(t.role,g));
      t.support=kinds.filter((v,i)=>v===remembered[i]).length;
      // A repeated bicolour control suggests an inversion. Two homologous
      // sites suggest a pair. A repeated fault may make a site scarce.
      // Keep ordinary ground and static gates as competing explanations.
      t.prior=Number(t.role.toggle)+kinds.reduce((n,v,i)=>
        n+Number(v===(scene.groups[i].length===2?'link':'limited')),0);
      if(this.options.associations===false)t.prior=0;
      t.kinds=kinds;
    }
    return {world,basis,point,live,meter,remembered,history:[],elapsed:0,
      bounds:{low:1,high:Infinity},shown:meter.width,offers:observed.offers,denied:new Set()};
  }
  decide(m,b){
    if(m.stopped)return;
    const best=priorities(m,liveBudget(m,b));
    if(!best){
      if(!m.elapsed||!licensed(b,7))return;
      const route=priorities({...m,offers:m.world.scene.invitations(m.world.opening),
        live:m.live.map(t=>({...t,state:t.model.initial}))},Math.min(b.left-1,m.bounds.high));
      if(!route)return;
      return {law:'reservation',command:act(7),cost:1+route.p.cost,strength:.997,
        evidence:{restart:true,route:route.path,remaining:b.left}};
    }
    const {p,t,path,choices,distinct}=best,a=path[0],s=p.next;
    const law=a.picked.length?'latch':a.changed?'conditional':a.via?'transport':
      a.lost.length||choices.some(u=>!u.viable)?'reservation':'passage';
    return {law,command:click(m.point(p.d)),cost:p.cost,strength:.997,
      evidence:{displacement:m.world.scene.offset,origin:t.state,receiver:m.world.scene.goal,
        hypotheses:m.live.length,transferred:t.support,discriminates:distinct,trajectory:path,
        assumptions:{toggle:t.role.toggle,groups:t.kinds},allowance:[m.bounds.low,
          Number.isFinite(m.bounds.high)?m.bounds.high:null],elapsed:m.elapsed,
        actions:choices.map(q=>({site:q.d,viable:q.viable,least:Number.isFinite(q.cost)?q.cost:null,
          budgetCertain:q.cost<=Math.min(b.left,m.bounds.low-m.elapsed),
          reason:!Number.isFinite(q.cost)?'no continuation':q.viable?'within current bound':'over budget'}))},
      forecast:{entry:p.d,arrival:s.at,offers:t.model.highlights(s),credit:t.model.won(s)}};
  }
  foresee(m,b,c,own){
    m.questions=m.live.map(t=>{
      const z=predict(m,t,c);
      return {t,z,checks:tests(m,z)};
    });
    const assumptions=own?.evidence.assumptions;
    const active=m.questions.find(({t})=>assumptions&&t.role.toggle===assumptions.toggle&&
      t.kinds.join()===assumptions.groups.join())??
      m.questions.slice().sort((a,b)=>b.t.support-a.t.support||b.t.prior-a.t.prior)[0];
    if(!active)return;
    return active.checks.map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return visibleReturn(m,c,n,w)}
  revise(m,b,c,n,w,own,o,checks){
    const before=m.live.length;
    const old=m.live.map(t=>({t,state:t.state}));
    m.history.push({old,elapsed:m.elapsed,shown:m.shown});
    const supported=o?m.questions.filter(({checks})=>checks.every(t=>agrees(t,o,w))):[];
    if(!supported.length){
      m.stopped=true;
      for(const {t,z}of m.questions)if(z.d)m.denied.add(denial(t,z.d));
      if(own&&!w)return {blocked:true,learned:true,back:1,reason:'no surviving explanation of the complete landing'};
      return;
    }
    const reset=['restored','restart'].includes(o.raw);
    for(const {t,z}of supported)t.state=reset?t.model.initial:z.s;
    m.live=supported.map(a=>a.t);
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    if(o.accepted){
      const inferred=measureAllowance(m.bounds,m.meter.width,m.elapsed+1,o.shown);
      if(inferred)m.bounds=inferred;
      m.elapsed++;
    }
    const {scene}=m.world;
    if(w){
      if(m.elapsed>=2&&this.options.transfer!==false){
        this.transfer={offset:scene.offset,pair:m.world.collection?.signature??this.transfer?.pair};
        for(const [i,g]of scene.groups.entries()){
          const consensus=new Set(m.live.map(t=>t.kinds[i]));
          if(consensus.size===1)this.effects.set(signature(m.world,g),[...consensus][0]);
        }
      }
      return;
    }
    if(reset)m.elapsed=0;
    m.shown=o.current;
    m.offers=reset?scene.invitations(m.world.opening):o.v.offers;
    if(own&&!reset&&n.canUndo){
      const exhausted=m.live.every(t=>{
        t.atlas??=indexJumps(t.model);
        return !t.atlas.cut&&t.atlas.lookup(t.state)?.distance>liveBudget(m,n);
      });
      if(exhausted)return {blocked:true,learned:true,back:1,
        reason:'legal landing exhausted the last affordable continuation'};
    }
    return {survived:m.live.length,eliminated:before-m.live.length};
  }
  restore(m,b,op){
    const reset=op?.host==='reset',last=m.history.pop();
    if(!reset&&!last)return false;
    const g=orientations(b.rows,m.basis).next().value.local;
    const o=observeLanding(m.world,g);
    if(!o)return false;
    for(const t of m.live){
      t.state=reset?t.model.initial:last.old.find(q=>q.t===t)?.state;
      if(!t.state||!matchesLanding(m.world,t,o))return false;
    }
    if(reset)m.history=[];
    m.shown=reset?m.meter.width:last.shown;
    m.elapsed=reset?0:last.elapsed;m.offers=o.offers;m.stopped=false;
    return true;
  }
}
