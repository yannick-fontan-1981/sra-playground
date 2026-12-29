// Attach the abstract substitution to a visible attempted site. Coordinates
// alone are not a witness of reciprocity. The same distinguishing mark must
// occur exactly twice and the arrival must agree with that second carrier.
import {reconnect} from './revisit-relation.mjs';
import {analogueShape} from './credit-transfer.mjs';
import {testCredits,updateCredit,newCreditRule,unseenCredit} from './credit-association.mjs';
import {OutcomeGraph} from './role-composition.mjs';
import {contract,siteId,projectedVisit} from './completion.mjs';
import {key,at} from './scene.mjs';

const same=(p,q)=>p&&q&&key(p)===key(q);
const form=t=>!t?.plain&&t?.pattern?t.pattern:undefined;
const address=t=>key(t.source);
const scope=h=>JSON.stringify([h.origin,h.shape??null,h.reading?.trace?.step??null]);
const nearby=(h,t)=>t?.core?.vector?h.area.get(at(t.p,t.core.vector)):undefined;
function pairAt(h,t,arrival,oneSided=false){
  const mark=form(t);
  if(!mark)return;
  const candidates=h.area.cells.filter(x=>x!==t&&x!==h.x&&form(x)===mark);
  if(candidates.length!==1)return;
  const [peer]=candidates;
  if(arrival===peer)return {peer,offset:false};
  if(arrival===nearby(h,peer)&&(nearby(h,t)||oneSided&&t.core?.vector))return {peer,offset:true};
}
export class Transit{
  constructor(counts,{asymmetric=false,noCreditExport=false}={},credits){
    this.credits=credits;this.suppressTransfer=noCreditExport;
    this.rules=new Map();
    this.counts=counts;this.asymmetric=asymmetric;
    this.frames=new Map();
  }
  record(h,cell,where,forecast,credit=false){
    const c=this.counts;
    // A transition to the next level has no observable final position.
    if(forecast){
      if(forecast.borrowed&&this.inherited){
        const t=this.inherited.stats;
        if(credit||!where)t.unknown++;
        else if(same(where,forecast.landing))t.location++;
        else t.opposite++;
      }
      if(credit)c.credit++;
      else if(!where)c.unknown++;
      else{
        const hit=same(where,forecast.landing);
        c.checked++;c[hit?'correct':'wrong']++;
        if(forecast.status==='transferred'&&this.credits){
          this.credits.checked++;this.credits[hit?'exact':'wrong']++;
        }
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
    const correspondence=remote&&pairAt(h,cell,found,this.inherited?.oneSided);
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
  // A second public channel (e.g. a progress indicator) can constrain the
  // set affected by a relocation. No assertion is licensed solely by identity.
  countAfter(h,cell,where,direct,before,after,forecast,independent=false){
    if(!this.credits||!h.supported||!h.reading||!form(cell))return;
    const {trace}=h.reading,stats=this.credits;
    const proposed=forecast?.status==='transferred';
    if(proposed)stats.tested++;
    if(forecast?.status==='rebound'){
      const data=this.rechecks;
      const support=[forecast.entry,forecast.exit].map(key);
      const change=testCredits(trace.visits,support.map(id=>({id,kind:'member'})),before,after);
      if(!change){data.incomplete++;return}
      data.checked++;
      if(change.correct&&change.prediction.added===forecast.increment&&same(where,forecast.landing)){
        data.verified++;
        for(const k of change.prediction.support)trace.visits.add(k);
        return {direct,before,after,units:change.prediction.added,
          types:change.prediction.kinds,addresses:change.prediction.support,
          split:false,transfer:false,role:'revisited'};
      }
      data.rejected++;
      this.deny(h,forecast);return;
    }
    if(direct===after&&!proposed&&!independent)return;
    stats.tried++;
    const arrived=h.area.cells.find(t=>same(t.source,where));
    const link=arrived&&arrived!==cell&&arrived!==h.x&&pairAt(h,cell,arrived,this.inherited?.oneSided);
    if(!link||!trace.obligations.has(address(link.peer))){
      if(proposed)this.deny(h,forecast);
      stats.ambiguous++;return;
    }
    const {peer,offset}=link;
    const group=[cell,peer].map(t=>({id:address(t),kind:form(t)}));
    const evaluation=testCredits(trace.visits,group,before,after);
    if(!evaluation){stats.previous++;return}
    if(proposed&&!same(where,forecast.landing)){
      this.deny(h,forecast);
      return;
    }
    const serial=this.keyFor(h,offset);
    const rule=this.rules.get(serial)??newCreditRule();
    this.rules.set(serial,rule);
    const result=updateCredit(rule,evaluation,proposed);
    if(result==='rejected'){this.inherited?.reject(forecast);stats.failed++;return}
    if(!evaluation.split){
      stats.early++;return;
    }
    if(this.inherited){
      if(forecast?.borrowed)this.inherited.stats.disjoint++;
      if(result==='tested'||forecast?.borrowed)this.inherited.confirm(cell,peer,offset,forecast);
    }
    if(!independent)for(const k of evaluation.prediction.support)trace.visits.add(k);
    stats.matched++;stats.recovered+=Number(direct!==after);
    stats.agreed+=Number(result==='tested');
    stats.repeated+=Number(result==='repeat');
    return {direct,before,after,units:evaluation.prediction.copies,
      types:evaluation.prediction.kinds,addresses:evaluation.prediction.support,
      split:true,transfer:result==='tested',role:'first visits'};
  }
  keyFor(h,offset){
    return JSON.stringify([scope(h),offset,h.reading.trace.obligations.size]);
  }
  deny(h,forecast){
    this.inherited?.reject(forecast);
    const rule=this.rules.get(this.keyFor(h,forecast.offset));
    if(rule){rule.rejected=true;this.credits.failed++}
  }
  projectCounts(h,laws,relays,traces,mask,pool){
    if(!h.reading||!this.rules.size&&!this.inherited?.from||this.suppressTransfer)return;
    const stats=this.credits;
    const {trace,related}=h.reading;
    for(const a of related){
      const token=form(a);
      if(!token||!this.rechecks&&trace.visits.has(address(a)))continue;
      const peers=h.area.cells.filter(t=>t!==a&&t!==h.x&&form(t)===token);
      if(peers.length!==1||!related.includes(peers[0]))continue;
      const [b]=peers;
      if(!this.rechecks&&trace.visits.has(address(b)))continue;
      if(relays.has(a)||laws.get(siteId(a))?.effects?.some(t=>t.redirect!=null)){
        stats.adjacent++;continue;
      }
      const local=bit=>this.rules.get(this.keyFor(h,bit));
      const ids=[address(a),address(b)];
      let offset,borrowed=false,rebound;
      if(this.inherited){
        const visited=ids.some(k=>trace.visits.has(k));
        if(this.rechecks&&visited)
          rebound=reconnect(h,a,b,this.frames.get(scope(h)),local,this.rechecks);
        const claim=visited?rebound:this.inherited.estimate(a,b,local,ids);
        if(!claim){stats.skipped++;continue}
        ({offset,borrowed}=claim);
        if(offset&&(!a.core?.vector||!b.core?.vector))continue;
        if(offset&&this.inherited.oneSided){
          const take=nearby(h,b),back=nearby(h,a);
          if(!take&&back){
            contract(laws,siteId(a)).blocked=true;
            this.inherited.stats.locked++;
            continue;
          }
          if(!back&&take)this.inherited.stats.partial++;
        }else if(offset&&!nearby(h,a))continue;
      }else{
        const admissible=[false,true].filter(bit=>unseenCredit(local(bit),ids)&&(!bit||nearby(h,a)&&nearby(h,b)));
        if(admissible.length!==1){stats.skipped++;continue}
        [offset]=admissible;
      }
      const landing=offset?nearby(h,b):b;
      if(!landing||landing===a)continue;
      const assign=siteId(b),destination=siteId(landing);
      // Grant only the visit bit belonging to this obligation. Never
      // propagate an arbitrary switch, cost or credit from another rule.
      const needsVisit=!trace.visits.has(address(b));
      const bit=needsVisit?pool?.bit('visited/'+assign):0n;
      const visit=this.operatorVisits?projectedVisit(laws,assign,destination,bit):{set:bit};
      if(needsVisit&&(!bit||!visit||!this.operatorVisits&&!laws.get(assign)?.effects.some(t=>(t.set??0n)&bit))){
        stats.withheld++;continue;
      }
      const output=contract(laws,siteId(a));
      if(output.blocked){stats.disallowed++;continue}
      output.effects.push({redirect:destination,...visit,...mask&&{exclude:mask}});
      relays.set(a,landing);
      if(rebound)this.rechecks.applied++;
      traces.set(a,{status:rebound?'rebound':'transferred',entry:a.source,exit:b.source,landing:landing.source,
        ...rebound&&{changed:rebound.changed,increment:rebound.increment,total:rebound.total},
        offset,...borrowed&&{borrowed:true,conditions:analogueShape(a,b)},
        questions:rebound?['Q01.042','Q14.050','Q08.059']:
          ['Q01.042','Q03.031','Q08.059','Q14.092',...borrowed?['Q02.006','Q14.057']:[]]});
      if(borrowed)this.inherited.stats.borrowed++;
      if(!rebound){stats.transferred++;stats.forecasts+=Number(offset)}
    }
  }
  mount(h,laws,relays,mask=0n,pool){
    const scene=this.frames.get(scope(h)),traces=new Map();
    if(this.credits&&pool)this.projectCounts(h,laws,relays,traces,mask,pool);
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
    if(this.rechecks){
      this.rechecks.plans+=Number(trace.some(t=>t.status==='rebound'));
      const use=trace.find(t=>t.status==='rebound'&&!t.index);
      if(use){this.rechecks.issued++;this.rechecks[['none','one','both'][use.increment]]++}
    }
    if(this.credits){
      if(this.inherited){
        const s=this.inherited.stats;
        s.selected+=Number(trace.some(t=>t.borrowed));
        s.used+=Number(trace.some(t=>t.index===0&&t.borrowed));
      }
      this.credits.counters+=Number(trace.some(t=>t.status==='transferred'));
      this.credits.issued+=Number(trace.some(t=>t.index===0&&t.status==='transferred'));
    }
    if(trace[0].index===0)c.immediate++;
    for(const t of trace)c[t.status==='proposed'?'usedProposed':'usedMeasured']++;
  }
}
