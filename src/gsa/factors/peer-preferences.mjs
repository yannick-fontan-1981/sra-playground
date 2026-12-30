// A second reasoner observes actual choices. It is not allowed to use
// future success to decide what an earlier role meant.
import {catalogue} from './recipient-effect.mjs';
import {equivalences} from './refine-roles.mjs';
import {RoleMemory} from './role-memory.mjs';
import {sameCommand} from './scene.mjs';

const names='opportunities repeated self outside uniform revisions options groups credits learned ready changed joint onlyLocal onlyFixed neither consensus used beforeCredit';
export const peerCounts=()=>Object.fromEntries(names.split(' ').map(k=>[k,0]));
export class PeerPreferences{
  constructor({base,stats=peerCounts(),continuous=false}={}){
    this.memory=new RoleMemory(base);
    this.stats=stats;
    this.continuous=continuous;
    this.committed=0;
  }
  weights(){
    return this.continuous?this.memory.acquired:this.memory.committed;
  }
  learn(prior,s,c,menu,recommended){
    if(!prior)return;
    const m=this.stats;m.opportunities++;
    if(recommended){m.self++;return}
    if(sameCommand(prior.a,c)){m.repeated++;return}
    if(!prior.menu?.length||!menu?.length){m.outside++;return}
    const choices=catalogue(prior.s,prior.a,s,prior.menu,menu,prior.motion);
    const hits=choices.findIndex(t=>sameCommand(t.command,c));
    if(hits<0){m.outside++;return}
    const groups=equivalences(choices.map(t=>t.record));
    if(groups.length<2){m.uniform++;return}
    const target=groups.findIndex(g=>g.indices.includes(hits));
    if(target<0)throw Error('Unassigned observation');
    this.memory.observe(groups.map(g=>[g.row,g.indices.length]),target);
    m.options+=choices.length;m.groups+=groups.length;m.revisions++;
  }
  feedback(prior,s,c,menu,recommended,credit){
    this.learn(prior,s,c,menu,recommended);
    if(credit){
      this.memory.credit();this.stats.credits++;
      if(this.committed<this.stats.revisions)this.stats.learned++;
      this.committed=this.stats.revisions;
    }
  }
  comparison(fixed,revised,used){
    const m=this.stats;
    if(this.continuous?m.revisions:this.committed)m.ready++;
    if(fixed&&revised){
      m.joint++;
      if(sameCommand(fixed.command,revised.command))m.consensus++;else m.changed++;
    }else if(fixed)m.onlyFixed++;
    else if(revised)m.onlyLocal++;
    else m.neither++;
    if(used){
      m.used++;
      if(!this.memory.episodes)m.beforeCredit++;
    }
  }
}
