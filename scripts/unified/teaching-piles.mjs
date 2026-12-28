import assert from 'node:assert/strict';
import {signed,checkSigned} from './teaching-claims.mjs';
import {layeredPosts,postState} from '../../src/gsa/layered-posts.mjs';
import {board} from '../../src/gsa/terrain-panel.mjs';
import {transaction,supportingRole} from '../../src/gsa/ordered-transactions.mjs';
import {distill} from '../../src/gsa/factors/subdivision.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';

// Learn only witnessed extensions of the visible hit region. No
// inference about arbitrary points of the same colour or whole screen.
function place(m,c,reach=0){
  if(c[0]!==6)return;
  const i=m.posts.findIndex(v=>{
    const a=m.point([v.l,m.top-reach]),b=m.point([v.r,m.bottom+reach]);
    return a.every((x,j)=>c[j+1]>=Math.min(x,b[j])&&c[j+1]<=Math.max(x,b[j]));
  });
  if(i>=0)return i;
}

export function piles(){
  let model,current,tape,reach=0;
  return {
    propose({before,local,law}){
      if(!local.length){
        model=layeredPosts(before.frame);
        tape=[model.initial.stacks];
      }
      const s=current=postState(model,board(model,before.frame));
      const which=place(model,before.command);
      assert(which!=null);
      const z=transaction(model,s,which);
      const tests=[...signed(before,law)];
      const projected=q=>q.won?'accepted':q.s;
      tests.push({id:'contact',expected:projected(z)});
      for(const a of before.alternatives){
        const i=place(model,a.command,reach);
        const prediction=i==null?s:projected(transaction(model,s,i));
        tests.push({id:'via/'+a.kind,expected:prediction});
      }
      const pending=supportingRole(model,s);
      const options=model.posts.map((_,i)=>{
        const trial=transaction(model,s,i);
        return {choice:i,kind:trial.kind,pending:supportingRole(model,trial.s),cost:trial.s.spent-s.spent};
      });
      const facts={reach,current:s,pending,choice:which,kind:z.kind,options,reference:model.sizes,
        target:model.target,limit:model.meter.w,previous:before.message.plan.evidence.decomposition};
      return {facts,proposals:tests};
    },
    observe({initial,after,predictions}){
      const read=a=>a.credit?'accepted':postState(model,board(model,a.frame));
      const factual=read(after);
      const returns=[...checkSigned(predictions,after),{id:'contact',actual:factual}];
      for(const a of after.alternatives)returns.push({id:'via/'+a.kind,actual:read(a)});
      for(const a of after.alternatives){
        if(!a.same||a.idle||a.command[0]!==6)continue;
        if(place(model,a.command,reach)===initial.facts.choice)continue;
        for(let span=reach+1;span<after.alternatives[0].frame.length;span++){
          if(place(model,a.command,span)!==initial.facts.choice)continue;
          reach=span;break;
        }
      }
      const projected=initial.proposals.find(v=>v.id==='contact').expected;
      const update=projected==='accepted'?transaction(model,current,initial.facts.choice).s:factual;
      if(update?.stacks&&encoded(tape.at(-1))!==encoded(update.stacks))tape.push(update.stacks);
      return {returns,reach,consequence:after.credit?'credit':supportingRole(model,factual),
        ...(after.credit&&{templates:distill(tape),lastPredicted:true})};
    }
  };
}
