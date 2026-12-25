import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {site,readScene,registerControls,scan,continueScan,cycleWitness,same} from './support-cycle.mjs';
import {itinerary,forecast,rejected} from './support-search.mjs';
import {sorted} from './terrain-panel.mjs';

export function button(m,a){
  if(a.kind==='portal')return m.transit;
  if(a.kind==='arm')return m.rail.pad[a.d];
  if(a.kind==='latch')return m.latch;
  return m.keys.get(a.id);
}
export function request(m,a){
  return a.kind==='walk'?act(m.axes[a.d-1]):click(button(m,a).key);
}
function interpret(m,c){
  const d=m.axes.indexOf(numberOf(c))+1;
  if(d)return {kind:'walk',d};
  if(numberOf(c)!==6)return;
  const options=m.controllers.map(({key},i)=>({kind:'phase',i,id:key.id}));
  if(m.transit)options.push({kind:'portal'});
  if(m.latch)options.push({kind:'latch'});
  if(m.rail)for(let d=1;d<=4;d++)options.push({kind:'arm',d});
  return options.find(a=>{
    const k=button(m,a);
    const x=Math.abs(c.data.x-k.key[0]),y=Math.abs(c.data.y-k.key[1]);
    return 2*x<(m.basis.swap?k.h:k.w)&&2*y<(m.basis.swap?k.w:k.h);
  });
}
const marks=v=>v?.device&&[v.device.arm,v.device.held];
const bridge=v=>v?.platform&&[v.platform.node,v.platform.turned];
const pressed=(m,p)=>m.rail?.pad.findIndex(k=>k?.stations?.includes(p));
const equipped=(m,v)=>{
  if(!v)return;
  return m.rail.pad.slice(1).findIndex(k=>v.g[k.y][k.x]===k.tint)+1;
};
function consume(m,p){
  const pending=[p];
  for(const q of pending)if(m.unclaimed.delete(q))
    for(const dx of [-1,1,m.w,-m.w])if(m.unclaimed.has(q+dx))pending.push(q+dx);
}
export class CoupledSupports extends Investigation{
  constructor(k){super(k,'coupled-supports');this.prior={}}
  recognize(b){
    if(![1,2,3,4,6].every(id=>licensed(b,id))||licensed(b,5))return;
    const m=site(b.rows,this.prior);
    if(!m)return;
    const {actor,exit,floor}=m;
    this.prior={actor,exit,floor};m.rejected=new Set();
    return m;
  }
  decide(m,b){
    if(m.stuck)return;
    let op=scan(m);
    if(!op){
      m.plan??=itinerary(m,b.left);
      op=m.plan?.actions[0];
    }
    if(!op)return;
    const exploring=op.kind==='scan';
    const z=exploring?undefined:forecast(m,m.s,op);
    const command=request(m,op);
    m.proposed=op;
    const law=op.kind==='portal'?'conditional':op.kind==='arm'||op.kind==='latch'?'attachment':
      m.plan?.why==='obtain-control'||exploring?'preparation':'passage';
    return {command,law,strength:.99,cost:exploring?1:m.plan.actions.length,
      evidence:{op,from:m.s,goal:m.target,unclaimed:sorted(m.unclaimed),cycles:cycleWitness(m),
        purpose:exploring?'identify-period-and-support':m.plan.why,via:m.plan?.end,
        configurations:m.plan?.configurations,explored:m.plan?.visited},
      forecast:z?{after:z.s,lost:z.lost,gained:z.gained,fell:z.fell,credit:z.credit}:
        {independent:true,phase:m.study.readings.length}};
  }
  foresee(m,b,c,own){
    const op=own?m.proposed:interpret(m,c);
    m.intent=undefined;
    if(!op)return;
    const sampling=op.kind==='scan';
    const z=sampling?undefined:forecast(m,m.s,op);
    const t=z?.s??m.s;
    m.intent={op,z,t};
    const access={laws:['preparation'],coherences:['C09','C10','C21','C25']};
    const path={laws:['passage'],coherences:['C05','C06','C26','C27']};
    const joint={laws:['attachment','conditional'],coherences:['C04','C08','C12','C13','C21','C26']};
    const tests=[
      {...path,relation:'surviving-stance',expect:t.p,read:v=>v?.actor,prior:this.experience.get(op.kind),
        rival:'the moving floor carries its occupant or the linked controls act in sequence on an unsafe support'},
      {...path,relation:'destination-contact',expect:!!z?.credit,onCredit:true,read:(_,n,w)=>w,
        rival:'acquiring a command or moving the tool to the target already wins'},
      {...access,relation:'acquire-remote-command',expect:m.unclaimed.has(t.p),
        read:v=>v?.keys?.some(k=>!m.keys.has(k.id)),prior:this.experience.get('new-key'),
        rival:'a small motif only provides permission while occupied or is a static decoration'}
    ];
    if(sampling)tests.push({...access,relation:'active-reconfiguration',expect:true,read:v=>v&&
      (!same(m.scene.walk,v.walk)||[...m.codes.keys()].some(q=>m.scene.codes.get(q)!==v.codes.get(q))),
      rival:'the available region is a decoration or depends on a local control'});
    if(z&&op.kind==='phase'){
      const k=m.controllers[op.i];
      if(k.affected.length)tests.push({...path,relation:'joint-support-phase',
        expect:k.affected.filter(p=>z.view.walk.has(p)),
        read:v=>v&&k.affected.filter(p=>v.walk.has(p)),
        rival:'only the nearest member changes or the intermediate phase is skipped'});
      if(k.codes){
        const visible=sorted(z.view.codes.keys()).filter(q=>q!==t.p);
        tests.push({...joint,relation:'destination-code',expect:visible.map(q=>z.view.codes.get(q)),
          read:v=>v&&visible.every(q=>v.codes.has(q))?visible.map(q=>v.codes.get(q)):undefined,
          rival:'a selector changes only display parity or affects all endpoints'});
      }
    }
    if(m.rail){
      tests.push({...joint,relation:'grip-and-guide',expect:[t.arm,t.grip],read:marks,
        rival:'the frame ignores its guide or a request alone implies coupling'});
      tests.push({...joint,relation:'cargo-and-orientation',expect:[t.cargo,t.turned],read:bridge,
        rival:'the cargo follows every movement or a failed transfer also cancels the rotation'});
      if(m.rail.pad[1].stations)tests.push({...access,relation:'local-permission',
        expect:Math.max(0,pressed(m,t.p)),read:v=>equipped(m,v),
        rival:'the remote direction remains acquired after leaving its granting site'});
    }
    return tests;
  }
  perceive(m,b,c,n,credit){
    if(!credit)return readScene(m,n.rows,m.intent?.t.p);
  }
  revise(m,b,c,n,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    if(!m.intent){m.plan=undefined;return}
    const {op,z,t}=m.intent;
    m.history.push({s:m.s,scene:m.scene,hash:b.o.frame_hash,keys:new Map(m.keys),
      unclaimed:new Set(m.unclaimed),unexamined:m.unexamined.slice(),
      studied:m.controllers.length,transit:m.transit,latch:m.latch,
      study:m.study&&{key:m.study.key,readings:m.study.readings.slice()}});
    if(!v||v.actor==null||v.actor!==t.p){
      m.rejected.add(rejected(m.s,op));m.plan=undefined;
      if(v?.actor===m.s.p&&op.kind==='walk'){
        m.base.delete(t.p);m.scene=v;
        return {learned:true,blocked:true,back:1,reason:'no support at predicted landing'};
      }
      m.stuck='unexplained actor displacement';
      if(own)return {learned:true,blocked:true,back:1,reason:m.stuck};
      return;
    }
    m.s=t;
    if(checks[0]?.matched)this.experience.set(op.kind,checks[0].proof);
    const phase=op.kind==='scan'?continueScan(m,v):undefined;
    const fresh=registerControls(m,v.keys);
    if(fresh.length&&checks[2]?.matched)this.experience.set('new-key',checks[2].proof);
    if(m.unclaimed.has(t.p))consume(m,t.p);
    m.scene=v;
    if(fresh.length||!own||!z)m.plan=undefined;
    else{
      m.plan.actions.shift();
      if(!m.plan.actions.length)m.plan=undefined;
    }
    if(checks.some(a=>a.matched===false)){
      // Rebind independent motion channels from their public signatures.
      if(v.device)m.s={...m.s,arm:v.device.arm,grip:v.device.held};
      if(v.platform)m.s={...m.s,cargo:v.platform.node,turned:v.platform.turned};
      m.plan=undefined;
    }
    return {learned:true,phase,acquired:fresh.map(k=>k.id),partial:v.partial};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1,h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.s=h.s;m.scene=h.scene;m.history.length=i;m.stuck=undefined;m.plan=undefined;
    m.keys=h.keys;m.unclaimed=h.unclaimed;m.unexamined=h.unexamined;m.controllers.length=h.studied;
    m.transit=h.transit;m.latch=h.latch;m.study=h.study;
    return true;
  }
}
