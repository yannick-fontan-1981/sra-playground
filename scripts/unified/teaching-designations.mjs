import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {editPath,comparison} from '../../src/gsa/factors/path-options.mjs';
import {obligations} from '../../src/gsa/factors/continuations.mjs';
import {expectations,forecastVisit,checkVisit} from '../../src/gsa/factors/itinerary-feedback.mjs';
import {field} from './graduate-sites.mjs';
import {visitsFor} from './success-connectors.mjs';

export function designations(code){
  let m,data,cases,step,forecast;
  return {
    propose({before,local}){
      const s=scan(before.frame);
      if(!local.length){
        m=field(s);
        data=expectations(s,m,m.required.length-1);
      }
      const {path}=data,from=path.at(-1);
      const target=m.sites.findIndex(t=>key(t)===key(before.command.slice(1)));
      step=m.edges[from].find(t=>t.to===target);
      assert(step);
      const result=editPath(m,path,target,true);
      const pending=new Set(m.required.filter(t=>!path.includes(t)));
      const restrictions=obligations(m.edges,from,m.goal,pending);
      const next=comparison(m,path,before.menu);
      forecast=forecastVisit(s,data,step);
      const proposals=[{id:'credit',expected:result.status==='complete'}];
      if(result.status!=='complete')proposals.push({id:'head',expected:true});
      for(const t of next)if(t.available){
        proposals.push({id:'same/'+t.d,expected:t.same});
        if(t.removed){
          const old=path.indexOf(t.to);
          proposals.push({id:'erase/'+t.to,expected:local[old].proposal.before});
          proposals.push({id:'via/'+t.d,expected:t.walk==='truncate'?local[old].proposal.before:before.before});
        }
      }
      return {facts:{path:path.slice(),goal:m.goal,from,target,order:result,missing:pending.size,
        restrictions,candidates:next,head:m.sites[from]},proposals};
    },
    observe({before,initial:{facts:f},after}){
      cases??=visitsFor(code);
      const row=cases.experiments[before.index-1],commands=cases.levels[before.level-1].commands;
      assert.equal(row.before,before.before);assert.equal(row.selected,f.target);
      assert.equal(row.trials[row.selected].result,after.after);
      const returns=[{id:'credit',actual:after.credit}];
      if(f.order.status!=='complete'){
        const v=!after.credit&&checkVisit(scan(after.frame),data,forecast,step,true);
        returns.push({id:'head',actual:!!v?.marker});
      }
      const comparisons=[];
      for(const t of f.candidates)if(t.available){
        const walk=row.trials[commands.findIndex(c=>c.action===t.d)];
        const point=row.trials[t.to];
        comparisons.push({to:t.to,walk:walk.result,point:point.result,filmsEqual:walk.film===point.film});
        returns.push({id:'same/'+t.d,actual:walk.result===point.result});
        if(t.removed)returns.push({id:'erase/'+t.to,actual:point.result},{id:'via/'+t.d,actual:walk.result});
      }
      return {returns,comparisons};
    }
  };
}
