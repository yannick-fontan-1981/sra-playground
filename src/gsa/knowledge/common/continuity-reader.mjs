// The examiner owns worlds, rewards and episode identities. This reader
// receives an observed prefix and a public menu. Its receipts cannot
// include the unrealized response to an alternative command.
import {measure} from '../atlas/address-effort.mjs';
import {readContinuity} from './continuity-sensor.mjs';
import {blank,compactContinuity,updateContinuity,vocabulary} from './continuity-memory.mjs';
import {specialize,buildInquiry} from './continuity-inquiry.mjs';

const initial=()=>({search:60000,walks:8,edges:300000,investigations:4,probes:12,tests:12288});
const expose=x=>JSON.stringify(x);
function sample(state,facts,cost){
  if(!cost.assess(0,state.receipts.length*vocabulary.length))return;
  const previous=state.receipts.find(t=>vocabulary.every(k=>t.facts[k]===facts[k]));
  if(!previous)return true;
  const [a,b,c,d]=previous.counts;
  return c+d<=a+b;
}

export function createContinuity({memory,exact,options={}}={}){
  const state=memory??blank();
  const lookup=new Map(exact??[]);
  let effort,witnesses,pending,view;
  function consider(input){
    if(pending)throw Error('Missing public return');
    const {menu,remaining}=input;
    if(!effort){
      effort=initial();
      // Charge the historical calibration and its one public observation.
      effort.investigations--;effort.probes--;
      witnesses=0;
    }
    const cost=measure(effort,{direct:true});
    const s=readContinuity(input,cost);
    const e=s.evidence;
    const trail={spentBefore:remaining,work:s.work};
    const decide=(command,origin,claim)=>{
      const evaluation=cost.report();
      pending={command,claim,e,origin,cost};
      return {command,origin,...claim&&{preserve:claim.preserve},evaluation,trail};
    };
    if(!e||!remaining||!menu.includes(6))return decide(null,s.stop??'no-means');
    const entered=options.role?options.role===e.role:true;
    trail.reading={role:e.role,facts:e.facts,original:e.from,addresses:e.claims,absent:e.absent};
    const prior=options.expect&&entered?specialize(state,e,cost,options):null;
    const rule=prior?.attached?prior.assessment:null;
    const q=buildInquiry(e,options.noQuestion?null:rule,menu,remaining,cost,{...options,
      explore:!!options.explore||!options.expect});
    trail.prior=prior;
    trail.inquiry=q;
    const gap=e.absent.some(Boolean),canWait=menu.includes(5)&&remaining>=2;
    const approved=options.alwaysWait?canWait:options.firstGap?gap&&canWait:q.possible&&canWait;
    if(approved&&effort.investigations&&effort.probes&&
      !options.noMeasure&&!options.noInfluence&&(!witnesses||!options.singleRead)){
      witnesses++;
      effort.investigations--;effort.probes--;
      return decide({d:5},'obtain-evidence');
    }
    let preserve=true,origin='preserve';
    if(options.collectCache||options.cache){
      if(!cost.assess(0,input.frame.length*input.frame[0].length*2))return decide(null,'capacity');
      view=expose(input);
    }
    if(options.cache&&lookup.has(view)){
      preserve=lookup.get(view);origin='same-context';
    }else if(options.active){
      preserve=sample(state,e.facts,cost);
      if(preserve===undefined)return decide(null,'capacity');
      origin='balance-observations';
    }else if(rule?.direction&&!options.noInfluence&&!options.noBinding){
      preserve=rule.direction===1;origin='rebound';
    }else if(options.cautious&&rule?.direction===0)return decide(null,'unresolved');
    const claim=e.claims.find(t=>t.preserve===preserve);
    if(!cost.assess(1,e.claims.length))return decide(null,'capacity');
    return decide({d:6,p:claim.at},origin,claim);
  }
  function receive(result){
    if(!pending)throw Error('No forecast');
    const {cost,e,claim,command}=pending;
    pending=undefined;
    let revision;
    if(result.observed&&command?.d===6&&claim){
      if(options.learn)
        revision=updateContinuity(state,e.facts,claim.preserve,result.credit,cost);
      if(options.collectCache&&result.credit)lookup.set(view,claim.preserve);
    }
    if(result.end){effort=undefined;view=undefined}
    return {revision:revision??null,evaluation:cost.report()};
  }
  return {consider,receive,save:()=>({memory:compactContinuity(state),
    ...options.learn&&{acquisition:structuredClone(state)},
    ...options.collectCache&&{exact:[...lookup]}})};
}
