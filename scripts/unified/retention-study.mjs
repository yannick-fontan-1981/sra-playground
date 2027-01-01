// Control a question across changes of regime, context and population.
import {pathToFileURL} from 'node:url';
import {policies as base} from './influence-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(settings={},prior=base.model)=>({...prior,
  opportunity:{...prior.opportunity,recall:true,reserveForRecall:true,context:true,repair:true,...settings}});
export const policies=Object.freeze({
  model:use(),prior:base.model,alone:use({},base.alone),legacy:base.alone,
  passive:use({cutRecallLink:true}),nospace:use({reserveForRecall:false}),flat:use({flatRecall:true}),
  direct:use({directRecall:true}),permuted:use({reverseRecall:true}),
  carried:use({context:false}),retest:use({repair:false}),norecall:use({shortRecall:true}),
  short:use({shortContrast:true}),nochoice:use({cutContrast:true}),debt:use({cutRepair:true}),
  simple:use({noNovelty:true}),expensive:use({independentTrials:true}),
  common:use({alwaysReserve:true}),inverse:use({invertTies:true}),
  rigid:use({invertTies:true,withdrawAfterDenial:true}),reviewed:use({keepStructure:true}),
  disputed:use({invertTies:true,keepStructure:true})
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
