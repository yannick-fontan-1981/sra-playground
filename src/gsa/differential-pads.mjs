import {Investigation,click,licensed,numberOf,range} from './law-program.mjs';
import {dialBoard,bodyPoint,panel} from './dial-board.mjs';

const mod=(x,m)=>(x%m+m)%m;
const same=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
const has=(a,p)=>a.some(v=>same(v.p,p));
export function offsets(m){
  const poses=[];
  for(let i=0;i<=m.size[0]-m.bounds[0];i++)for(let j=0;j<=m.size[1]-m.bounds[1];j++){
    const goals=m.pattern.map(({x,y,ink})=>({p:[i+x,j+y],ink}));
    const support=m.marks.filter(q=>has(goals,q)).length;
    const pinned=m.bodies.filter(t=>t.hint);
    if(pinned.some(t=>!goals.some(g=>g.ink===t.ink&&same(g.p,t.hint))))continue;
    const placed=m.bodies.filter(t=>goals.some(g=>g.ink===t.ink&&same(g.p,t.p)));
    poses.push({goals,support,placed,score:support*(m.pattern.length+1)+placed.length});
  }
  return poses.sort((a,b)=>b.score-a.score);
}
function complete(m,t,p){
  const items=m.bodies.map(b=>b===t?{...b,p}:b);
  if(new Set(items.map(t=>t.p.join())).size!==items.length)return false;
  return (m.freeLayouts??offsets(m)).some(({goals})=>items.every(b=>
    goals.some(g=>b.ink===g.ink&&same(g.p,b.p))));
}

// Absolute settings, differential effects. Treat the number of stops
// along one axis as a candidate positional radix. Infer a scale for
// each observed family rather than reading an ordinal from its pigment.
export function shifted(m,p,index,from,to,gain){
  const scale=gain*m.radix**index;
  return p.map((v,k)=>mod(v+scale*(to[k]-from[k]),m.size[k]));
}
export function configurations(m,body,gain){
  const best=new Map();
  function explore(i,p,steps){
    if(i===body.settings.length){
      const k=p.join(),old=best.get(k);
      if(!old||old.length>steps.length)best.set(k,steps);
      return;
    }
    const old=body.settings[i];
    explore(i+1,p,steps);
    if(!old)return;
    for(const key of m.dials[i]){
      const to=[key.u,key.v];
      if(same(old,to))continue;
      const next=shifted(m,p,i,old,to,gain);
      explore(i+1,next,[...steps,{i,key,to,gain}]);
    }
  }
  explore(0,body.p,[]);
  return best;
}

function choose(m,body,options,used){
  const goals=m.layouts[0]?.goals;
  if(!goals)return;
  const possible=goals.filter(g=>g.ink===body.ink&&(!body.hint||same(g.p,body.hint))&&
    !m.bodies.some(t=>t!==body&&same(t.hint,g.p)));
  const offers=[];
  for(const gain of options){
    const domain=configurations(m,body,gain);
    for(const g of possible){
      const steps=domain.get(g.p.join());
      if(!steps?.length)continue;
      // The sum commutes. The intermediate placements may hide another
      // object, so prefer an ordering leaving each one selectable.
      const first=steps.find(s=>!has(m.bodies,shifted(m,body.p,s.i,body.settings[s.i],s.to,gain)))??steps[0];
      const price=steps.length+Number(used.has(gain))*0.25+
        Number(m.bodies.some(t=>t!==body&&same(t.p,g.p)))*m.dials.length;
      offers.push({goal:g.p,steps,first,price,reachable:domain.size});
    }
  }
  return offers.sort((a,b)=>a.price-b.price||a.first.gain-b.first.gain)[0];
}

