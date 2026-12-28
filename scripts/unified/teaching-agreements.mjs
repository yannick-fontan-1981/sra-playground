// Re-read independent controls, their local consequences and a joint
// criterion. A terminal transition cannot validate each hidden output.
import assert from 'node:assert/strict';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {indicators} from '../../src/gsa/factors/linked-indicators.mjs';
import {readout,explain,operation,satisfied,arrange} from '../../src/gsa/factors/superposition.mjs';
import {Network,predict} from '../../src/gsa/factors/network.mjs';
import {wiring,evidence} from '../../src/gsa/factors/signals.mjs';
import {proposals,measured} from '../../src/gsa/factors/junctions.mjs';
import {reading,operate,operationTest,portBudget} from '../../src/gsa/factors/propagation.mjs';
import {sameEncoding as equal} from '../../src/gsa/factors/collections.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

const cmd=a=>a.length===1?{d:a[0]}:{d:a[0],p:a.slice(1)};
const poses=p=>p.ports.map(t=>t.join(''));
export function relations(){
  let g,models;
  return {
    propose({before,local,law}){
      const scene=scan(before.frame);
      if(!local.length){
        g=indicators(scene,before.menu);assert(g);
        models=explain(g,g.read(scene));
      }
      const state=g.read(scene),op=g.controls.find(t=>equal(t.command,cmd(before.command)));
      assert(op);
      const target=operation(g,state,op,new Map());
      const candidates=models.map(h=>{
        const after=readout(g.table,target.values,h.relation);
        const finish=arrange(g,target,h,40);
        return {name:h.relation,after,credit:satisfied(g.target,after),solutions:h.result.size,
          path:finish?.path.map(s=>s.command.command)};
      });
      const v=candidates[0];assert(v);
      const previous=state.measures;
      const causes=target.values.flatMap((n,i)=>n===state.values[i]?[]:
        [{i,before:g.table[i][state.values[i]],after:g.table[i][n]}]);
      const initial=g.target.flatMap((x,j)=>x!=null&&x===previous[j]?[j]:[]);
      const lost=initial.filter(j=>v.after[j]!==g.target[j]);
      const restored=g.target.flatMap((x,j)=>x!=null&&x===v.after[j]&&previous[j]!==x?[j]:[]);
      const proposals=[...signed(before,law),{id:'credit',expected:v.credit}];
      if(!v.credit)proposals.push({id:'settings',expected:target.values},{id:'axes',expected:v.after});
      const controls=before.alternatives.map(({kind,command})=>{
        const i=g.controls.findIndex(t=>equal(t.command,cmd(command)));
        if(i>=0){
          const alt=operation(g,state,g.controls[i],new Map());
          const response=readout(g.table,alt.values,v.name);
          if(!satisfied(g.target,response))proposals.push({id:kind,expected:response});
        }
        return {kind,i};
      });
      return {facts:{state,obligations:g.target,initial,causes,candidates},lost,restored,controls,proposals};
    },
    observe({after,predictions}){
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      if(after.frame){
        const state=g.read(scan(after.frame));
        assert(state);
        add('settings',state.values);add('axes',state.measures);
        models=models.filter(t=>equal(readout(g.table,state.values,t.relation),state.measures)&&
          !t.result.has(state.values.join()));
      }
      for(const t of after.alternatives)if(!t.credit)add(t.kind,g.read(scan(t.frame))?.measures);
      return {returns};
    }
  };
}

