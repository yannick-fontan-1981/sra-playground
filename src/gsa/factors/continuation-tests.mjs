// Episode-local continuation tests. A public description may be
// sufficient for one action and conceal a distinction for another.
// Keep both descriptions. A path only reuses stable, witnessed edges.
// No action is supplied to the pilot by a teacher or an examiner.
import {encoded} from './collections.mjs';
import {answers} from './result-readings.mjs';
import {opKey} from './effects.mjs';

const countNames='states peers edges conflicts repeated offered selected rerouted prepared restored broken cancelled tested different same unknown credit'.split(' ');
export const testCounts=()=>Object.fromEntries(countNames.map(k=>[k,0]));
const key=p=>opKey(p.command);
const info=p=>-p*Math.log2(p)-(1-p)*Math.log2(1-p);
const response=t=>t&&Object.keys(t).filter(k=>typeof t[k]==='boolean').sort().map(k=>[k,t[k]]);
const available=p=>p?.command&&Number.isFinite(p.utility);

// All edges are local to a level. Reobserving a public state under the
// same controls can refute its use as a deterministic navigation cue.
export class ContinuationTests{
  constructor(counts=testCounts()){
    this.counts=counts;
    this.byScreen=new Map();
    this.byView=new Map();
    this.beliefs=new Map();
    this.pending=undefined;
  }
  interrupt(){
    if(this.pending)this.counts.cancelled++;
    this.pending=undefined;
  }
  screen(s,menu){
    const pixels=s.rows.flatMap(row=>Array.from(row));
    const exact=encoded([s.w,s.h,menu,pixels]);
    const prior=this.byScreen.get(exact);
    if(prior)return prior;
    const {coarse}=answers('tuple',pixels);
    const view=encoded([s.w,s.h,menu,coarse]);
    if(!this.byView.has(view))this.byView.set(view,[]);
    const peers=this.byView.get(view);
    const node={id:this.byScreen.size,peers,edges:new Map(),offers:new Set()};
    this.counts.states++;
    if(peers.length)this.counts.peers++;
    peers.push(node);
    this.byScreen.set(exact,node);
    return node;
  }
  learn(before,after,command,answer,ref){
    const prior=before.edges.get(command);
    if(!prior){
      before.edges.set(command,{after,answer,ref,uses:1,unstable:false});
      this.counts.edges++;
      return;
    }
    prior.uses++;
    if(!prior.unstable&&(after!==prior.after||encoded(answer)!==encoded(prior.answer))){
      prior.unstable=true;
      this.counts.conflicts++;
    }
  }
  // Unknown and refuted are distinct. A comparison must ask exactly
  // the same question of both previously indistinguishable states.
  nominations(start,first,left,choices){
    const queue=[{node:start,path:[]}],seen=new Set([start]);
    const tests=[];
    for(const {node,path} of queue){
      if(path.length>=left)continue;
      if(node.peers.length>1)for(const action of node.offers){
        if(node.edges.has(action))continue;
        const initial=path[0]?.action??action;
        const offer=choices.get(initial);
        if(!offer)continue;
        const group=node.peers.map(t=>t.edges.get(action)).filter(t=>t?.after&&!t.unstable&&t.answer?.length);
        if(!group.length)continue;
        // A prediction licensed by a real observation, selected by
        // agreement and sample count. Never read a future game frame.
        const votes=new Map();
        for(const t of group){
          const k=encoded(t.answer);
          votes.set(k,(votes.get(k)??0)+1);
        }
        const reference=group.reduce((a,b)=>votes.get(encoded(a.answer))>=votes.get(encoded(b.answer))?a:b);
        const belief=this.beliefs.get(action)??[0,0];
        const prior=(1+belief[1])/(2+belief[0]+belief[1]);
        const gain=info(prior)/(1+path.length);
        const loss=first.utility-offer.utility;
        if(!(gain>loss))continue;
        tests.push({path,action,goal:node.id,reference:reference.ref,expected:reference.answer,
          gain,loss,net:gain-loss,prior});
      }
      if(path.length+1>=left)continue;
      for(const [action,edge] of node.edges){
        if(edge.unstable||!edge.after||seen.has(edge.after)||!node.offers.has(action))continue;
        seen.add(edge.after);
        queue.push({node:edge.after,path:path.concat({action,after:edge.after.id})});
      }
    }
    return tests;
  }
  compare(s,menu,ranked,left){
    const first=ranked[0];
    if(!available(first)||left<1){this.interrupt();return}
    const choices=new Map();
    for(const offer of ranked)if(available(offer)&&!choices.has(key(offer)))choices.set(key(offer),offer);
    const start=this.screen(s,menu);
    start.offers=new Set(choices.keys());
    let question=this.pending;
    const continued=!!question;
    if(question){
      if(question.at!==start.id||question.path.length>=left){this.interrupt();return}
    }else{
      // No extra cost for revisiting a useful state on a plan. Require
      // a known outcome of the exact incumbent input in this state.
      const previous=start.edges.get(key(first));
      if(!previous||previous.unstable||!previous.after||first.route?.length)return;
      this.counts.repeated++;
      const tests=this.nominations(start,first,left,choices);
      if(!tests.length)return;
      this.counts.offered+=tests.length;
      question=tests.reduce((a,b)=>a.net>=b.net?a:b);
    }
    const step=question.path[0],action=step?.action??question.action;
    const choice=choices.get(action);
    if(!choice||step&&start.edges.get(action)?.unstable){this.interrupt();return}
    const loss=first.utility-choice.utility;
    const gain=info(question.prior)/(1+question.path.length);
    if(gain<=loss){this.interrupt();return}
    this.counts.selected+=Number(!continued);
    this.counts.rerouted+=Number(action!==key(first));
    return {choice,proof:{...question,at:start.id,loss,gain,net:gain-loss,continued}};
  }
  observe(s,menu,next,nextMenu,c,facts,credit,ref,question){
    const before=this.screen(s,menu);
    const after=next&&!credit?this.screen(next,nextMenu):undefined;
    const answer=response(facts),id=opKey(c);
    this.learn(before,after,id,answer,ref);
    if(!question){this.interrupt();return}
    this.pending=undefined;
    const {path,action,goal,expected,reference}=question;
    const [step,...suffix]=path;
    const receipt={reference,ref};
    if(credit){this.counts.credit++;return {...receipt,credit}}
    if(before.id!==question.at||id!==(step?.action??action)||!after){
      this.counts.broken++;return {...receipt,restored:false};
    }
    if(step){
      this.counts.prepared++;
      const restored=step.after===after.id&&!before.edges.get(id).unstable;
      if(restored){
        this.counts.restored++;
        this.pending={...question,path:suffix,at:after.id};
      }else this.counts.broken++;
      return {...receipt,restored};
    }
    if(!answer?.length||before.id!==goal||encoded(answer.map(t=>t[0]))!==encoded(expected.map(t=>t[0]))){
      this.counts.unknown++;return {...receipt,comparable:false};
    }
    const changed=encoded(answer)!==encoded(expected);
    const belief=this.beliefs.get(id)??[0,0];
    belief[Number(changed)]++;this.beliefs.set(id,belief);
    this.counts.tested++;
    this.counts[changed?'different':'same']++;
    return {...receipt,comparable:true,changed};
  }
}
