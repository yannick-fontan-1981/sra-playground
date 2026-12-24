import {WorldGraph,schemas} from './world-schema.mjs';
import {context,anticipate} from './semantic-laws.mjs';
import evidence from './semantic-prior.mjs';
import {readWords,focus,jointWord,wordStep,readChains,solveChains,readEdges,slide,edgePlan,settled,places} from './semantic-relations.mjs';

const action=id=>({action_ref:'ACTION'+id,data:{}});
const equal=(a,b)=>a.join()===b.join();
export const prefixObserved=(m,before,after,prefix)=>m.cells.every(([x,y],k)=>
  (before[y][x]!==after[y][x])===prefix.includes(k));

// These are compositional hypotheses, not command sequences. Only a native
// level change supplies credit. Each step is tied to a fresh observation.
export class SemanticPolicy {
  bindings=new Map();
  continuous=false;
  memory;
  stopped=false;
  boundary(){this.memory=undefined;this.stopped=false}
  discover(b){
    const allowed=id=>b.o.available_action_refs.includes('ACTION'+id);
    const axes=[1,2,3,4].every(allowed);
    const proof=(...laws)=>laws.every(k=>evidence[k]?.admitted)?laws:undefined;
    let laws=proof('linkedChange','retained','pointContrast');
    if(laws&&allowed(6)){
      const m=readChains(b.rows);
      if(m){
        const plan=solveChains(m);
        if(plan?.length&&plan.length<=b.left)return {type:'quota',m,plan,laws};
      }
    }
    if(!axes)return;
    laws=proof('directed','retained','sharedMovement');
    if(laws){
      const m=readEdges(b.rows,this.continuous);
      if(m){
        const pose={pieces:m.pieces,hold:true};
        const plan=edgePlan(m,pose,b.left,allowed(5));
        if(plan?.length)return {type:'contact',m,pose,plan,laws};
      }
    }
    laws=proof('ordered','retained','commandContrast');
    if(laws){
      const words=readWords(b.rows),alphabet=new Set(words.flatMap(w=>w.symbols));
      if(words.length&&alphabet.size>=2&&alphabet.size<=4&&
        words.every(w=>w.symbols.length>=2&&focus(b.rows,w)===0)){
        return {type:'joint',words,laws,alphabet,misses:new Map(),state:words.map(()=>0)};
      }
    }
  }
  propose(b){
    if(this.stopped||!b.left)return;
    const ref=b.o.observation_ref;
    this.memory??=this.discover(b);
    const model=this.memory;
    if(!model||(model.ref&&model.ref!==ref)){this.stopped=true;return}
    const {type,laws}=model;
    let command,prediction,forecast,terminal=false,span,check,probing=false;
    if(type==='quota'){
      const {target:[x,y],prefix}=model.plan[0];
      command={action_ref:'ACTION6',data:{x,y}};
      prediction={affected:prefix,unchanged:model.m.cells.length-prefix.length};
      span=model.plan.length;
      forecast=model.plan.map(p=>p.target);
      terminal=span===1;
      check=next=>{
        if(terminal||!prefixObserved(model.m,b.rows,next.rows,prefix))return false;
        model.plan.shift();
        return true;
      };
    }else if(type==='contact'){
      const expected=slide(model.m,model.pose,model.plan[0]);
      command=action(model.plan[0]);
      span=model.plan.length;forecast=model.plan.slice();
      terminal=settled(model.m,expected);
      prediction={pieces:places(expected.pieces),hold:expected.hold};
      check=next=>{
        const seen=readEdges(next.rows,this.continuous);
        if(terminal||!seen||places(seen.pieces)!==prediction.pieces)return false;
        if(this.continuous&&(model.m.w!==seen.w||model.m.h!==seen.h||model.m.pitch!==seen.pitch||
          model.m.walls.size!==seen.walls.size||[...model.m.walls].some(p=>!seen.walls.has(p))))return false;
        model.pose=expected;model.plan.shift();
        return true;
      };
    }else{
      const {words,state,misses}=model;
      const path=jointWord(words,state,true,b.left);
      if(!path?.length)return;
      const symbol=path[0];
      let id=this.bindings.get(symbol);
      const possible=[1,2,3,4].filter(a=>![...this.bindings.values()].includes(a)&&!misses.get(symbol)?.has(a));
      if(id===undefined){
        if(!possible.length){this.bindings.clear();this.stopped=true;return}
        id=possible[0];
        probing=possible.length>1;
      }
      const expected=wordStep(words,state,symbol,true);
      command=action(id);
      prediction={before:state,expected,probing};
      const known=path.map(s=>this.bindings.get(s)??(s===symbol&&!probing?id:null));
      if(known.every(Boolean))forecast=known;
      span=forecast?path.length:1;
      terminal=!!forecast&&path.length===1;
      check=next=>{
        const seen=words.map(w=>focus(next.rows,w));
        if(terminal)return false;
        if(equal(seen,expected)){
          this.bindings.set(symbol,id);model.state=seen;return true;
        }
        if(equal(seen,state)&&!this.bindings.has(symbol)){
          if(!misses.has(symbol))misses.set(symbol,new Set());
          misses.get(symbol).add(id);
          return false;
        }
        // A wrong command can erase an unlocked prefix. Keep only the
        // associations actually seen to advance and re-read the focus.
        if(seen.every(p=>!p)&&state.some(Boolean)){
          model.state=seen;return false;
        }
        this.bindings.clear();this.stopped=true;
        return false;
      };
    }
    if(span>b.left)return;
    const keys=context(b.rows.flat(),Number(command.action_ref.slice(6)),command.data);
    const rates=laws.map(law=>anticipate(evidence,keys,law));
    const relation={joint:'jointProgress',quota:'marginalQuota',contact:'collectiveContact'}[type];
    const schema=schemas[relation],graph=new WorldGraph(ref,0);
    const subject=graph.node('driver',schema.from),object=graph.node('receiver',schema.to);
    const hypothesis=graph.echo(graph.link(subject,relation,object,'inference'),laws);
    const trace={type,laws,prediction,forecast,terminal,rates,relation,alternative:hypothesis.alternative};
    return {rule:'semantic-'+type,cost:span,support:8+8*Math.min(...rates),operations:['C01','S03','R03','F02'],
      command,induction:{semantic:trace},test:next=>{
        model.ref=next.o.observation_ref;
        const ok=check(next);
        if(!ok&&type!=='joint')this.stopped=true;
        return ok;
      }};
  }
}