const binary=(a,off)=>a.map(c=>+(c!==off));
const value=a=>a.reduce((n,x,j)=>n+x*(2**j),0);
function signalRow(g,s){
  const row=evidence(g,s);
  if(row)return {state:value(binary(row.input,g.off)),output:binary(row.output,g.off)};
}
const claims=t=>t.outputs.map((v,j)=>t.invariant[j]&&t.supported[j]?v:null);
import {witness} from '../../src/gsa/factors/witness.mjs';
import {filmReader} from './success-films.mjs';
export function circuits(code){
  let g,net;
  const images=filmReader(code);
  const memory=new Map();
  return {
    propose({before,local,law}){
      const scene=scan(before.frame),c=before.message.plan.course;
      if(!local.length){
        g=wiring(scene,{inputs:[c.scope,...c.fixed],feedback:c.feedback});assert(g);
        net=new Network(g,memory,{comparisons:true});
      }
      const state=net.learn(scene);
      assert.equal(state.current,c.from);
      const previous=state.observed.slice(-g.feedback.length);
      const current=signalRow(g,scene);
      const projected=predict(state,c.to);
      const pending=net.plan(2**g.inputs.length);
      const feedback=claims(projected);
      const j=Math.log2(c.to^c.from);
      assert(equal(g.inputs[j],before.command.slice(1)));
      const signals=before.alternatives.map(t=>{
        const i=[c.scope,...c.fixed].findIndex(b=>contains(b,t.command.slice(1)));
        if(i<0)return {kind:t.kind};
        const id=g.inputs.findIndex(p=>contains([c.scope,...c.fixed][i],p));
        return {kind:t.kind,j:id,state:current.state^(1<<id)};
      });
      const proposals=[...signed(before,law),{id:'set',expected:current.state^(1<<j)}];
      for(const [i,v] of feedback.entries())if(v!=null)proposals.push({id:'light/'+i,expected:v});
      if(feedback.includes(0)||!feedback.includes(null))proposals.push({id:'credit',expected:feedback.every(v=>v===1)});
      for(const t of signals)if(t.j!=null)proposals.push({id:'test/'+t.kind,expected:t.state});
      const facts={current,previous,j,feedback,distribution:projected.outputs,operands:state.cable.parents,
        ambiguous:state.cable.ambiguous,reused:state.reuse.length,rival:pending?.proof,
        explored:net.visited.size,untried:c.places-net.visited.size};
      return {facts,proposals,signals};
    },
    observe({before,after,predictions,initial}){
      const returns=[...checkSigned(predictions,after)];
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      add('credit',after.credit);
      const films=images(before,after);
      const sample=frames=>witness(frames,s=>{
        const row=signalRow(g,s);
        if(row&&row.state!==initial.facts.current.state)return row;
      },JSON.stringify);
      const end=films&&sample(films.frames);
      const row=after.frame?signalRow(g,scan(after.frame)):end?.data;
      if(row){
        add('set',row.state);
        row.output.forEach((v,i)=>add('light/'+i,v));
      }
      const confirmations=[];
      for(const t of after.alternatives){
        const record=t.credit&&films?.alternatives.find(a=>a.kind===t.kind);
        const branch=record&&sample(record.frames);
        if(branch)confirmations.push({kind:t.kind,indices:branch.indices});
        const state=t.credit?branch?.data.state:signalRow(g,scan(t.frame))?.state;
        add('test/'+t.kind,state);
      }
      if(after.credit)net.finish();
      return {returns,row,...end&&{frames:end.indices,confirmations}};
    }
  };
}

export function turns(){
  let cfg,prior;
  const observe=frame=>{
    const t=reading(cfg,scan(frame),measured);
    if(t)return {ports:poses(t),focus:t.focus??null,active:t.active};
  };
  const proposeState=t=>({ports:poses(t),focus:t.focus??null,active:t.show.active});
  return {
    propose({before,local,law}){
      const scene=scan(before.frame),c=before.message.plan.course;
      if(!local.length){
        const source=proposals(scene,before.menu,256,{exactSides:true}).find(t=>
          t.process&&t.proof.sense===c.sense&&equal(t.proof.box,c.box));
        cfg=source.process.cfg;prior=cfg.initial;
      }
      const actual=observe(before.frame);
      assert.deepEqual(proposeState(prior),actual);
      const command=cmd(before.command);
      const next=operate(cfg,prior,command);
      assert.equal(c.to,next.focus);
      assert.deepEqual(c.ports.before,prior.ports[next.focus]);
      const trial=operationTest({cfg,route:[{before:prior,after:next}]},{command},before.menu);
      const facts={root:cfg.root,sign:cfg.sense,current:actual,show:prior.show,trial,
        budget:portBudget(prior.ports),target:next.focus};
      const tests=[...signed(before,law),{id:'credit',expected:next.show.complete}];
      const predicted=proposeState(next);
      if(!next.show.complete)for(const [id,expected]of Object.entries(predicted))tests.push({id,expected});
      for(const {kind,command}of before.alternatives){
        const other=operate(cfg,prior,cmd(command));
        if(other&&!other.show.complete)tests.push({id:'fork/'+kind,expected:proposeState(other)});
      }
      prior=next;
      return {facts,projected:next.show,predicted,proposals:tests};
    },
    observe({after,predictions}){
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      if(after.frame)for(const [id,actual]of Object.entries(observe(after.frame)??{})){
        if(predictions.some(t=>t.id===id))returns.push({id,actual});
      }
      for(const t of after.alternatives){
        const id='fork/'+t.kind;
        if(!t.credit&&predictions.some(t=>t.id===id))returns.push({id,actual:observe(t.frame)});
      }
      return {returns};
    }
  };
}
