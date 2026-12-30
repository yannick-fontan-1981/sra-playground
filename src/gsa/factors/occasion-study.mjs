// Reconstruct two questions after a public success, one about a role
// and one about its occasion. The answers expire at the game boundary.
// No demonstration, name, neighbour game or end-of-episode clock enters.
import {actionRoles,timing,situation,decisions} from './criterion-profiles.mjs';
import {criterionLimits,tokens} from './effect-criteria.mjs';
import {EvolvingMeasures,populations} from './evolving-measures.mjs';
import {representatives} from './credited-relations.mjs';
import {opKey} from './effects.mjs';
export const occasionFields='observations ends studies unresolved interrupted tested options oversize repeated proposed agreed guarded changed issued confirmed denied lost restores'.split(' ');
export const occasionCounts=()=>Object.fromEntries(occasionFields.map(x=>[x,0]));

export function projectedChoices(s,menu,read){
  const list=representatives(s,menu);
  if(list.length>criterionLimits.representatives)return;
  const commands=[],choices=[],seen=new Set();
  for(const c of list){
    const k=opKey(c);
    if(seen.has(k))continue;
    seen.add(k);commands.push(c);choices.push(read(c));
  }
  return {commands,choices};
}
const ordinary=p=>p&&!p.route&&!p.course&&!p.agreement&&
  ['responseTo','response','activation'].includes(p.relation);
const reasons=model=>({alternatives:model.rules.length,classes:model.log.classes,
  readings:model.rules.slice(0,3).map(t=>t.map(i=>model.aliases[i].slice(0,3)))});

export class OccasionStudy{
  constructor(memory,counts=occasionCounts(),{active=false,unsigned=false}={}){
    this.memory=memory;this.stats=counts;this.active=active;this.unsigned=unsigned;
    this.episodes=[];this.rows=[];this.scope=new EvolvingMeasures({pairWidths:8});
  }
  interrupt(restored=false){
    if(restored)this.stats.restores++;
    if(this.proposal)this.stats.lost++;
    this.current=this.proposal=undefined;
    this.scope.restart();
  }
  examine(){
    if(!this.episodes.length||this.trial)return;
    if(!this.studied){
      this.studied=true;this.stats.studies++;
      const role=actionRoles(this.episodes,{negative:!this.unsigned});
      const when=timing(this.episodes,{negative:false});
      if(role.log.cut||when.log.cut)this.stats.interrupted++;
      else if(!role.rules.length||!when.rules.length)this.stats.unresolved++;
      else this.model={role,when};
    }
    return this.model;
  }
  before(s,menu){
    if(this.current?.scene===s)return this.current;
    if(this.current)throw Error('Unresolved decision');
    const {facts:measured}=this.scope.observe(populations(s));
    const read=this.memory.read(s);
    this.current={scene:s,menu,measured,read};
    return this.current;
  }
  propose(s,menu){
    const row=this.before(s,menu),m=this.stats;
    const model=this.examine();
    if(!model)return;
    const choices=row.offer??=projectedChoices(s,menu,row.read);
    if(!choices){m.oversize++;return}
    const values=choices.choices.map(desc=>tokens(desc)),world=situation(row.measured);
    const answer=decisions(model.role,model.when,values,world);
    m.tested++;m.options+=values.length;
    if(answer.certain==null)return;
    const command=choices.commands[answer.certain];
    m.proposed++;
    return {command,proof:{expected:'public credit',rival:'an intermediate effect only',
      earlier:this.episodes.length,arguments:reasons(model.role),timing:reasons(model.when),
      offered:values.length,supported:answer.supported,unique:answer.complete}};
  }
  consider(s,menu,main,tried,actual,protectedPlan=false,exhausted=false){
    const candidate=this.propose(s,menu);
    if(!candidate)return;
    const {command,proof}=candidate,id=opKey(command),m=this.stats;
    const prior=main&&opKey(actual(main.command,main));
    this.proposal={id};
    if(prior===id&&!exhausted){m.agreed++;return}
    if(tried(command)){m.repeated++;return}
    if(protectedPlan||!exhausted&&!ordinary(main)){m.guarded++;return}
    m.changed++;
    if(!this.active)return;
    m.issued++;this.proposal.authorized=true;
    return {...command,proof:{occasion:{...proof,prior,proposed:id},alternatives:prior?[prior]:[],actions:[]}};
  }
  observe(s,c,credit,menu){
    const row=this.before(s,menu),m=this.stats,id=opKey(c);
    m.observations++;
    if(this.proposal){
      if(this.proposal.id!==id)m.lost++;
      else{
        if(credit)m.confirmed++;
        else m.denied++;
        // After one verified denial stop applying this inference here.
        this.trial=true;
      }
    }
    const step={measured:row.measured,desc:row.read(c)};
    if(credit){
      const options=row.offer??projectedChoices(s,menu,row.read);
      step.choices=options?.choices??[];
      step.index=options?.commands.findIndex(t=>opKey(t)===id)??-1;
      this.rows.push(step);this.episodes.push(this.rows);
      if(this.episodes.length>criterionLimits.episodes)this.episodes.shift();
      this.studied=this.trial=false;this.model=undefined;
      this.rows=[];m.ends++;this.scope.restart();
    }else{
      this.rows.push(step);
      if(this.rows.length>criterionLimits.episodeUses)this.rows.shift();
    }
    this.proposal=this.current=undefined;
  }
}
