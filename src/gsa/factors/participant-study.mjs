// One command can test several recipients. The prior estimates the
// number of observable changes worth checking. Only the issued action
// becomes evidence. Appearing to move after B alone cannot establish
// that the preceding command was what made the movement possible.
import {PotentialParticipants,terms} from './potential-participants.mjs';
import {canReview} from './connect-plans.mjs';
import {estimate} from './learn-circumstances.mjs';
import {move} from './scene.mjs';

export const studyFields='transitions available queries alternatives proposed first covered protected eligible compared useful switched repeated monitored executed interrupted response readings tracked missing stationary shifted fresh freshActions beforeAndAfter mobileActions next nextCredit immediate credited attempts moved newlyActive restored stale';
export const participantCounts=()=>Object.fromEntries(studyFields.split(' ').map(k=>[k,0]));
const plain=t=>canReview(t)&&!t.route&&t.relation==='response'&&move(t.command.d);
const tolerance=1e-10;
export function values(claims,tree){
  const groups=new Map();
  for(const claim of claims){
    const p=estimate(tree,terms(claim,'SRH'));
    if(!Number.isFinite(p)||p<0||p>1)throw Error('Invalid conditional prior');
    const item=groups.get(claim.d)??{sum:0,best:0,unseen:0,actors:[]};
    const novel=!claim.history.includes('moved');
    item.sum+=p;item.best=Math.max(item.best,p);item.unseen+=Number(novel);
    item.actors.push({id:claim.recipient,p,novel});
    groups.set(claim.d,item);
  }
  return groups;
}
export function prefer(main,alternatives,groups,method){
  if(!['sum','best'].includes(method))throw Error('Unknown score');
  const held=groups.get(main.d);
  if(!held)return;
  const offers=[];
  for(const item of alternatives){
    const choice=groups.get(item.d);
    if(!choice||item.d===main.d)continue;
    const price=Math.max(0,main.utility-item.utility);
    const gain=choice[method]-held[method]-price;
    if(gain>tolerance)offers.push({...item,gain,price});
  }
  offers.sort((a,b)=>b.gain-a.gain);
  if(!offers.length||offers[1]&&offers[0].gain-offers[1].gain<=tolerance)return;
  return offers[0];
}
export class ParticipantStudy{
  constructor({tree,stats=participantCounts(),apply=false,individual=false}={}){
    if(!Number.isFinite(tree?.p))throw Error('Missing prior for potential participants');
    this.stats=stats;this.tree=tree;this.apply=apply;this.method=individual?'best':'sum';
    this.reader=new PotentialParticipants();
  }
  clear(restored=false){
    if(restored)this.stats.restored++;
    this.reader.clear();this.last=this.pending=undefined;this.next=false;
  }
  decide(ref,menu,main,options,actual,tried,guard){
    const m=this.stats,last=this.last;
    if(!last)return;
    if(ref!==last.ref){m.stale++;this.clear();return}
    const shared=menu.filter(d=>move(d)&&last.menu.includes(d));
    if(shared.length<2)return;
    m.available++;
    const claims=this.reader.propose(shared);
    if(!claims.length)return;
    const groups=values(claims,this.tree);
    m.queries++;m.alternatives+=groups.size;m.proposed+=claims.length;
    m.first+=claims.filter(t=>!t.history.includes('moved')).length;
    this.pending={groups,prior:last.d,ref,scene:this.reader.scene.n};
    if(!options?.length||guard||!plain(main)){m.protected++;return}
    const original={d:actual(main.command,main).d,utility:main.utility};
    if(!groups.has(original.d))return;
    m.eligible++;
    const eligible=new Map();
    for(const choice of options){
      if(!plain(choice)||tried(choice.command))continue;
      const d=actual(choice.command,choice).d;
      if(!groups.has(d)||d===original.d)continue;
      const earlier=eligible.get(d);
      if(!earlier||earlier.utility<choice.utility)eligible.set(d,{d,choice,utility:choice.utility});
    }
    if(!eligible.size)return;
    m.compared++;
    const selected=prefer(original,[...eligible.values()],groups,this.method);
    if(!selected)return;
    m.useful++;
    if(!this.apply)return;
    m.switched++;
    if(selected.d===last.d)m.repeated++;
    const {choice,d,gain,price}=selected;
    this.pending.chosen=d;
    const rank=[...groups].map(([direction,t])=>({direction,participants:t.actors.length,unseen:t.unseen,sum:t.sum,best:t.best}));
    const top=groups.get(d).actors.slice().sort((a,b)=>b.p-a.p).slice(0,4);
    return {choice,proof:{held:original.d,proposed:d,method:this.method,gain,price,rank,top}};
  }
  observe(s,c,n,credit,menu,input,output){
    const m=this.stats,p=this.pending;
    m.transitions++;
    if(this.next){m.next++;if(credit)m.nextCredit++}
    this.next=false;
    if(p){
      const changed=p.chosen!=null&&p.chosen===c.d&&p.ref===input;
      if(changed){
        m.executed++;
        if(credit)m.immediate++;
        else if(n)this.next=true;
      }else if(p.chosen!=null)m.interrupted++;
      const g=p.groups.get(c.d);
      if(g&&p.ref===input){
        m.covered++;m.monitored+=g.actors.length;
        if(credit)m.credited++;
        else if(n){
          m.response++;
          const status=this.read(p.scene,n,c.d,p.prior,g.actors);
          if(status.changed)m.mobileActions++;
          if(status.fresh)m.freshActions++;
          if(changed){
            m.attempts++;if(status.changed)m.moved++;
            if(status.fresh)m.newlyActive++;
          }
        }
      }
    }
    this.pending=undefined;
    if(!n||credit){this.clear();return}
    this.reader.observe(s,c,n);
    this.last={ref:output,d:c.d,menu:menu.slice()};
  }
  read(s,n,d,prior,actors){
    const m=this.stats;
    let changed=false,fresh=false;
    for(const {id,novel}of actors){
      const t=s.all[id],parts=n.kinds.get(t.kind);
      m.readings++;
      if(parts?.length!==1){m.missing++;continue}
      m.tracked++;
      if(t.signature===parts[0].signature){m.stationary++;continue}
      m.shifted++;changed=true;
      if(novel){m.fresh++;fresh=true}
      if(d===prior)m.beforeAndAfter++;
    }
    return {changed,fresh};
  }
}
