// Shared investigation policy. A prediction is a local operational test,
// never an assertion that a role or an objective has been identified.
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { discriminate, valueOfProbe } from './attention.mjs';
import { containsPixel } from './object-field.mjs';
import { relationPath } from './relational-path.mjs';
import { scenes } from './world-families.mjs';

const mechanisms = Object.values(scenes);
const rival = id => mechanisms.find(m=>m.links.includes(id))?.rival ?? 'independent response';
const contact = (world,command) => {
  if(command?.action_ref!=='ACTION6')return;
  const {x,y}=command.data;
  return world.field.objects.find(o=>containsPixel(o.entity,x,y));
};
const entropy = p => p>0 && p<1 ? -p*Math.log2(p)-(1-p)*Math.log2(1-p) : 0;
const useful = (v) => !v.edge && !v.members && v.entity.area > 0;
const typed = (o) => o?.role?.key;
const compact = ({q}) => [q.id,q.probe,q.forecasts[0]];

// Encode equality, background and orientation in a small local neighbourhood.
// Colour names are local labels. An untouched new context deserves its own trial.
export function contextKey(rows,object,command){
  if(!object || command?.action_ref!=='ACTION6')return '';
  const {x,y}=command.data;
  const unit=Math.max(1,Math.floor(object.entity.scale||1));
  const options=[];
  for(const transpose of [false,true])for(const dx of [-1,1])for(const dy of [-1,1]){
    const ink=new Map([[rows[y][x],'0']]);
    let key='';
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
      const v=rows[y+unit*dy*(transpose?i:j)]?.[x+unit*dx*(transpose?j:i)];
      if(v==null){key+='-';continue;}
      if(!ink.has(v))ink.set(v,ink.size.toString(36));
      key+=ink.get(v);
    }
    options.push(key);
  }
  return options.sort()[0];
}

// Two observed transitions can suggest a clock. To challenge that explanation,
// use a third, different legal intervention at the same public antecedent.
// This does not imply that the game allows waiting.
export function phaseControl(job,b,command,log){
  if(job.q.id!=='C12'||job.q.probe[1]!==b.o.frame_hash||job.q.probe[2]!=='one')return;
  const from = job.q.probe[1], to = job.q.forecasts[0][1];
  const witnesses = log.filter(r=>r.source===from&&r.after===to&&r.effect==='change');
  const controls = new Set(witnesses.map(x=>x.command));
  if(controls.size<2||controls.has(command)||
    !b.o.available_action_refs.includes(command.split(':')[0]))return;
  return [command];
}

export class Research {
  constructor(world,mode) {
    this.world=world;
    this.mode=mode;
    this.boundary();
  }
  boundary() {
    this.history=new Set();
    this.paid=new Set();
    this.trial=undefined;
    this.seen=new Map();
  }
  context(rows,o,c){return this.world.options.context?contextKey(rows,o,c):'';}
  tag(rows,o,c){return typed(o)+'/'+this.context(rows,o,c);}
  contrast(job,b,command,log){ return phaseControl(job,b,command,log); }