// Once the capabilities are known, match occurrences to a translated
// silhouette. The same color may have very different domains. Do not
// consume a goal twice or let an occupied guide force the only layout.
export function assignment(m,gains){
  if(m.bodies.some(t=>!t.settings))return;
  const reach=m.bodies.map(t=>{
    const ways=new Map();
    for(const gain of bodyScales(m,t,gains)){
      for(const [at,steps] of configurations(m,t,gain)){
        if(!ways.has(at)||ways.get(at).length>steps.length)ways.set(at,steps);
      }
    }
    return ways;
  });
  let solution,expanded=0;
  for(const {goals} of m.layouts){
    const lists=m.bodies.map(body=>({body,options:goals.filter(g=>g.ink===body.ink)
      .map(g=>({goal:g.p,steps:reach[body.id].get(g.p.join())})).filter(t=>t.steps)
      .sort((a,b)=>a.steps.length-b.steps.length)})).sort((a,b)=>a.options.length-b.options.length);
    if(!lists[0].options.length)continue;
    const fixed=new Set(),chosen=[];
    function bind(i,cost){
      if(++expanded>120000||cost>=(solution?.cost??Infinity))return;
      if(i===lists.length){
        solution={cost,moves:chosen.filter(t=>t.steps.length),goals};
        return;
      }
      const {body,options}=lists[i];
      for(const option of options){
        const {goal,steps}=option;
        if(fixed.has(goal))continue;
        fixed.add(goal);
        chosen.push({body,...option,reachable:reach[body.id].size});
        bind(i+1,cost+steps.length+Number(steps.length>0&&m.active!==body));
        chosen.pop();fixed.delete(goal);
      }
    }
    bind(0,0);
  }
  if(!solution?.moves.length)return;
  const moves=solution.moves;
  const available=moves.filter(t=>!has(m.bodies,t.goal));
  const order=available.length?available:moves;
  const chosen=order.find(t=>m.active===t.body)??order[0];
  const {body,steps}=chosen;
  const first=steps.find(a=>!has(m.bodies,shifted(m,body.p,a.i,body.settings[a.i],a.to,a.gain)))??steps[0];
  return {...chosen,first,expanded,total:solution.cost};
}
function measureScale(m,t){
  for(const [i,setting] of t.settings.entries())if(setting){
    const key=m.dials[i].find(k=>Math.abs(k.u-setting[0])===1&&Math.abs(k.v-setting[1])===1);
    if(key){
      const first={i,key,to:[key.u,key.v],gain:1};
      return {first,steps:[first],reachable:undefined,explore:true};
    }
  }
}

