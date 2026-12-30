// The question may belong to one skill and the paid observation to
// another. Keep the binding between a donor's past and future menus.
import {describeMenu} from './consequence-questions.mjs';
import {memories,paidObservation,expectedChanges} from './paired-menus.mjs';
import {canReview} from './connect-plans.mjs';
import {opKey} from './effects.mjs';
import {sameCommand,move} from './scene.mjs';
import {channel} from './repeat-circumstances.mjs';

const columns='observed assessed previous earlier blocked allowed protected duplicate same cross candidates untried covered predicted exact unknown approved available shifted unchanged used interrupted checked credited visible quiet outcome followed reset';
export const offerCounts=()=>Object.fromEntries(columns.split(' ').map(k=>[k,0]));
const candidate=t=>canReview(t)&&!t.route&&
  (t.relation==='response'&&move(t.command.d)||t.relation==='responseTo'&&!!t.command.p);
const eps=1e-8;
function advantage(a,b,loss){
  return (a-b)/Math.max(1,a,b)-loss;
}
export function reassign(options,ranks,{measure='active',usePrior=false}={}){
  const [main]=options;
  if(!main||ranks.length!==options.length)return;
  const before='before/'+measure,after='permission/'+measure;
  const viable=[];
  for(let j=1;j<options.length;j++){
    const alternative=options[j],loss=Math.max(0,main.utility-alternative.utility);
    const prior=advantage(ranks[j][before],ranks[0][before],loss);
    const posterior=advantage(ranks[j][after],ranks[0][after],loss);
    const gain=usePrior?prior:posterior;
    if(gain>eps)viable.push({j,gain,prior,posterior,loss});
  }
  viable.sort((a,b)=>b.gain-a.gain);
  if(!viable.length||viable[1]&&viable[0].gain-viable[1].gain<=eps)return;
  const t=viable[0];
  return {...t,emerging:t.prior<=eps&&t.posterior>eps};
}
export class PaidInquiry{
  constructor({models,stats=offerCounts(),apply=false,control=false,broad=false,count=false,free=false}={}){
    if(!models?.length)throw Error('Missing role menus');
    this.stats=stats;this.apply=apply;this.broad=broad;this.free=free;
    this.policy={measure:count?'count':'active',usePrior:control};
    this.match=memories(models);
  }
  clear(returned=false){
    if(returned)this.stats.reset++;
    this.last=undefined;this.pending=undefined;this.follow=false;
  }
  decide(scene,menu,plan,offered,actual,tried,guard){
    const m=this.stats;m.assessed++;
    const last=this.last;
    if(!last)return;
    m.previous++;
    if(!offered?.length){m.blocked++;return}
    if(guard||!candidate(plan)){m.protected++;return}
    m.allowed++;
    const held=actual(plan.command,plan);
    if(sameCommand(held,last.c)){m.duplicate++;return}
    const family=channel(held);
    if(channel(last.c)!==family){m.cross++;if(!this.broad)return}
    else m.same++;
    const options=[plan],inputs=[held],seen=new Set([opKey(held),opKey(last.c)]);
    for(const t of offered){
      if(!candidate(t)||tried(t.command))continue;
      const q=actual(t.command,t),id=opKey(q);
      if(channel(q)!==family||seen.has(id))continue;
      seen.add(id);options.push(t);inputs.push(q);
      if(options.length>=8)break;
    }
    m.candidates+=options.length;
    if(options.length<2)return;
    m.untried++;
    const p=paidObservation(last.s,last.c,scene,last.menu,menu);
    if(!p.measured)return;
    m.earlier++;
    const analogs=this.match(p,describeMenu(scene,inputs));
    if(analogs.length<2)return;
    m.covered++;m.predicted+=analogs.length;
    const {unknown,ranks}=expectedChanges(analogs,p.measured,false);
    if(unknown)m.unknown++;else m.exact++;
    const best=reassign(options,ranks,this.policy);
    if(!best)return;
    m.available++;
    if(best.emerging)m.shifted++;else m.unchanged++;
    if(!this.free&&!this.policy.usePrior&&!best.emerging)return;
    m.approved++;
    if(!this.apply)return;
    const proof={prior:last.c,held,proposed:inputs[best.j],evidence:p.measured,unknown,
      estimates:[ranks[0],ranks[best.j]],laws:analogs.length,criterion:this.policy.measure,
      comparison:best,gain:best.gain};
    this.pending=proof;m.used++;
    return {choice:options[best.j],proof};
  }
  observe(s,c,n,credit,changed,menu){
    const m=this.stats;m.observed++;
    if(this.follow){m.followed++;if(credit)m.outcome++}
    this.follow=false;
    if(this.pending){
      if(sameCommand(c,this.pending.proposed)){
        m.checked++;
        if(credit)m.credited++;
        else if(changed)m.visible++;
        else m.quiet++;
        this.follow=!!n&&!credit;
      }else m.interrupted++;
      this.pending=undefined;
    }
    this.last=n&&!credit?{s,c,menu}:undefined;
  }
}
