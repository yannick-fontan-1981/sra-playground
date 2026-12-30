// The same public input before and after a change of contact.
// Predicted directions constrain the next experiment. A distinct reading
// alone gives no authority to claim a displacement or to reuse it.
import {key,unit,contains,move,displacements} from './scene.mjs';
import {pairedContacts,lit,predictedDirections} from './contact-alignment.mjs';
import {probe} from './inquiry-methods.mjs';
import {opKey} from './effects.mjs';

export const descriptors='surveys matched assignments experiments approaches lit idle affected pairs predicted agreements determined rejected missing controls changed';
export const instrumentCounts=()=>Object.fromEntries(descriptors.split(' ').map(k=>[k,0]));
const same=(a,b)=>a&&b&&key(a)===key(b);

export function surveyNext(sites,moves,tested,left,discriminate=true){
  const choices=sites.filter(t=>!tested.has(t.input)).map(site=>({site,cost:3}));
  if(!choices.length||left<3)return;
  const hypotheses=predictedDirections(sites,moves);
  const query=discriminate&&hypotheses.length>1&&probe({hypotheses,choices,
    project:(h,q)=>h.get(q.site.input),remaining:left});
  const site=(query?.choice??choices[0]).site;
  const rivals=[...new Set(hypotheses.map(h=>key(h.get(site.input))))];
  return {site,rivals};
}
function change(s,n,binding,body){
  const inField=t=>contains(binding.field.bbox,t.p);
  const options=displacements(s,n).pairs.filter(t=>inField(t.old)&&inField(t.now)&&
    t.old!==binding.actor&&t.old!==binding.goal&&(!body||body.signature===t.old.signature));
  return options.length===1?options[0]:undefined;
}
export function retreat(site,menu){
  return menu.find(t=>move(t)&&same(unit[t],unit[site.heading].map(v=>-v)));
}

export class InstrumentConditions{
  constructor(counts=instrumentCounts(),discriminate=true){
    this.counts=counts;this.discriminate=discriminate;this.boundary();
  }
  boundary(){
    this.pending=this.hub=this.sites=this.trial=this.body=this.lesson=undefined;
    this.moves=new Map();this.tested=new Set();this.seen=new Set();this.locations=new Map();
    this.disabled=false;this.stage='start';
  }
  fail(){
    this.pending=undefined;this.disabled=true;
    this.counts.rejected++;
  }
  next({scene,binding,field,candidates,menu,left,visited}){
    if(this.disabled||this.lesson||left<1)return;
    if(!this.sites){
      if(!visited?.has(field.start)||this.seen.has(field.start))return;
      this.seen.add(field.start);this.counts.surveys++;
      const sites=pairedContacts(scene,binding,field,candidates,menu);
      if(!sites||!sites.every(t=>retreat(t,menu)))return;
      this.sites=sites;this.hub=field.start;
      this.counts.matched++;this.counts.assignments+=sites.length;
    }
    if(this.stage==='start'){
      const trial=surveyNext(this.sites,this.moves,this.tested,left,this.discriminate);
      if(!trial){this.fail();return}
      this.trial={...trial,before:scene};
      this.counts.experiments++;
      this.tested.add(trial.site.input);
      this.stage='baseline';
    }
    const {site,rivals}=this.trial;
    const input=this.stage==='contact'?site.heading:this.stage==='leave'?retreat(site,menu):site.input;
    const arrival=this.stage==='contact'||this.stage==='active'?site.id:this.hub;
    return {input,arrival,forecast:{position:arrival,role:site.input,contrast:this.stage,
      ...this.stage==='active'&&{rivals}},stage:this.stage};
  }
  offer(options){
    const {candidates,initial,actual,field}=options;
    const test=this.next(options);
    if(!test)return;
    const {input,forecast,stage}=test;
    const choice=candidates.get(input);
    if(!choice){this.counts.missing++;this.fail();return}
    const proposal=opKey(actual(choice.command,choice));
    const proof={question:'contactEffect',stage,actor:field.items.get(field.start).p,target:field.items.get(field.target).p,
      initial,selected:proposal,cost:1,witness:[input],conditional:Number(!move(input)),terminal:false,forecast,
      alternative:'same effect in both conditions, different target or blocked approach'};
    this.pending={...test,choice,proof,proposal};
    return {choice,proof};
  }
  observe({s,n,before,binding,after,c,credit,over}){
    const p=this.pending,m=this.counts;this.pending=undefined;
    if(!p||opKey(c)!==p.proposal||credit||over||!after||key(after.actor.p)!==p.arrival){this.fail();return}
    if(p.proof.initial!==p.proposal)m.changed++;
    m.controls++;
    const {site,rivals}=this.trial;
    switch(p.stage){
      case 'baseline':
        if(change(s,n,binding,this.body)){this.fail();return}
        this.trial.original=n;this.stage='contact';m.idle++;
        return;
      case 'contact':
        m.approaches++;
        if(!lit(s,n,site)){this.fail();return}
        this.stage='active';m.lit++;return;
      case 'leave':
        this.stage='start';return;
      case 'active':{
        const result=change(s,n,binding,this.body);
        this.stage='leave';
        if(!result)return;
        const {d,old,now}=result;
        m.affected++;
        // The inactive test and the activation must leave the very
        // same starting object in view for the active comparison.
        if(!this.trial.original.objects.some(t=>t.signature===old.signature)||
          !this.trial.before.objects.some(t=>t.signature===old.signature)){this.fail();return}
        if(rivals.length){
          m.predicted++;
          if(!rivals.includes(key(d))){this.fail();return}
          m.agreements++;
        }
        m.pairs++;
        this.moves.set(site.input,d);this.body=now;
        this.locations.set(key(old.p),old.p);this.locations.set(key(now.p),now.p);
        const orders=predictedDirections(this.sites,this.moves);
        if(!orders.length){this.fail();return}
        if(orders.length===1){
          m.determined++;
          this.lesson={sites:this.sites,hub:this.hub,body:now,locations:this.locations,
            active:site,moves:orders[0],measured:this.moves};
        }
        return;
      }
    }
  }
}