export class DifferentialPads extends Investigation {
  constructor(k){super(k,'differential-pads');this.scales=new Map()}
  recognize(b){
    if(!licensed(b,6))return;
    const m=dialBoard(b.rows);
    if(!m)return;
    m.layouts=offsets(m);m.freeLayouts=m.layouts;
    if(!m.layouts.length)return;
    m.history=[];m.failed=new Set();
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    const layout=m.layouts[0];
    if(!layout)return;
    const todo=m.bodies.filter(body=>!layout.placed.includes(body));
    if(!todo.length)return;
    const surveyCost=m.bodies.length+2*todo.length;
    m.survey??=!m.marks.length&&b.left>=surveyCost&&layout.placed.length*2<m.bodies.length;
    const unseen=m.bodies.find(t=>!t.settings);
    const measure=m.survey&&m.active&&!this.scales.has(m.active.ink);
    const plan=m.survey&&!unseen&&!measure?assignment(m,this.scales):undefined;
    const t=measure?m.active:plan?.body??(m.survey&&unseen?unseen:
      todo.includes(m.active)?m.active:todo.find(t=>!m.failed.has(t.id)));
    if(!t)return;
    if(t!==m.active){
      m.intent={body:t};
      return {command:click(m.point(bodyPoint(m,t.p))),cost:2,law:'match-pose',strength:0.9,
        forecast:{selected:t.p,ink:t.ink},
        evidence:{purpose:'inspect',alignments:m.layouts.filter(l=>l.score===layout.score).length,
          marked:layout.support,remaining:todo.length}};
    }
    const choices=bodyScales(m,t,this.scales);
    const used=new Set([...this.scales].filter(([c])=>c!==t.ink).flatMap(([,v])=>v.values));
    const best=measure?measureScale(m,t):plan??choose(m,t,choices,used);
    if(!best){m.failed.add(t.id);m.active=undefined;return}
    const {first,steps,goal,reachable}=best;
    const p=shifted(m,t.p,first.i,t.settings[first.i],first.to,first.gain);
    const end=complete(m,t,p);
    m.intent={body:t,change:first,p,end};
    return {command:click(m.point([first.key.x,first.key.y])),cost:steps.length,strength:0.97,
      law:steps.length>1?'alternative':'independent',forecast:{p,setting:first.to,end},
      evidence:{purpose:measure?'calibrate':plan?'assign':'adjust',goal,domain:reachable,jointCost:plan?.total,gain:first.gain,prior:this.scales.get(t.ink)?.proof,
        relativeTo:t.settings[first.i],weight:m.radix**first.i,candidates:choices,remaining:steps.length}};
  }
  foresee(m,b,action,own){
    m.command=own?m.intent:undefined;
    if(!own||numberOf(action)!==6)return;
    m.history.push({hash:b.o.frame_hash,active:m.active?.id,bodies:structuredClone(m.bodies)});
    const {body:t,change,p,end}=m.command;
    if(!change)return [
      {relation:'selection',expect:[t.ink,t.p],read:v=>v&&[v.ink,v.active],
        laws:['match-pose','independent'],coherences:['C04','C13','C20'],rival:'direct displacement'},
      ...(t.settings?[{relation:'retained-settings',expect:t.settings,read:v=>v?.settings,
        laws:['match-pose'],coherences:['C04','C24'],rival:'shared setting across identities'}]:[])
    ];
    const expected=t.settings.map((v,i)=>i===change.i?change.to:v);
    return [{relation:'write-one',expect:expected,read:v=>v?.settings,
      laws:['independent','match-pose'],coherences:['C11','C13','C20'],rival:'increment or shared controls'},
      {relation:'wrapped-displacement',expect:p,read:v=>v?.active,
        prior:this.scales.get(t.ink)?.proof,laws:['alternative','occlusion','match-pose'],
        coherences:['C04','C05','C06','C24'],rival:'absolute command or blocking boundary'},
      {relation:'pattern-complete',expect:end,onCredit:true,read:(_,b,credit)=>credit,
        laws:['alternative','occlusion'],coherences:['C07','C28'],rival:'an indicated pose is mandatory'}];
  }
  perceive(m,b,action,next,credit){
    if(!credit)return panel(m,next.rows);
  }
  revise(m,b,action,next,credit,own,v,results){
    if(credit)return {objective:'credited'};
    if(!own||!v){m.lost=true;return}
    const {body:t,change}=m.command;
    if(v.ink!==t.ink){m.lost=true;return}
    const notes=[];
    if(change){
      const check=g=>same(shifted(m,t.p,change.i,t.settings[change.i],change.to,g),v.active);
      let scales=bodyScales(m,t,this.scales).filter(check);
      if(!scales.length)scales=scaleRange(m).filter(check);
      if(!scales.length){
        m.lost=true;
        return {learned:true,blocked:true,back:1,reason:'motion outside differential domain'};
      }
      const before=this.scales.get(t.ink);
      const evidence=this.k.expect({scope:this.name,subject:String(t.ink),relation:'compatible-multipliers',
        object:scales,when:{radix:m.radix},alternative:'effect depends on the selected occurrence'});
      const proof=this.k.justify(evidence,true,{ref:next.o.observation_ref,before:b.o.observation_ref,
        kind:'measured-displacement',origin:t.p,pose:v.active,settings:[t.settings[change.i],change.to]});
      this.scales.set(t.ink,{values:scales,proof});
      notes.push({observed:v.active,gains:scales,prior:before?.values,proof});
      t.p=v.active;
    }else if(v.hint)t.hint=v.hint;
    m.active=t;
    t.settings=v.settings;
    m.layouts=offsets(m);
    return {notes,learned:!!notes.length||!!v.hint};
  }
  restore(m,b,control){
    const i=control.host==='reset'?0:m.history.length-1;
    const prior=m.history[i];
    if(prior?.hash!==b.o.frame_hash)return false;
    m.history.length=i;m.bodies=prior.bodies;
    m.active=m.bodies[prior.active];m.lost=false;m.layouts=offsets(m);
    return true;
  }
}
const scaleRange=m=>range(Math.max(...m.size)).map(i=>i+1);
const bodyScales=(m,t,scales)=>scales.get(t.ink)?.values??scaleRange(m);
