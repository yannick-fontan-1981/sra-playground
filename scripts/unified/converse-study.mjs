// Two separate decisions: what to measure and what to do once a
// reachable solution exists. The inverse of a command remains usable.
import {pathToFileURL} from 'node:url';
import {publicCampaign} from './public-campaign.mjs';
import {design,conditions,original as base,arms as before} from './price-study.mjs';
export {design,conditions};
const use=(source,fields)=>({...source,terms:{...source.terms,...fields}});
const paid=fields=>use(before.previous,{...fields,payConverse:true});
export const arms={
  model:before.relaxed,previous:before.model,
  ask:use(before.model,{directQuestions:true}),
  act:use(before.model,{directTargets:true}),
  full:paid({}),fullAsk:paid({directQuestions:true}),
  fullAct:paid({directTargets:true}),fullBoth:paid({noConverse:true}),
  direct:use(before.direct,{noConverse:true}),simple:use(before.simple,{noConverse:true})
};
export const original={seed:base.seed,source:'81cda7351bca1f8c19ae85a13d327c676767ceb4'};
export const {names,fingerprint,collect,run}=publicCampaign({arms,design,conditions,original,audit:true});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3],Number(process.argv[4]),process.argv[5]);