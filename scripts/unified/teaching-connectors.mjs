import assert from 'node:assert/strict';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {Traversals} from '../../src/gsa/factors/traversals.mjs';
import {expectations,forecastVisit,checkVisit} from '../../src/gsa/factors/itinerary-feedback.mjs';
import {route} from '../../src/gsa/factors/visits.mjs';
import {coveragePrice,priceSummary} from '../../src/gsa/factors/visit-costs.mjs';
import {field} from './graduate-sites.mjs';
import {visitsFor} from './success-connectors.mjs';
import {decode} from './distill-records.mjs';

export function connectors(code){
  const programs=new Traversals();
  let bank,model,data,step,forecast,word,scene,preferred;
  return {
    propose({before,local}){
      scene=scan(before.frame);
      if(!local.length){
        model=field(scene);
        data=expectations(scene,model,model.required.length-1);
        word=[];
        preferred=route(model,model.edges.length,true,programs);
      }
      const [d,x,y]=before.command;
      const at=data.path.at(-1),choices=model.edges[at];
      step=choices.find(t=>sameCommand(t.command,{d,p:[x,y]}));
      assert(step&&data.table);
      forecast=forecastVisit(scene,data,step);
      const fresh=forecast.first;
      const missing=model.required.length-data.table.seen.size;
      const price=preferred&&priceSummary(coveragePrice(model,data.path,{suffix:preferred.steps,limit:512}));
      const proposals=[{id:'credit',expected:fresh&&missing===1}];
      if(missing>1){
        proposals.push({id:'joint',expected:forecast.outcomes.map(t=>t.value),compare:'includes'},
          {id:'preserved',expected:true},{id:'new',expected:fresh});
        if(data.meters.length===1)proposals.push({id:'balance',expected:data.meters[0].left-1});
      }
      return {facts:{at,domains:model.domains,missing,choice:step.factor,to:step.to,price,
        controls:data.table.addresses.map(([x,y])=>scene.rows[y][x]),seen:[...data.table.seen],
        preferred:preferred?.steps[0].factor,construction:preferred?.proof.construction,
        candidates:data.meters.map(m=>m.left),fresh:choices.map(e=>!data.path.includes(e.to))},proposals};
    },
    observe({before,after,initial:{facts:f}}){
      bank??=visitsFor(code);
      const row=bank.experiments[before.index-1];
      assert.equal(row.before,before.before);
      assert.equal(row.selected,step.factor);assert.equal(row.trials[row.selected].result,after.after);
      // Only after acceptance can the held-out outcomes of the other
      // controls be compared with the predictions from the same origin.
      const controls=model.edges[f.at].map(edge=>{
        const trial=row.trials[edge.factor];
        const prior=forecastVisit(scene,data,edge);
        const response=!trial.credit&&checkVisit(scan(decode(trial.frame,scene.w)),data,prior,edge);
        return {factor:edge.factor,fresh:prior.first,credit:trial.credit,agreed:trial.credit?
          prior.first&&f.missing===1:response.compatible};
      });
      const returns=[{id:'credit',actual:after.credit}];
      word.push(step.factor);
      if(preferred?.steps[0]===step)preferred.steps.shift();else preferred=undefined;
      if(after.credit)return {returns,controls,stored:programs.accept(model.domains,word,before.index)};
      const n=scan(after.frame);
      const joint=data.table.addresses.map(([x,y])=>n.rows[y][x]);
      const isNew=!data.table.seen.has(joint.join());
      const meter=data.meters.length===1?data.meters[0]:undefined;
      const measured=checkVisit(n,data,forecast,step,true);
      if(f.missing>1){
        returns.push({id:'joint',actual:joint},{id:'preserved',actual:measured.retained&&measured.focus},
          {id:'new',actual:isNew});
        if(meter)returns.push({id:'balance',actual:meter.points.filter(([x,y])=>n.rows[y][x]===meter.base).length});
      }
      return {returns,controls,measured};
    }
  };
}
