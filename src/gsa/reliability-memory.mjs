import {MethodMemory} from './method-memory.mjs';

// Three different claims: an observed transport, the attribution of that
// transport, and permission to reuse it as a source of control hypotheses.
const identity=r=>JSON.stringify([r.layout,r.refs]);
const states=['incomplete','isolated','competing','retained','replaced','confirmed'];
const validRef=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const decisive=s=>['retained','replaced','confirmed'].includes(s);
export class ReliabilityMemory extends MethodMemory {
  #events=new Map();
  #keys=new Set();
  constructor(data){
    const upgraded=data?.version===2;
    super(upgraded?{version:1,records:data.records}:data);
    for(const r of super.checkpoint().records)this.#keys.add(identity(r));
    if(upgraded){
      if(!Array.isArray(data.events)||data.events.length>12288)throw Error('invalid reliability journal');
      for(const e of data.events)this.assess(e);
    }
  }
  // Replay can re-examine an existing record, but supplies no extra vote.
  learn(path,review){
    const r=new MethodMemory().learn(path,review);
    if(r&&(this.record(r)||this.#keys.has(identity(r)))){
      this.#keys.add(identity(r));
      return r;
    }
  }
  assess({layout,refs,state,witness=[],rivals=0}){
    const key=identity({layout,refs});
    if(!this.#keys.has(key)||!states.includes(state)||!Number.isSafeInteger(rivals)||rivals<0||
       !Array.isArray(witness)||!witness.every(validRef)||
       (decisive(state)?witness.length!==3||witness[0]===witness[1]||witness[1]===witness[2]:witness.length!==0)||
       (['competing','retained','replaced'].includes(state)&&!rivals))
      throw Error('invalid attribution evidence');
    const rows=this.#events.get(key)??[];
    // Keep the first witness per state. Repetition cannot amplify a verdict.
    if(!rows.some(t=>t.state===state)){
      rows.push({layout,refs:[...refs],state,witness:[...witness],rivals});
      this.#events.set(key,rows);
    }
    return this.rating({layout,refs});
  }
  rating(record){
    const events=this.#events.get(identity(record))??[];
    const has=status=>events.some(e=>e.state===status);
    const positive=has('retained')||has('confirmed');
    const role=has('replaced')?(positive?'conflict':'withdrawn'):
      positive?'contrasted':has('competing')?'suspended':has('isolated')?'provisional':
      has('incomplete')?'incomplete':'unexamined';
    return {role,eligible:role==='contrasted'||role==='provisional',
      evidence:structuredClone(events)};
  }
  usable(record){
    // A negative local test is still evidence against this use.
    return record.method==='recall'||this.rating(record).eligible;
  }
  checkpoint(){
    return {...super.checkpoint(),version:2,events:structuredClone([...this.#events.values()].flat())};
  }
}
