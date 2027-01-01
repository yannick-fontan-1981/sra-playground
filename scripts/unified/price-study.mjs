// The earlier use of price was after checking every valuation. Change
// only when the price is allowed to eliminate an unverified rival.
import {pathToFileURL} from 'node:url';
import {publicCampaign} from './public-campaign.mjs';
import {design,conditions,original as base,arms as before} from './unit-study.mjs';

export {design,conditions};
export const original={seed:base.seed,source:'a9a7eb47bd86b358eb5bd8abd77a741fc488c0e5'};
export const priced=(policy,opts={})=>({...policy,
  terms:{...policy.terms,boundQuestions:true,checkReverse:true,...opts}});
export const arms={model:priced(before.model),previous:before.model,
  strong:priced(before.model,{checkReverse:false}),timing:before.timing,
  first:priced(before.model,{firstDeficit:true}),relaxed:priced(before.model,{noConverse:true}),
  simple:priced(before.simple),direct:priced(before.direct)};
export const {names,collect,fingerprint,run}=publicCampaign({design,conditions,arms,original});
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3],Number(process.argv[4]),process.argv[5]);