  // First seek an experiment that can separate rival local responses.
  // A reaction could simply select the object. A null does not exclude
  // an indirect effect. Both readings are stored with their context.
  seek(b,choice,jobs,run,log,free){
    if(!free || b.left<3 || choice.p.rule!=='frontier' ||
      choice.p.command.action_ref!=='ACTION6' || log.length<2 ||
      !log.slice(-2).every(r=>r.effect==='still') ||
      this.paid.size>=Math.max(1,Math.floor((b.left+log.length)/6)))return;
    const w=this.world, k=w.knowledge, original=choice.id;
    const prior=contact(w,choice.p.command);
    if(prior && useful(prior) && !this.seen.has(this.tag(b.rows,prior,choice.p.command)))return;
    const values=new Map();
    for(const c of b.inputs){
      if(c.action_ref!=='ACTION6')continue;
      const id=key(c),o=contact(w,c);
      if(id===original || !o || !useful(o) || this.paid.has(typed(o)) ||
        this.history.has(b.o.frame_hash+'/'+id) || values.has(typed(o)))continue;
      const role=w.attention.get(typed(o));
      if(!role)continue;
      const tag=this.tag(b.rows,o,c);
      const experience=this.seen.get(tag)??{yes:0,no:0};
      const n=experience.yes+experience.no;
      const prior=(experience.yes+1)/(n+2);
      const unknown=k.status(role).state==='open';
      const linked=new Set(jobs.filter(j=>j.commands.includes(id)).map(j=>j.q.id));
      const beneficiary=w.field.objects.some(peer=>peer.ink===o.ink && peer.ring && peer!==o);
      const goal=1+Number(o.ring||beneficiary)+Number(linked.has('C10')||linked.has('C28'));
      const information=entropy(prior)/(n+1);
      const cost=1+Number(!!o.knownRelation && !unknown);
      const value=information*goal/cost;
      if(value>0.5)values.set(typed(o),{id,c,o,role,information,goal,cost,value,linked:[...linked]});
    }
    const options=[...values.values()].sort((x,y)=>y.value-x.value);
    const best=w.memory?.compete(b,options,run)??options[0];
    if(!best || !discriminate(run,best.id,'responds','inert') ||
       !valueOfProbe(run,best.id,'responds','inert',b.left))return;
    return best;
  }
  offer(b,jobs,choice,run,log,free){
    if(this.trial)throw Error('Unreviewed investigation');
    const w=this.world;
    if(w.observation!==b.o.observation_ref)throw Error('Unrelated research context');
    const best=this.seek(b,choice,jobs,run,log,free);
    const selected=best && this.mode==='active';
    const c=selected ? best.c : choice.p.command, id=key(c);
    const object=contact(w,c), role=w.attention.get(typed(object));
    const tests=new Map();
    // Select each witness before seeing the outcome. One return cannot
    // count as independent evidence for many groundings of the same law.
    const eligible=jobs.filter(j=>j.commands.includes(id));
    for(const j of eligible){
      if(tests.has(j.q.id))continue;
      const path=relationPath(j,eligible,id,log.at(-1)?.effect??'opening');
      const q=j.q;
      const claim=w.knowledge.expect({scope:w.scope,
        subject:path,relation:'predicts-indicator',object:q.forecasts[0][0],
        when:{probe:q.probe[0],...(role?{at:role}:{})},alternative:rival(q.id)});
      tests.set(q.id,{job:j,claim});
    }
    this.trial={id,object,role,tests,frame:b.o.frame_hash,recorded:new Map(),
      ...(best?{opportunity:{original:choice.id,proposed:best.id,selected,role:best.role,
        ...(best.memory?{memory:best.memory}:{}),cost:best.cost,goal:best.goal,bits:best.information,linked:best.linked}}:{})};
    if(selected){
      this.paid.add(typed(object));
      return {id,kind:'investigation',p:{command:c,rule:'question-role',cost:1,
        support:1,operations:['T01','T02','K04','L08'],program:'role/contact',
        test:(next)=>object.entity.mask.some(([x,y])=>{
          const [l,t]=object.box;
          return b.rows[y+t][x+l]!==next.rows[y+t][x+l];
        })}};
    }
  }
  link(trial){
    const t=this.trial;
    if(t.id!==trial.command)throw Error('Different research control');
    return {programs:[...t.tests.values()].map(({job,claim})=>[claim,...compact(job)]),
      ...(t.opportunity?{opportunity:t.opportunity}:{}),...(t.role?{role:t.role}:{})};
  }
  record(job,value){
    const slot=this.trial?.tests.get(job.q.id);
    if(slot?.job!==job)return;
    this.trial.recorded.set(slot.claim,value==null?null:!!value);
  }
  settle(event){
    const t=this.trial;
    this.trial=undefined;
    const w=this.world;
    this.history.add(event.before.o.frame_hash+'/'+event.trial.command);
    if(!event.credit){
      const o=t?.object??contact(w,event.trial.action);
      if(o){
        const [l,top]=o.box;
        const yes=o.entity.mask.some(([x,y])=>event.before.rows[top+y][l+x]!==event.after.rows[top+y][l+x]);
        const tag=this.tag(event.before.rows,o,event.trial.action);
        const s=this.seen.get(tag)??{yes:0,no:0};
        s[yes?'yes':'no']++;
        this.seen.set(tag,s);
      }
    }
    if(!t)return;
    if(t.id!==event.trial.command || t.frame!==event.before.o.frame_hash)
      throw Error('Unmatched research outcome');
    if(t.recorded.size!==t.tests.size)throw Error('Missing investigation result');
    const results={};
    for(const [id,{claim}]of t.tests){
      const value=t.recorded.get(claim);
      results[id]=value;
      if(value===null)continue;
      w.knowledge.justify(claim,value,{kind:'tested-indicator',coherence:id,
        ref:event.after.o.observation_ref, before:event.before.o.observation_ref,
        author:event.trial.author,action:t.id});
    }
    return results;
  }
}
