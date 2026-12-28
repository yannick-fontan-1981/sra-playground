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
  #primary(e){
    if(!e||e.refs[1]===e.witness[1])return;
    for(const rows of this.#events.values()){
      if(rows.some(t=>['retained','replaced'].includes(t.state)&&
        t.refs.every((v,i)=>v===e.witness[i])&&t.witness.every((v,i)=>v===e.refs[i])))return rows;
    }
  }
  rating(record){
    const events=this.#events.get(identity(record))??[];
    const has=status=>events.some(e=>e.state===status);
    const positive=has('retained')||has('confirmed');
    const contrast=events.find(e=>e.state==='confirmed');
    const linked=this.#primary(contrast);
    const broken=contrast&&contrast.refs[1]!==contrast.witness[1]&&(!linked||
      (linked.some(t=>t.state==='replaced')&&linked.some(t=>['retained','confirmed'].includes(t.state))));
    const role=broken?'dependency-open':has('replaced')?(positive?'conflict':'withdrawn'):
      positive?'contrasted':has('competing')?'suspended':has('isolated')?'provisional':
      has('incomplete')?'incomplete':'unexamined';
    return {role,eligible:role==='contrasted'||role==='provisional',
      evidence:structuredClone(events)};
  }
  mayAdapt(source,seeds){
    if(super.mayAdapt(source,seeds))return true;
    // One episode, one vote. A verified second axis can license a new
    // experiment without counting a second independent source.
    for(const entries of this.#events.values()){
      const e=entries.find(t=>t.layout===source.layout&&t.state==='confirmed');
      if(!e||this.rating(e).role!=='contrasted'||e.refs[1]===e.witness[1])continue;
      if(this.#primary(e)){
        source.license={kind:'two-axis',primary:[...e.witness],contrast:[...e.refs]};
        return true;
      }
    }
    return false;
  }
  usable(record){
    // A negative local test is still evidence against this use.
    if(record.method==='recall')return true;
    const rating=this.rating(record);
    if(!rating.eligible)return false;
    // When the old role survives, its two linked transports describe
    // one source. Keep both receipts, count the verified contrast once.
    const retained=rating.evidence.find(e=>e.state==='retained');
    if(retained){
      const other={layout:record.layout,refs:retained.witness};
      const pair=this.rating(other);
      if(pair.eligible&&pair.evidence.some(e=>e.state==='confirmed'))return false;
    }
    return true;
  }
  checkpoint(){
    return {...super.checkpoint(),version:2,events:structuredClone([...this.#events.values()].flat())};
  }
}
