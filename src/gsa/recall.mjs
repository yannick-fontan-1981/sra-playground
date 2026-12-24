// Online memory. A transferred pattern is a question about the new scene.
// No foreign result is allowed to become a witness in the local knowledge tree.
import { Analogy } from './analogy.mjs';
import { describe, verdict } from './experience.mjs';

const rates = (s,k) => (1+(s?.[k]??0))/(2+(s?.n??0));
const bin = n => n.toString(2);
const quantize = p => Math.max(1,Math.min(15,Math.round(p*16)));
const round = v => Math.round(1e6*v)/1e6;

// Which predictor better anticipated the last independent observation?
// Only past forecasts, fixed before seeing the outcome, can be compared.
// The algebraic operator takes exact binary masses. Reserve a residual
// probability for every outcome, including after a run of failures.
export function reliability(run,last) {
  if(!last)return {foreign:.5};
  const inputs=['foreign','local'].map(k=>{
    const likelihood=quantize(last.actual?last[k]:1-last[k]);
    return [k,'1',bin(likelihood),bin(16-likelihood)];
  });
  const {posterior}=run.ask('K06',{rows:inputs});
  const [,n,d]=posterior.find(([h])=>h==='foreign');
  return {foreign:parseInt(n,2)/parseInt(d,2),witness:last.ref};
}

export class Recall {
  constructor(knowledge,arm,examples,fixedBeliefWeight) {
    if(fixedBeliefWeight!==undefined&&(!Number.isFinite(fixedBeliefWeight)||fixedBeliefWeight<0||fixedBeliefWeight>1))
      throw Error('Invalid belief weight');
    this.fixedBeliefWeight=fixedBeliefWeight;
    if(!Array.isArray(examples)||(!examples.length&&arm!=='local'))throw Error('Missing isolated memory');
    this.arm=arm;
    this.k=knowledge;
    this.bank=new Analogy(examples);
    this.local=new Map();
    this.tried=new Map();
  }
  boundary(){
    this.last=undefined;
    this.ready=undefined;
    this.tried.clear();
  }
  view(b) {
    if(b.o.observation_ref!==this.ref) {
      this.ref=b.o.observation_ref;
      this.scene=describe(b.rows,b.o.available_action_refs);
      this.ready=undefined;
    }
    return this.scene;
  }
  estimate(b,c) {
    const {signature,hit}=this.view(b).sample(c);
    const result=this.bank.predict(signature);
    const tally=this.local.get(signature.kind);
    const token=JSON.stringify(signature);
    const tests={};
    for(const [name,f] of Object.entries(result.forecasts)) {
      const local=rates(tally,name);
      const prior=this.arm==='frequency'?f.pooled:this.arm==='local'?0.5:f.transfer;
      const sample=this.tried.get(token);
      // Direct local evidence about this context progressively dominates
      // a prior with an effective mass of two observations.
      const adaptive=(prior*2+(sample?.[name]??0))/(2+(sample?.n??0));
      tests[name]={local:round(local),prior:round(prior),adaptive:round(adaptive),
        pooled:round(f.pooled),for:f.for,against:f.against};
    }
    return {signature,hit,result,token,tests};
  }
  compete(b,candidates,run){
    if(!candidates.length)return;
    this.view(b);
    // The comparison policies substitute a constant only when an update
    // has evidence. The first decision and the two forecasts stay intact.
    this.ready??=this.arm==='fixed'||candidates.length<2||!this.last?{foreign:.5}:
      this.fixedBeliefWeight===undefined?reliability(run,this.last):{foreign:this.fixedBeliefWeight};
    const {foreign,witness}=this.ready;
    const priced=candidates.map(o=>{
      const {tests,token,result}=this.estimate(b,o.c);
      const x=tests.remote;
      const projected=foreign*x.adaptive+(1-foreign)*x.local;
      const dispute=Math.abs(x.local-x.adaptive);
      // Prefer a useful remote effect, or an informative challenge to the
      // generalization. Existing relevance and detour cost are retained.
      const price=o.value*(.5+projected+dispute/(2+(this.tried.get(token)?.n??0)));
      return {...o,price,memory:{foreign,witness,remote:x,projected:round(projected),
        alternatives:candidates.length,base:candidates[0].id,near:result.near}};
    });
    return priced.sort((a,b)=>b.price-a.price)[0];
  }
  issue(b,trial) {
    if(this.pending)throw Error('Prior still waiting for an observation');
    const r=this.estimate(b,trial.action);
    const {signature,tests,result}=r;
    const claims={};
    for(const name of Object.keys(tests)){
      const id=this.k.expect({subject:signature,relation:'transfer-test',object:name,scope:'universe',
        when:{input:signature.kind},alternative:'no '+name});
      claims[name]=id;
    }
    this.pending={...r,claims,source:trial.source};
    return {signature,claims,tests,sources:result.sources,near:result.near,
      closest:result.closest,differences:result.differences};
  }
  receive(event) {
    const p=this.pending;
    if(!p||p.source!==event.trial.source||event.before.o.observation_ref!==p.source)
      throw Error('Prior mismatch');
    this.pending=undefined;
    if(event.credit || event.after.o.state==='GAME_OVER')return {censored:true};
    const outcome=verdict(event.before.rows,event.after.rows,p.hit);
    if(!outcome)return {censored:true};
    const ref=event.after.o.observation_ref;
    const kind=p.signature.kind;
    for(const [m,key] of [[this.local,kind],[this.tried,p.token]]){
      const tally=m.get(key)??{n:0};
      tally.n++;
      for(const [name,j] of Object.entries(outcome))tally[name]=(tally[name]??0)+Number(j);
      m.set(key,tally);
    }
    for(const [name,yes] of Object.entries(outcome)){
      this.k.justify(p.claims[name],yes,{kind:'transfer-observation',ref,before:p.source,action:event.trial.command});
    }
    if(kind==='point'){
      const {prior,local}=p.tests.remote;
      this.last={ref,foreign:prior,local,actual:outcome.remote};
    }
    return outcome;
  }
}
