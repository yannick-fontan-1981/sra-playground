import assert from 'node:assert/strict';
import { equal } from '../../../../src/logos-engine/kernel.ts';
import { runForecast } from '../../../../src/sic/algebra/procedures.ts';
import { applyPoints } from '../../../../src/sic/algebra/point-procedures.ts';
import { gridPermanence } from '../../../../src/sic/algebra/grid-permanence.ts';
import { budget, forecast } from '../03/forecast.mjs';
import { tracker } from '../06/transfer.mjs';

export const costs = () => ({queries:0,oldCalls:0,calls:0,oldRows:0,rows:0});
export function compare(cost,history,query,before) {
  const original=forecast(history,query,before,(_,read)=>{
    cost.oldCalls++;
    cost.oldRows+=read.examined;
  });
  const next=runForecast(history,query,before,budget);
  assert.deepStrictEqual(next.result,original);
  cost.queries++;
  cost.calls+=next.cost.calls;
  cost.rows+=next.cost.examined;
  return next.result;
}

export function reader(model,cost,consume,inspectHistory) {
  const prior=new Map();
  let inputs,boxes;
  const base=tracker(gridPermanence(),box=>boxes.push(box),{
    measured(id,a,b) {
      prior.set(id,[a.slice(0,2),b.slice(0,2)]);
      if(prior.size>8)prior.delete(prior.keys().next().value);
    },
    evaluate(history,query,before,box,all) {
      inspectHistory?.(all,before,box,prior);
      const last=history.findLast(t=>equal(t.before,before));
      if(last) {
        const pair=prior.get(last.source);
        assert.ok(pair);
        inputs=[...pair,box.slice(0,2)];
      }
      return cost ? compare(cost,history,query,before) : runForecast(history,query,before,budget).result;
    },
  });
  return {
    reset(){prior.clear();base.reset();},
    prepare(ticket,board){
      boxes=[];
      inputs=undefined;
      const step=base.prepare(ticket,board);
      const procedure=inputs && model ? applyPoints(model,inputs) : undefined;
      return {
        issued:{...step.issued,procedure:procedure??null},
        end(after){
          const result=step.end(after);
          if((inputs || inspectHistory) && consume)consume({inputs,procedure,baseline:step.issued?.predicted,
            output:result.actual!==undefined && !result.link ? boxes[1].slice(0,2) : undefined});
          return result;
        },
      };
    },
  };
}
