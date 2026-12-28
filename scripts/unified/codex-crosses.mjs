// Offline development fixtures. A crossed contrast is not a new game.
// For each conjunction, keep the four responses including a confounder
// which makes the same proposed solution invalid.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fluents,quota,contract} from '../../src/gsa/factors/completion.mjs';
import {projection} from '../../src/gsa/factors/passage-context.mjs';
import {obligations} from '../../src/gsa/factors/material-study.mjs';
import {applyContact,contactGoal,crossings,spans} from '../../src/gsa/factors/line-contact.mjs';
import {responses} from '../../src/gsa/factors/contests.mjs';
import {viewpoint,changeView,verifyRecall} from '../../src/gsa/factors/view-address.mjs';
import {outlier} from '../../src/gsa/factors/exemplars.mjs';
import {handover} from '../../src/gsa/factors/decision-intervals.mjs';
import {prefixDomain,marginalPlan} from '../../src/gsa/factors/marginal-plan.mjs';

export const arms=[[false,false],[true,false],[false,true],[true,true]];
export function interaction(v){
  assert.equal(v.length,4);
  assert(v.every(Number.isFinite));
  return v[3]-v[1]-v[2]+v[0];
}
export function factorial(spec){
  const {run,expected=[0,0,0,1],negative=[0,0,0,0],...meta}=spec;
  const evaluate=decoy=>arms.map(([a,b])=>{
    const observed=run(a,b,decoy);
    assert.equal(typeof observed,'boolean',meta.key+' unobserved');
    return Number(observed);
  });
  const observed=evaluate(false),control=evaluate(true);
  assert.deepEqual(observed,expected,meta.key+' treatment '+observed);
  assert.deepEqual(control,negative,meta.key+' control '+control);
  return {...meta,kind:'fixture',observed,control,interaction:interaction(observed),controlInteraction:interaction(control)};
}
export const fixtures=[
  {
    key:'route-quota',ids:['W016','W018'],axes:['quantification','conditionality'],
    a:'seuil au lieu de tous les crédits',b:'sortie conditionnée par la provenance',decoy:'arrivée par un autre côté',
    run(a,b,invalid){
      const laws=new Map();
      quota(fluents(),laws,[1,4,6],5,{op:a?{min:2}:'all'});
      if(b)contract(laws,3).effects.push({origins:[invalid?7:2],redirect:4});
      return projection({at:0,flags:0n,initial:true},[1,2,3,5].map(to=>({to})),laws).valid;
    }
  },{
    key:'reply-evidence',ids:['W026'],axes:['temporality','conditionality'],
    a:'réponse disponible immédiatement',b:'réponses observables séparément',decoy:'l’adversaire a une victoire immédiate',
    run(a,b,invalid){
      const board=[1,0,0,1,0,0,-1,-1],goals=[[0,1,4],[3,2,4]];
      const entries=[[0],a?[1,2]:[1,5,2],[3],[4],a?[5]:[],[6],[7]];
      if(invalid)goals.push([5,6,7]);
      return responses(board,goals,entries,4,b?{}:{visible:()=>0}).forced;
    }
  },{
    key:'batch-residue',ids:['W030','W031'],axes:['temporality','composition'],
    a:'réutilisation d’une charge partielle',b:'coproduits disponibles ensemble',decoy:'une unité de coût manque',
    run(a,b,invalid){
      const g={rules:[{from:[1],to:[2],price:3,slots:0},{from:[2],to:[3,4],price:3,slots:0}],goals:[{c:3},{c:4}]};
      const state={stock:[[1,0],[2,0],[3,0],[4,0]],loads:[[1]],given:[false,false],hand:null};
      return !!obligations(g,state,invalid?7:8,{stockLaws:a,oneProduct:!b});
    }
  },{
    key:'span-phase',ids:['W032','W038'],axes:['transposition','temporality'],
    a:'pas oblique appris',b:'effet au passage',decoy:'attribut hors du trajet',
    run(a,b,invalid){
      const path=[0,2,4].map(x=>JSON.stringify([x,x]));
      const bodies=new Map(path.slice(0,2).map((v,i)=>[v,[1+i,1]]));
      const law={dirs:[[1,0]],paired:new Map(),rank:0};
      const f={cells:new Map(path.map(key=>[key,{}])),bodies,law};
      const h={...(a?[...spans(f)][0]:law),paint:{k:invalid?'[2,3]':path[1],ink:8},phase:b?'passage':'entry',goal:8};
      return [...crossings(f,h,bodies,path[0])].some(m=>contactGoal(h,applyContact(bodies,h,m)));
    }
  },{
    key:'view-slot',ids:['W132'],axes:['decomposition','temporality'],
    a:'panoramique spatial',b:'changement de repère temporel',decoy:'contenu discordant sous le bon repère',
    run(a,b,invalid){
      const row={marks:Array.from({length:5},(_,i)=>[i+2,7]),slots:new Map()};
      row.slots.set(String(row.marks[3]),{i:16,display:[[1,5]]});
      const rows=Array.from({length:9},()=>Array(15).fill(0));
      rows[7][5]=3;rows[3].splice(2,2,1,invalid?2:5);
      const start=viewpoint(row,[0,0,1,0],1);
      const pose=changeView(start,row,{pan:a?[2,3]:[0,0],delta:b?2:0}).next;
      return verifyRecall(rows,row,pose,outlier);
    }
  },{
    key:'reserve-handover',ids:['W049'],axes:['quantification','temporality'],
    a:'une unité de réserve supplémentaire',b:'débit après le seuil',decoy:'contrôle rendu avant le débit',
    expected:[0,1,0,0],negative:[0,1,0,1],
    run(a,b,early){
      const events=[{at:1,spent:2,progress:2},{at:2,spent:b?1:0,progress:0}];
      return handover(2,a?3:2,events,early?1:2).complete;
    }
  },{
    key:'optional-price',ids:['W200'],axes:['quantification','variability'],
    a:'participation facultative',b:'prix par lot',decoy:'quantité supérieure à un lot',
    run(a,b,invalid){
      const rows=[[0,1],[2,3]].map(path=>prefixDomain(path,()=>[[0,1]],{prices:(_,length)=>b?1:length}));
      return !!marginalPlan(rows,[[invalid?3:2]],1,{all:!a}).proof;
    }
  }
];
export function crosses(){
  const report=JSON.parse(readFileSync('docs/unified/evidence/U257c-comparison.json','utf8'));
  const names=['staticcontrols','rebindonly','revisiononly','variablecontrols'];
  const source=names.map(k=>{
    const panels=report.panels.filter(t=>t.policy==='counted-factored'+k);
    assert.equal(panels.length,1);
    const {policy,won,count,physical}=panels[0];
    return {policy,won,count,physical};
  });
  const observed=source.map(q=>q.won);
  assert.deepEqual(observed,[2,3,2,6]);
  return [...fixtures.map(factorial),{
    key:'participant-revision',kind:'admitted-game',artifact:'U257c-comparison.json',
    ids:['W208','W209','W210','W211','W212','W213','W214'],axes:['substitution','recursion'],
    a:'réaffectation du groupe',b:'révision de sa réponse',source,observed,interaction:interaction(observed)
  }];
}
