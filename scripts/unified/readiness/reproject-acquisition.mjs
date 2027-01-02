// Candidate in a sealed development chamber. No historical module,
// operational dispatcher, eligibility list or credit rule is edited.
import './closed.mjs';
import {workshop} from './experiment-room.mjs';
export const config={
  include:['reproject-motion'],
  flags:['reprojectMotion','deferReprojection','allowPrediction','onlySurprise','onlyConflict'],
  changes:[
    ['admitted-relations','return {reclassify,guard,membership,recover,composition,',
      `return {reprojection:options.reprojectMotion?{passive:!!options.deferReprojection,
        allowPrediction:!!options.allowPrediction,onlySurprise:!!options.onlySurprise,onlyConflict:!!options.onlyConflict}:null,
        reclassify,guard,membership,recover,composition,`],
    ['decision-cycle','export function decisionCycle(',
      "import {pendingWork} from '../experiments/reproject-motion.mjs';\nexport function decisionCycle("],
    ['decision-cycle','delete cache.disputed;',`delete cache.disputed;
    delete cache.remainder;
    if(registration?.reprojection&&aligned&&!credit&&outcome==='contradicted'){
      const hold=pendingWork(selected,applied,reads,cost);
      if(hold)cache.remainder={...hold,...registration.reprojection};
    }`],
    ['surface-search','function next(g,s,d,live,ids,ledger,guard){',
      'export function next(g,s,d,live,ids,ledger,guard){'],
    ['surface-program','import {checkRoute,meter,search,explore}',
      "import {reproject} from '../experiments/reproject-motion.mjs';\nimport {next,checkRoute,meter,search,explore}"],
    ['surface-program','if(!offer&&!stats.cut){\n    let bind;',`if(!offer&&!stats.cut&&memo.remainder){
    const held=memo.remainder;
    const steps=reproject(g,x,ctx,ledger,{...settings,allowPrediction:held.allowPrediction},next);
    const draft=steps&&checkRoute(g,x,steps,items,ctx,ledger,settings);
    const revision=stats.reconsidered;
    revision.valid=draft?.constraint==='joint-access';
    revision.allowed=!(held.passive||held.onlyConflict&&held.status!=='confirmed'||
      held.onlySurprise&&held.status!=='contradicted');
    if(revision.valid&&revision.allowed){
      offer=draft;
      stats.resumed=true;
    }
  }
  if(!offer&&!stats.cut){
    let bind;`]
  ]
};
export const build=()=>workshop(config);
