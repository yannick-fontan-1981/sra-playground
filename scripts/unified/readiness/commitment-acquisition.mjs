// Isolated C research version. No alteration to the original entry,
// admission list, course, native relay or examiner. The model is paid
// identically up to the decision whether to use the new ranking term.
import './closed.mjs';
import {workshop} from './experiment-room.mjs';
const source='contingent-marks';
export const configuration={
  include:['committed-stock'],flags:['inspectRoles','ignoreOccupied','ignoreAlternative','blindRoles'],
  changes:[
    [source,"import {reassess}",
      "import {consultation,selectPressure} from '../experiments/committed-stock.mjs';\nimport {reassess}"],
    [source,'if(!due&&!options.inspectSpare)return;','if(!due&&!options.inspectSpare&&!options.inspectRoles)return;'],
    [source,'const plates=[...new Set(claims.flatMap(c=>c.plates))];',
      `let rights;
  if(options.inspectRoles&&ledger.stats.margin){
    const model=consultation(g,state,need,claims,charges,ledger);
    if(!model)return;
    const request=selectPressure(model,options);
    rights=options.blindRoles?{reserve:ledger.stats.margin.due,position:ledger.stats.margin.due}:request;
    ledger.stats.rolePrice={model,request,rights};
  }
  const plates=[...new Set(claims.flatMap(c=>c.plates))];`],
    [source,'let price=pressure.deficit&&!options.ignoreReservation?',
      'let price=pressure.deficit&&!options.ignoreReservation&&(!rights||rights.reserve)?'],
    [source,'if(!options.onlyReservation)price+=distance;', 'if(!options.onlyReservation&&(!rights||rights.position))price+=distance;'],
    [source,'return options.observeRelief||options.deferSpare&&!ledger.stats.margin.due?base:base+price;',
      'return options.observeRelief||!rights&&options.deferSpare&&!ledger.stats.margin.due?base:base+price;']
  ]
};
export const build=()=>workshop(configuration);
