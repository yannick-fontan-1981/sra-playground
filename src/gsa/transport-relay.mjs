import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {assembly,centre,retain,readClocks} from './fitted-bodies.mjs';
import {board} from './terrain-panel.mjs';
import {compile,evolve,complete,pulses} from './impulse-dynamics.mjs';
import {experiment,measure,sight,positions,badge} from './impulse-experiments.mjs';
import {planServices} from './impulse-goals.mjs';

export function operate(m,s,op){
  if(op<5)return act(m.axes[op-1]);
  const i=op-5;
  return click(m.point(centre(m,m.parts[i],s.p[i])));
}
function interpret(m,c){
  if(numberOf(c)!==6)return m.axes.indexOf(numberOf(c))+1;
  for(const i of m.drivers){
    const a=m.parts[i],[x,y]=m.point(centre(m,a,m.s.p[i]));
    if(x===c.data.x&&y===c.data.y)return i+5;
  }
}
export class TransportRelay extends Investigation{
  constructor(k){super(k,'transport-relay');this.prior={}}
  recognize(b){
    if(![1,2,3,4,6].every(id=>licensed(b,id))||licensed(b,5))return;
    const m=assembly(b.rows,this.prior);
    if(!m)return;
    m.history=[];
    return compile(m);
  }
  decide(m,b){
    if(m.stopped)return;
    let trial=experiment(m);
    if(!trial){
      if(!m.reach)return;
      if(!m.plan){
        m.plan=planServices(m,b.left);
        m.index=0;
      }
      if(!m.plan)return;
      const service=m.plan.chain.find(k=>k.end>m.index);
      trial={op:m.plan.actions[m.index],why:service.kind,service};
    }
    const {op,why}=trial;
    trial.z??=evolve(m,m.s,op);
    if(!trial.z&&why!=='measure')return;
    m.candidate=trial;
    const z=trial.z,t=z?.s;
    const law=why==='clock'||z?.automatic?.length?'phase':m.loads.length?'bridge':'transport';
    return {command:operate(m,m.s,op),strength:.99,law,cost:m.plan?m.plan.actions.length-m.index:1,
      evidence:{why,op,from:m.s,reach:m.reach,stroke:m.stroke,links:trial.service,
        goals:m.goals.map(g=>g.p),search:m.plan?.examined,agenda:m.index===0?m.plan?.chain:undefined},
      forecast:t?{after:t,phase:pulses(m,t),mode:z.manual,payload:z.loaded,
        secondary:z.secondary,pulses:z.automatic,credit:complete(m,t)}:{transmit:trial.j,hold:trial.i}};
  }
  foresee(m,b,c,own){
    m.trial=undefined;
    const op=own?m.candidate.op:interpret(m,c);
    if(!op)return;
    const trial=own?m.candidate:{op,z:evolve(m,m.s,op)};
    const {z,why}=trial;
    if(!z&&why!=='measure')return;
    m.trial=trial;
    const t=z?.s??m.s;
    const flight={laws:['transport'],coherences:['C05','C07','C13','C21']};
    const access={laws:['bridge'],coherences:['C09','C19','C21','C28']};
    const tick={laws:['phase'],coherences:['C11','C12','C21','C22']};
    const tests=[{...flight,relation:'hollow-fits',expect:complete(m,t),read:(_,n,w)=>w,onCredit:true,
      rival:'a single filled outline or a control handoff completes the arrangement'}];
    if(why==='measure'){
      const before=positions(m,m.s,m.drivers);
      tests.push({...flight,relation:'separate-launcher-from-flight',expect:true,read:v=>v&&
        v.drivers.join()!==before.join()&&positions(m,t,[t.focus]).every(q=>v.drivers.includes(q)),
        rival:'contact stops both bodies or takes both with it'});
      return tests;
    }
    tests.push({...flight,relation:'steerable-footprints',expect:positions(m,t,m.drivers),
      read:v=>v?.drivers,prior:this.experience.get('transport'),
      rival:'the pilot passes a separator directly or follows the transported body'});
    if(!m.initial)tests.push({...flight,relation:'control-badge',expect:[t.focus],
      read:v=>v&&badge(m,v.g,t),rival:'the first or last body moved acquires control'});
    if(m.loads.length)tests.push({...access,relation:'passive-silhouettes',
      expect:positions(m,t,m.loads),read:v=>v?.loads,prior:this.experience.get('transport'),
      rival:'the bounding rectangle transmits a force even through an empty corner'});
    if(m.pumps.length){
      tests.push({...tick,relation:'clock-fronts',expect:pulses(m,t),
        read:v=>v&&readClocks(m,v.g,t).map(q=>q?.tick),prior:this.experience.get('phase'),
        rival:'a switch advances time or a blocked motion freezes it'});
      tests.push({...tick,relation:'transportable-source',expect:positions(m,t,m.pumps),
        read:v=>v?.pumps,rival:'the automatic source is fixed or moves with its payload'});
    }
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!credit&&m.trial){
      const g=board(m,next.rows);
      return {g,...sight(m,g)};
    }
  }
  revise(m,b,c,next,credit,own,v,results){
    const trial=m.trial;
    if(credit||!trial||!v){if(!credit)m.stopped=true;return}
    if(!own)m.plan=undefined;
    const t=measure(m,trial,v,next);
    if(!t||results.some(x=>x.matched===false)){
      m.stopped=true;
      return;
    }
    m.history.push(m.s);m.s=t;
    if(m.plan)m.index++;
    this.prior=retain(m);
    for(const r of results)if(r.matched){
      if(['separate-launcher-from-flight','passive-silhouettes'].includes(r.relation)&&
          (trial.z?.loaded>=0||trial.why==='measure'))this.experience.set('transport',r.proof);
      if(r.relation==='clock-fronts'&&m.stroke)this.experience.set('phase',r.proof);
    }
  }
  restore(m,b,c){
    if(c?.host!=='undo'||!m.history.length)return false;
    const s=m.history.pop();
    const view=sight(m,board(m,b.rows));
    if(['loads','drivers','pumps'].some(group=>view[group].join()!==positions(m,s,m[group]).join()))return false;
    m.s=s;m.stopped=false;m.plan=undefined;
    return true;
  }
}
