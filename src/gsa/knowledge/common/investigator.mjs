// Public observation, legal actions, acknowledgement. No family, role
// assignment, score of an alternative or acquisition order is supplied.
import {measure} from '../atlas/address-effort.mjs';
import {initialEffort} from './continuity-budget.mjs';
import {readContinuity} from './continuity-sensor.mjs';
import {blank,compactContinuity,updateContinuity} from './continuity-memory.mjs';
import {methodFacts,methods,chooseContact,chooseMethod} from './empirical-choice.mjs';
import {prepareReading} from './prepare-contrast.mjs';

export function createInvestigator({memory,options={},exact}={}){
  const book=memory??{effect:blank(),means:blank()};
  const cache=new Map(exact??[]);
  let effort,pending;
  function consider(input){
    if(pending)throw Error('Missing return');
    if(!effort){
      effort=initialEffort();effort.probes--;effort.investigations--;
    }
    const {menu,remaining}=input;
    const cost=measure(effort,{direct:true}),s=readContinuity(input,cost,true),e=s.evidence;
    const trail={work:s.work};
    function decide(command,origin,kind=null){
      pending={cost,input,command,kind,trail,e};
      return {command,origin,trail,evaluation:cost.report()};
    }
    if(!e||remaining<=0||!menu.includes(6))return decide(null,s.stop??'unavailable');
    const facts=methodFacts(e);
    const contact=chooseContact(book.effect,e,cost,options);
    const inquiry=facts&&chooseMethod(book.means,facts,cost,options);
    trail.role=e.role;
    trail.predicates=e.facts;
    trail.contact=contact;
    if(!contact||facts&&!inquiry)return decide(null,'exhausted');
    let query;
    if(facts){
      trail.context=facts;
      trail.method=inquiry;
      query=prepareReading(e,menu,remaining,contact,inquiry,cost,options);
      trail.inquiry=query;
    }
    let choice=query?.prepared;
    let commit=contact.best;
    if(options.balance&&contact.source==='episode-counts')
      commit=Number(contact.rates[1].count<=contact.rates[0].count);
    if(options.collectCache||options.cache){
      if(!cost.assess(0,input.before.length*input.before[0].length*2))return decide(null,'cache-cost');
      const hit=cache.get(JSON.stringify(input));
      if(options.cache){
        choice=hit?.type==='measure'?query?.options.find(v=>v.index===hit.index):null;
        commit=hit?.type==='commit'?hit.index:1;
        trail.hit=!!hit;
      }
    }
    if(options.mute||options.noMethod)choice=null;
    if(options.mute||options.noEffect)commit=1;
    if(options.passiveValue&&query?.room&&query.incomplete)
      choice=query.options.find(v=>v.index===1);
    if(choice){
      effort.investigations--;effort.probes--;
      return decide(choice.command,'observe',{type:'measure',index:choice.index});
    }
    if(!cost.assess(1,e.claims.length))return decide(null,'exhausted');
    const address=e.claims.find(t=>Number(t.preserve)===commit).at;
    return decide({d:6,p:address},'apply',{type:'commit',index:commit});
  }
  function receive(feedback){
    if(!pending)throw Error('Unexpected acknowledgement');
    const {cost,kind,e,input,trail}=pending;
    pending=null;
    let revision,read=null;
    if(kind?.type==='measure'){
      // Use only the actual reply to the actual operation. Losing
      // the opportunity is evidence of a failed measurement, never
      // evidence about what the hidden sign meant.
      if(feedback.next){
        const check=readContinuity({...input,frame:feedback.next},cost,true);
        const peer=check.evidence;
        const comparable=peer&&peer.role===e.role&&peer.now.every((p,i)=>
          p.every((v,j)=>v===e.now[i][j]));
        if(comparable)read=peer.absent.every(v=>!v);
      }else if(feedback.end&&!feedback.credit)read=false;
      if(options.learn&&read!=null)
        revision=updateContinuity(book.means,trail.context,!!kind.index,read,cost,methods);
    }else if(kind?.type==='commit'&&feedback.end&&options.learn){
      revision=updateContinuity(book.effect,e.facts,!!kind.index,feedback.credit,cost);
    }
    if(options.collectCache&&kind&&(read||feedback.credit))
      cache.set(JSON.stringify(input),kind);
    if(feedback.end)effort=null;
    return {revision:revision??null,read,evaluation:cost.report()};
  }
  return {consider,receive,save:()=>({
    memory:{effect:compactContinuity(book.effect),means:compactContinuity(book.means)},
    ...options.learn&&{acquisition:structuredClone(book)},
    ...options.collectCache&&{exact:[...cache]}})};
}
