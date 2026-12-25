import {Investigation,act,numberOf} from './law-program.mjs';
import {readBasis,orientations} from './visual-axes.mjs';
import {readInscribed,arrangement,locateBody,lamps,litMotifs} from './inscribed-network.mjs';
import {start,signature,cross,pathToAccess} from './network-reach.mjs';
import {sampleNetwork,inquiries} from './network-questions.mjs';

export class MutablePassages extends Investigation{
  constructor(k,options={}){super(k,'mutable-passages');this.options=options}
  recognize(b){
    if(b.o.available_action_refs.slice().sort().join()!=='ACTION1,ACTION2,ACTION3,ACTION4')return;
    const basis=readBasis(b.rows);
    if(!basis?.ticks||basis.reverseX==null)return;
    const {local,axes}=orientations(b.rows,basis).next().value;
    const g=readInscribed(local);
    if(!g)return;
    return {g,basis,axes,state:start(g),confirmed:this.experience.has('pose-after-entry'),
      options:this.options,rewrites:new Map(),denied:new Set(),history:[],versions:new Set([g.initial.name])};
  }
  decide(m,b){
    if(m.stop)return;
    const plan=pathToAccess(m,b.left);
    if(!plan)return;
    const {chain,experiment,probes,explored}=plan,e=chain[0];
    const law=experiment?'conditional':e.links.length&&!e.earned?'bridge':e.links.length?'credit':'passage';
    return {law,command:act(m.axes[e.d-1]),cost:chain.length,strength:.998,
      evidence:{experiment,explored,probes,confirmed:m.confirmed,from:m.state.at,
        required:m.g.ends,acquired:m.state.seen,partners:m.state.net.peer,
        changesKnown:m.rewrites.size,receiver:m.g.goal,
        route:chain.map(a=>({d:a.d,at:a.s.at,via:a.links,earned:a.earned,revision:a.change,credit:a.won}))},
      forecast:{at:e.s.at,via:e.links,balance:e.s.seen,contact:e.change,credit:e.won}};
  }
  foresee(m,b,c){
    const d=m.axes.indexOf(numberOf(c))+1;
    if(!d)return;
    m.test=cross(m,m.state,d);
    return inquiries(m,m.test).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return sampleNetwork(m,b,n,w)}
  revise(m,b,c,n,w,own,o,checks){
    const s=m.state,e=m.test;
    m.history.push(s);
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    if(w)return;
    if(!o?.body||!o.net||!o.flags||!e){
      m.stop=true;return;
    }
    if(o.moved)m.confirmed=true;
    if(o.rewired){
      m.rewrites.set(s.net.name,o.net);
      m.versions.add(o.net.name);
    }
    // A peer can demonstrate a link before this program has acted.
    const used=o.pair??(checks.every(q=>q.matched!==false)?e.links:[]);
    let seen=s.seen;
    for(const at of used)seen|=1<<m.g.ends.indexOf(at);
    m.state={...o.body,net:o.net,seen};
    const coherent=litMotifs(o.net,seen)===o.flags.lit;
    if(!coherent||e.s.at!==o.body.at||o.rewired!==e.change){
      m.denied.add(signature(s)+'/'+e.d);
      m.stop=!coherent;
      if(own&&!o.repeated&&n.canUndo)return {blocked:true,learned:true,back:1,
        reason:'test invalidated the expected transport, assignment or control'};
    }
    return {crossed:used,versions:m.versions.size,acquired:seen};
  }
  restore(m,b,op){
    const reset=op?.host==='reset',s=reset?start(m.g):m.history.pop();
    if(!s)return false;
    const {local}=orientations(b.rows,m.basis).next().value;
    const net=arrangement(m.g,local),body=locateBody(m.g,local);
    if(net?.name!==s.net.name||body?.at!==s.at||body.facing!==s.facing||
        lamps(m.g,local)?.lit!==litMotifs(s.net,s.seen))return false;
    if(reset)m.history=[];
    m.state=s;m.stop=false;
    return true;
  }
}
