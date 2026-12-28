// Teaching only. Probe physical reservations, ordered remainders and the
// difference between changing a scope and acquiring evidence in that scope.
import assert from 'node:assert/strict';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {sameEncoding as same,sameMembers} from '../../src/gsa/factors/collections.mjs';
import {predictBalance,empty} from '../../src/gsa/factors/material-flow.mjs';
import {readLedger,balances} from '../../src/gsa/factors/glyph-inventory.mjs';
import {reserve} from '../../src/gsa/factors/reservations.mjs';
import {reduceFront,provision,optimizeQueues} from '../../src/gsa/factors/ordered-resources.mjs';
import {current,indexes,spreadEvidence,narrow,nextQuestion} from '../../src/gsa/factors/diagnosis.mjs';
import {findQueues,plateau} from './success-suffixes.mjs';
import {movie} from './success-movies.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

const accepted=(predictions,after)=>[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
export function materials(c){
  let g;
  const readMovie=movie(c);
  return {
    propose({before,local,law}){
      const q=before.message.plan.inference;
      const s=scan(before.frame);
      if(!local.length)g=readLedger(s).g;
      const obs=balances(s,g),{state}=obs;
      assert.deepEqual(state,q.state);
      const r=g.rules[q.action.rule];
      const future=predictBalance(g,state,q.action);
      const committed=empty(future)&&future.given.every(Boolean);
      const rival=q.action.op==='place'&&same(future.loads[r.slots],r.from)?
        predictBalance(g,future,{op:'operate',rule:q.action.rule}):undefined;
      const proposals=[...signed(before,law),{id:'credit',expected:committed},{id:'ledger',expected:future}];
      if(rival)proposals.push({id:'distinct',expected:rival,compare:'differs'});
      const controls=[];
      for(const alt of before.alternatives){
        if(alt.command[0]!==6)continue;
        const row=[...obs.positions].find(([,p])=>same(obs.point(p),alt.command.slice(1)));
        if(!row)continue;
        const target=reserve(state,row[0]);
        if(!target)continue;
        controls.push({kind:alt.kind,c:row[0]});
        proposals.push({id:'alternative/'+alt.kind,expected:target});
      }
      const demands=g.goals.flatMap(({c},j)=>state.given[j]?[]:[c]);
      const balance=new Map(state.stock);
      for(const key of demands)balance.set(key,(balance.get(key)??0)-1);
      return {facts:{state,action:q.action,demands,balance:[...balance],rule:r&&{from:r.from,to:r.to},
        address:q.binding,relocated:q.relocated,operations:q.operations},proposals,rival,controls};
    },
    observe({before,after,initial,predictions}){
      const returns=accepted(predictions,after);
      const read=img=>balances(scan(img),g)?.state;
      const final=after.credit&&plateau(readMovie(before,after),read);
      const result=after.credit?final?.a:read(after.frame);
      if(result){
        returns.push({id:'ledger',actual:result});
        if(initial.rival)returns.push({id:'distinct',actual:result});
      }
      for(const alt of after.alternatives)if(initial.controls.some(x=>x.kind===alt.kind)&&!alt.credit)
        returns.push({id:'alternative/'+alt.kind,actual:read(alt.frame)});
      return {returns,at:final?.k};
    }
  };
}
export function queues(c){
  let l,d;
  const readMovie=movie(c);
  return {
    propose({before,local,law}){
      const q=before.message.plan.inference;
      if(!local.length)({l,d}=findQueues(before.frame,q));
      const state=d.read(scan(before.frame),q.stage);
      assert.deepEqual(state,q.before);
      const showdown=q.phase==='reduce';
      const symbol=showdown?null:l.controls.findIndex(k=>contains(k.bbox,before.command.slice(1)));
      const projected=showdown?reduceFront(state.left,state.right,l.rel,q.mode):
        {left:state.left.concat(symbol),right:q.next===q.stage?[]:d.stages[q.next].right};
      const rivals=showdown?[{consume:true},{reverse:true},{tie:'yield'},{tie:'keep'}].map(mode=>
        reduceFront(state.left,state.right,l.rel,mode)):[{...state,left:[symbol,...state.left]}];
      const win=showdown&&q.stage===d.stages.length-1&&!!projected.left.length&&!projected.right.length;
      const proposals=[...signed(before,law),{id:'credit',expected:win},{id:'remainder',expected:projected}];
      const controls=[];
      if(!showdown)for(const alt of before.alternatives){
        if(alt.command[0]!==6)continue;
        const k=l.controls.findIndex(t=>contains(t.bbox,alt.command.slice(1)));
        if(k<0)continue;
        controls.push({kind:alt.kind,k});
        proposals.push({id:'alternative/'+alt.kind,expected:{...projected,left:state.left.concat(k)}});
      }
      let forecast;
      if(!local.length){
        const alphabet=l.names.map((_,j)=>j);
        const plan=provision(d.stages,l.rel,alphabet,q.mode);
        forecast=optimizeQueues(d.stages,l.rel,alphabet,q.mode,plan)?.analysis;
      }
      return {facts:{state,phase:q.phase,symbol,next:q.next,stage:q.stage,relation:l.rel,rivals,forecast},
        controls,proposals};
    },
    observe({initial,before,after,predictions}){
      const returns=accepted(predictions,after),{next,rivals}=initial.facts;
      const measure=f=>d.read(scan(f),next);
      const final=after.credit&&plateau(readMovie(before,after),measure);
      const measured=after.credit?final?.a:measure(after.frame);
      if(measured)returns.push({id:'remainder',actual:measured});
      for(const alt of after.alternatives)if(!alt.credit&&initial.controls.some(x=>x.kind===alt.kind))
        returns.push({id:'alternative/'+alt.kind,actual:measure(alt.frame)});
      return {returns,at:final?.k,compatible:rivals.map(v=>same(v,measured))};
    }
  };
}

export function scopes(c){
  const readMovie=movie(c);
  let item,belief;
  return {
    propose({before,local,law}){
      const q=before.message.plan.inference;
      const a=scan(before.frame);
      if(!local.length){
        const candidates=indexes(a,{score:()=>({value:0})});
        item=candidates.find(t=>same(current(a,t),q.partition)&&
          t.q.line.some(k=>contains(k.bbox,before.command.slice(1))));
        belief=item.points.map((_,i)=>i);
      }
      const sets=current(a,item);
      assert.deepEqual(sets,q.partition);
      assert.deepEqual(belief,q.candidates);
      const {index,focus,gain}=nextQuestion(belief,sets),query=sets[index];
      assert.deepEqual(query,q.query);
      const positive=narrow(belief,query,true).keep,negative=narrow(belief,query,false).keep;
      const proposals=signed(before,law);
      // A singleton can succeed while the observer still holds alternatives.
      // Reserve a conclusive forecast for a logically forced or excluded event.
      const possible=!focus&&query.length===1&&positive.length>0;
      const certain=possible&&negative.length===0;
      if(!possible||certain)proposals.push({id:'credit',expected:certain});
      if(!possible)proposals.push({id:'scope',expected:(focus?query:sets.flat()).toSorted((a,b)=>a-b)});
      if(!focus&&!certain)proposals.push({id:'remaining',compare:'range',expected:[1,belief.length-gain]});
      return {facts:{sets,belief,query,positive,negative,focus,gain,possible,certain,channel:item.q.colors[index]},
        proposals};
    },
    observe({before,after,predictions,initial}){
      const returns=checkSigned(predictions,after);
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      const {query,focus,positive,negative,possible}=initial.facts;
      add('credit',after.credit);
      let observation;
      if(after.frame){
        add('scope',current(scan(after.frame),item)?.flat().sort((a,b)=>a-b));
        if(!focus){
          observation=spreadEvidence(item.points,query,before.frame,readMovie(before,after));
          if(observation)belief=observation.spread?positive:negative;
        }
      }else if(after.credit&&possible)belief=positive;
      if(after.credit||observation)add('remaining',belief.length);
      return {returns,observation,remaining:belief,determined:belief.length===1};
    }
  };
}
