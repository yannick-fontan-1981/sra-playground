// Attach the abstract substitution to a visible attempted site. Coordinates
// alone are not a witness of reciprocity. The same distinguishing mark must
// occur exactly twice and the arrival must agree with that second carrier.
import {OutcomeGraph} from './role-composition.mjs';
import {contract,siteId} from './completion.mjs';
import {key,at} from './scene.mjs';

const same=(p,q)=>p&&q&&key(p)===key(q);
const form=t=>!t?.plain&&t?.pattern?t.pattern:undefined;
const address=t=>key(t.source);
const scope=h=>JSON.stringify([h.origin,h.shape??null,h.reading?.trace?.step??null]);
const nearby=(h,t)=>t?.core?.vector?h.area.get(at(t.p,t.core.vector)):undefined;
function pairAt(h,t,arrival){
  const mark=form(t);
  if(!mark)return;
  const candidates=h.area.cells.filter(x=>x!==t&&x!==h.x&&form(x)===mark);
  if(candidates.length!==1)return;
  const [peer]=candidates;
  if(arrival===peer)return {peer,offset:false};
  if(arrival===nearby(h,peer)&&nearby(h,t))return {peer,offset:true};
}
export class Transit{
  constructor(counts,{asymmetric=false}={}){
    this.counts=counts;this.asymmetric=asymmetric;
    this.frames=new Map();
  }
  record(h,cell,where,forecast,credit=false){
    const c=this.counts;
    // A transition to the next level has no observable final position.
    if(forecast){
      if(credit)c.credit++;
      else if(!where)c.unknown++;
      else{
        const hit=same(where,forecast.landing);
        c.checked++;c[hit?'correct':'wrong']++;
        if(forecast.status==='proposed'){
          c.testReverse++;c[hit?'yesReverse':'noReverse']++;
        }
      }
    }
    if(credit||!where||!cell||!h?.area||!h.x||!h.supported)return;
    const found=h.area.cells.find(x=>same(x.source,where));
    c.encounters++;
    if(!found){c.invalid++;return}
    if(found===h.x){c.blocked++;return}
    const name=scope(h),entry=address(cell);
    let scene=this.frames.get(name);
    const remote=found!==cell;
    if(remote)c.distant++;else c.local++;
    if(!form(cell)&&!scene?.places.has(entry))return;
    if(!scene)this.frames.set(name,scene={graph:new OutcomeGraph(),places:new Map(),banned:new Set()});
    const {places,graph,banned}=scene;
    if(forecast&&!same(where,forecast.landing)){
      // A rejected inversion does not invalidate its measured forward edge.
      banned.add(entry);c.misses++;
    }
    const mark=form(cell);
    const correspondence=remote&&pairAt(h,cell,found);
    const out=correspondence?.peer??found,exit=address(out);
    if(correspondence)c.paired++;
    // A landing may be shifted relative to a visible receiver. Keep the
    // receiver and its field of effect separate, in either direction.
    const shifted=!!correspondence?.offset;
    const remember=(x,offset,signature)=>{
      const k=address(x),previous=places.get(k);
      if(previous&&previous.mark!==signature)banned.add(k);
      places.set(k,{offset,mark:signature});
    };
    remember(cell,shifted,mark);
    if(correspondence)remember(out,shifted,form(out));
    const learned=graph.record(entry,exit,{pair:!!correspondence});
    if(learned.status==='conflict')banned.add(entry);
    return {entry:cell.source,carrier:out.source,landing:found.source,
      distinct:remote,paired:!!correspondence,shifted,contradicted:banned.has(entry)};
  }
  mount(h,laws,relays,mask=0n){
    const scene=this.frames.get(scope(h)),traces=new Map();
    if(!scene)return traces;
    const {graph,places,banned}=scene,c=this.counts;
    const by=new Map(h.area.cells.map(x=>[address(x),x]));
    const matching=(t,k)=>t&&(!places.has(k)||form(t)===places.get(k).mark||t===h.x);
    for(const [entry]of places){
      const link=graph.predict(entry,!this.asymmetric);
      if(!link||link.role!=='transit'||banned.has(entry))continue;
      const a=by.get(entry),b=by.get(link.exit);
      if(!matching(a,entry)||!matching(b,link.exit))continue;
      if(link.status==='proposed'&&banned.has(link.exit))continue;
      const landing=places.get(link.exit)?.offset?nearby(h,b):b;
      if(!landing||landing===a)continue;
      c.hypotheses++;if(link.status==='proposed')c.alternatives++;
      const target=siteId(landing),law=laws.get(siteId(a));
      const known=(law?.effects??[]).filter(e=>e.redirect!=null);
      if(known.length||relays.has(a)){
        c[known.length?known.every(e=>e.redirect===target)?'compatible':'disagreed':
          relays.get(a)===landing?'compatible':'disagreed']++;
        continue;
      }
      if(law?.blocked)continue;
      const effect={redirect:target,...mask&&{exclude:mask}};
      contract(laws,siteId(a)).effects.push(effect);
      relays.set(a,landing);
      traces.set(a,{status:link.status,entry:a.source,exit:b.source,landing:landing.source,
        questions:['Q01.042',link.status==='proposed'?'Q04.022':'Q04.028']});
      c.installed++;
    }
    return traces;
  }
  use(trace){
    if(!trace?.length)return;
    const c=this.counts;
    c.plans++;
    if(trace[0].index===0)c.immediate++;
    for(const t of trace)c[t.status==='proposed'?'usedProposed':'usedMeasured']++;
  }
}
