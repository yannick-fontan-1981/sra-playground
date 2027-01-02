// An additional sensor and observation update, with the same alignment
// obligations. No history or option names are supplied by the host.
import {record} from '../atlas/catalogue.mjs';
import {inferSurface} from '../atlas/surfaces.mjs';
import {directAccount} from '../atlas/direct.mjs';
import {publicOperation} from '../../factors/role-dynamics.mjs';
import {identify} from '../../factors/processes.mjs';
import {movementInquiry} from './mobile.mjs';
import {accountFor,transact} from './supply.mjs';

const positions=a=>Array.from(a.keys()).filter(i=>a[i]);
const valid=(g,s)=>g.reflectors.length===s.mirrors.length&&
  !g.conditions.some(c=>c.pair||c.participants||typeof c.op!=='string');
export function describe(m){
  const {g,state}=m;
  if(!valid(g,state))return;
  const pool={w:g.w,walls:positions(g.wall),water:positions(g.water),
    gates:g.gates.map(t=>({i:t.i,open:!!t.open,dir:t.dir||0,reversed:!!t.reversed,
      submerged:!!t.submerged,layered:!!t.layered})),
    conditions:g.conditions.map(t=>({gates:t.linked.map(v=>v.i),plates:t.plates.slice(),op:t.op})),
    reflectors:g.reflectors.map(t=>({incline:t.incline,...t.directions&&{directions:t.directions.slice()}})),
    simultaneous:!!g.simultaneous,disproved:[...(g.disproved??[])]};
  // The roster is known, the pairing is not. A free layer is an
  // existential variable, not an assignment based on array order.
  return {relation:'mobility',places:g.cells.map(t=>t.source),pool,state,
    laws:m.live.map(list=>list.map(t=>({...t}))),
    marks:g.sites.map(site=>({role:'agent',layer:null,site}))};
}

function measure(v,menu,cost,lack){
  const absent=reason=>{v.missing.mobility=reason};
  if(lack==='missing-axis'||lack==='sensor-budget')return absent(lack);
  const q=cost.q??directAccount({limit:32});
  let exhausted=false;
  const meter={ask(...args){
    if(cost.available<8||!cost.assess(1)){exhausted=true;return {}}
    return q.ask(...args);
  }};
  if(!cost.assess(1,v.scene.w*v.scene.h))return absent('registration-budget');
  const m=inferSurface(v.scene,menu,meter,fn=>fn());
  if(exhausted)return absent('registration-budget');
  if(!m)return absent('no-grounded-surface');
  const report=describe(m);
  if(!report||new Set(report.places.map(p=>JSON.stringify(p))).size!==report.places.length)
    return absent('unmeasurable-surface');
  v.available.set('mobility',{m,report});
}

function forecast({m},scene,command,cost){
  const op=publicOperation(m.g,m.state,command);
  if(op==null)return;
  const {g,state:s}=m;
  if(!cost.assess(1,m.candidates[s.turn].length))return;
  const ticket=m.forecast(s,op),possible=ticket.indices.map(i=>ticket.projections[i]);
  if(!possible.length)return;
  const stock=possible.some(t=>t.state.bridges.length>s.bridges.length)&&
    cost.assess(0,5*g.count)?accountFor(g,s):undefined;
  const ways=new Map();
  for(const [j,{state:t,risk}]of possible.entries()){
    const stamp=identify(t);
    if(!ways.has(stamp)){
      const trade=stock&&transact(stock,s,t);
      ways.set(stamp,{state:t,models:[],...risk&&{risk},...trade&&{trade}});
    }
    ways.get(stamp).models.push(ticket.indices[j]);
  }
  const views=[...ways.values()];
  return {ticket,view:{change:'pooled-contact',from:s,ways:views}};
}
function inspect(x,before,after,{ticket,view},cost,beforeFit,beforeCompare){
  const {m}=x,{g}=m;
  if(!cost.assess(0,g.count+ticket.projections.length))return {status:'unmeasured',stop:'measurement-budget'};
  const reply=m.read(after,ticket.op<0?before.rows:undefined);
  if(!reply)return {status:'unmeasured',stop:'unreadable-participants'};
  const aligned=x.align?.(g,m.state,reply,cost);
  const obscured=beforeCompare?.(x,reply,view,cost);
  const actual=reply.state;
  const same=view.ways.find(t=>identify(t.state)===identify(actual));
  const settle=beforeFit?.(x,reply,cost);
  const result=m.receive(ticket,reply);
  const overlay=settle?.();
  const law=result.revealed?'exposed-condition':result.revised?'revised-condition':
    result.left<result.prior?'fewer-couplings':result.status==='reopened'?'reopened-law':undefined;
  const supported=same?.trade&&cost.assess(0,5*g.count)?accountFor(g,actual):undefined;
  x.report=describe(m);
  const stop=!x.report?'lost-role':undefined;
  return {actual,...aligned&&{aligned},...obscured&&{obscured},...overlay&&{overlay},status:same?'confirmed':'contradicted',prior:result.prior,left:result.left,
    ...law&&{revision:law},...stop&&{stop},...supported&&{balance:supported.balance}};
}
export const surfaceMeasures=Object.freeze({measure,forecast,inspect});
export function createInquiry({availability={},...settings}={}){
  record(availability,[],['disabled']);
  if(Object.values(availability).some(t=>typeof t!=='boolean'))throw Error('Unknown observation setting');
  if(availability.disabled)return movementInquiry(settings);
  return movementInquiry(settings,{measure,forecast,inspect,
    project:()=>({offers:[],lack:'measurement-only'})});
}
