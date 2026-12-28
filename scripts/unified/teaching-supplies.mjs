// Offline reconstruction. The old policy committed to a command, but no
// signed hypotheses. Recover hypotheses from the visible prefix only.
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {infer} from '../../src/gsa/factors/expansion.mjs';
import {previews} from '../../src/gsa/factors/references.mjs';
import {Stock,stockSignature,matchesStock} from '../../src/gsa/factors/residual-stock.mjs';
import {initial} from './success-supplies.mjs';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Independent stack interpreter over an actual assignment. Count returns
// explicitly. Detect a repeated entry without output even on a long demand.
export function unfold(problem,contents,root){
  const {groups,supply,expected}=problem;
  const d=new Map(groups.map(t=>[t.name,t.body]));
  const stack=[],output=[],calls=[],returns=[];
  let cycle=false;
  const result=status=>({status,output,calls,returns,cycle,remaining:expected.length-output.length,
    conforms:equal(expected,output)&&['bounded','complete'].includes(status)});
  const enter=id=>{
    if(!d.get(id)?.length)return 'undefined';
    const prior=stack.findLast(t=>t.id===id);
    if(prior?.at===output.length)return 'sterile';
    if(prior)cycle=true;
    calls.push([id,output.length,stack.length,!!prior]);
    stack.push({id,i:0,at:output.length});
  };
  let fault=enter(root);
  for(;;){
    if(fault)return result(fault);
    if(!stack.length)return result('complete');
    const top=stack.at(-1);
    const body=d.get(top.id);
    if(top.i===body.length){
      stack.pop();if(stack.length)returns.push([top.id,stack.at(-1).id,output.length]);
      continue;
    }
    if(output.length===expected.length)return result(cycle?'bounded':'overlong');
    const t=body[top.i++];
    const item=t.hole==null?t:supply[contents[t.hole]];
    if(!item)return result('incomplete');
    if(item.reference!=null)fault=enter(item.reference);
    else{
      output.push(item.value);
      if(output.at(-1)!==expected[output.length-1])return result('mismatch');
    }
  }
}
function consistent(problem,v,layout){
  const n=problem.supply.length;
  const at=layout.slice(n);
  return v.filter(({bindings})=>bindings.every((slot,i)=>at[slot]==null||
    equal(problem.supply[i],problem.supply[at[slot]])));
}
function border(frame,screen,box){
  if(!screen)return false;
  const [a,b,c,d]=box,marks=new Set();
  for(let y=b-1;y<=d+1;y++)for(let x=a-1;x<=c+1;x++){
    if(x>=a&&x<=c&&y>=b&&y<=d)continue;
    if(frame[y][x]===screen[y][x])return false;
    marks.add(screen[y][x]);
  }
  return marks.size===1;
}
export function recipes(){
  let template,spec,stock,problem,rivals,focus;
  return {
    propose({before,local}){
      const {command,frame}=before;
      const scene=scan(frame);
      if(!local.length){
        template??=initial(frame,command.slice(1)).template;
        spec=previews(scene,template)[0];
        problem=spec.explanation.problem;
        stock=new Stock(stockSignature(spec,scene));
        const answer=infer(problem);
        assert(!answer.cut&&answer.solutions.length);
        rivals=answer.solutions;focus=undefined;
      }
      assert(matchesStock(scene,stock.contract,stock.state));
      const n=problem.supply.length;
      const index=spec.sites.findIndex(t=>equal(t.p,command.slice(1)));
      const commit=command[0]===5,pick=!commit&&focus==null;
      const transfer=commit||pick?undefined:stock.expect(focus,index);
      if(!commit)assert(pick?stock.state[index]!=null:transfer);
      const staged=transfer?.positions??stock.state;
      const remaining=consistent(problem,rivals,staged);
      const item=pick?stock.state[index]:transfer?.item;
      const localRead=unfold(problem,staged.slice(n),problem.roots[0]);
      const proposals=[{id:'credit',expected:commit&&localRead.conforms}];
      if(!commit)proposals.push({id:'locations',expected:true});
      if(pick)proposals.push({id:'aroundChosen',expected:true});
      const equivalent=[];
      for(const [i,t]of before.alternatives.entries()){
        if(!commit&&t.command[0]===6){
          const [a,b,c,d]=spec.sites[index].box;
          const [,x,y]=t.command;
          if(x>=a&&x<=c&&y>=b&&y<=d){
            equivalent.push(i);proposals.push({id:'inside'+i,expected:true});
          }
        }
      }
      const rejected=pick?[]:stock.state.flatMap((t,j)=>{
        if(commit||t!=null||j<n||j===index)return [];
        const p=stock.expect(focus,j);
        return consistent(problem,rivals,p.positions).length?[]:[j];
      });
      const facts={opening:local.length?undefined:problem,commit,pick,index,focus,item,
        term:problem.supply[item],transfer,staged,equivalent,localRead,
        hypotheses:rivals.length,survivors:remaining.length,rejected,
        destinations:pick?[...new Set(rivals.flatMap(t=>t.bindings.flatMap((slot,i)=>
          equal(problem.supply[i],problem.supply[item])&&staged[n+slot]==null?[n+slot]:[])))]:[]};
      return {facts,proposals};
    },
    observe({before,initial:{facts:k},after}){
      const screen=after.frame&&scan(after.frame);
      const returns=[{id:'credit',actual:after.credit}];
      if(!k.commit){
        const matches=matchesStock(screen,stock.contract,k.staged);
        returns.push({id:'locations',actual:matches});
        if(k.pick){
          returns.push({id:'aroundChosen',actual:border(before.frame,after.frame,spec.sites[k.index].box)});
          focus=k.index;
        }else if(matches){
          stock.record(focus,k.index,screen);focus=undefined;
          rivals=consistent(problem,rivals,stock.state);
        }
      }
      for(const i of k.equivalent)returns.push({id:'inside'+i,actual:after.alternatives[i].same});
      return {returns,rivals:rivals.length,remaining:stock.state.slice(problem.supply.length).filter(t=>t==null).length,
        alternateLocations:after.alternatives.map(t=>matchesStock(scan(t.frame),stock.contract,k.staged))};
    }
  };
}
