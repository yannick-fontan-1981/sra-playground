// Compare occurrence orders. An accepted result is always qualified
// by an actual external consequence. A failed reception can reflect
// a bad pose, so do not extrapolate it to untried orderings.
import {ordersOf} from './reassignments.mjs';
import {orderEvidence} from './plan-tests.mjs';

export class InputOrders{
  evidence=new Map();
  propose(id,keys,{vary=true}={}){
    if(keys.length<2||keys.length>5||new Set(keys).size!==keys.length)return;
    const scope=JSON.stringify([id,keys]);
    const entries=this.evidence.get(scope)??new Map();
    const {orders}=ordersOf(keys.length);
    const tests=orders.map(seq=>{
      const info=entries.get(seq.join());
      const value=info&&((info.yes>0)!==(info.no>0))?info.yes>0:null;
      return {seq,value};
    });
    const proof=orderEvidence(keys.length,tests);
    const positives=tests.filter(t=>t.value);
    const novel=tests.filter(t=>!entries.has(t.seq.join()));
    const stable=positives.length&&tests.every(t=>t.value!==false)&&entries.size===positives.length;
    // Prefer a new input order only on an otherwise required use.
    // Disagree with as many of the attested precedences as possible.
    const separation=p=>Math.min(...positives.map(t=>p.seq.reduce((n,a,i)=>
      n+p.seq.slice(i+1).filter(b=>t.seq.indexOf(a)>t.seq.indexOf(b)).length,0)));
    const contrast=vary&&stable&&novel.length;
    const chosen=contrast?novel.sort((a,b)=>separation(b)-separation(a))[0]:positives[0]??tests[0];
    return {scope,seq:chosen.seq,ordered:chosen.seq.map(j=>keys[j]),proof,
      tested:entries.size,contrast:!!contrast};
  }
  record(trial,observed){
    if(!trial||typeof observed!=='boolean')return;
    if(!this.evidence.has(trial.scope))this.evidence.set(trial.scope,new Map());
    const m=this.evidence.get(trial.scope),k=trial.seq.join();
    const stats=m.get(k)??{yes:0,no:0};
    stats[observed?'yes':'no']++;
    m.set(k,stats);return {...stats};
  }
}
