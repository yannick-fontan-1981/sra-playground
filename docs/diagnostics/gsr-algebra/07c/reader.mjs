import { add, diff, size } from '../../../../src/sic/access-terrain.ts';
import { localPatch } from '../../../../src/sic/local-response.ts';
import { selectProcedure } from '../../../../src/sic/algebra/exceptions.ts';
import { directions } from '../06/transfer.mjs';
import { reader as original } from '../07b/reader.mjs';

// Forecast a step using the spacing measured on past ordinary movements.
// No game-specific grid pitch or future observation is supplied.
function offer(options,box,before,prior) {
  const regular=options.filter(o=>o.facts.moved && !o.facts.jump);
  const pitches=new Set(regular.map(o=>size(diff(...prior.get(o.source)))));
  const now=box.slice(0,2);
  const values={stay:JSON.stringify(now)};
  if(pitches.size===1) {
    const [pitch]=pitches;
    values.step=JSON.stringify(add(now,directions.get(before.input).map(v=>v*pitch)));
  }
  const facts={
    knownCommand:options.some(o=>o.facts.command),
    knownTerrain:options.some(o=>o.facts.terrain),
    sameContext:options.some(o=>o.facts.command && o.facts.terrain),
    revisited:options.some(o=>o.facts.origin),
    previousJump:options.some(o=>o.facts.jump),
    previousStop:options.some(o=>!o.facts.moved),
    repeatedStep:regular.length>=2,
    edge:before.ahead==='edge',
  };
  return {facts,values};
}

export function reader(model,review,select) {
  let contest,decision,extent,reference;
  const base=original(model,({outcome})=>{
    if(contest)review?.(contest,decision,outcome);
  },(options,box,before,prior)=>{
    extent=[(box[2]-box[0])>>1,(box[3]-box[1])>>1];
    contest=offer(options,box,before,prior);
  });
  return {
    reset:base.reset,
    prepare(ticket,board) {
      contest=undefined;
      decision=undefined;
      reference=undefined;
      const step=base.prepare(ticket,board);
      if(contest) {
        const {selection,predicted,procedure}=step.issued;
        if(selection){
          contest.primary=selection.value;
          // Inspect the proposed destination in the pre-action image only.
          const patch=localPatch(board,add(JSON.parse(selection.value),extent));
          if(patch)Object.assign(contest.facts,{
            uniform:new Set(patch).size===1,
            multicolor:new Set(patch).size>2,
            horizontal:patch.slice(0,3)===patch.slice(6),
            vertical:[0,3,6].every(i=>patch[i]===patch[i+2]),
            distinctCenter:[1,3,5,7].every(i=>patch[i]!==patch[4]),
          });
        }
        if(predicted)contest.values.induced=JSON.stringify([predicted.x,predicted.y]);
        if(procedure)contest.values.exact=JSON.stringify(procedure);
        contest.source=ticket.id;
        if(model.exceptions){
          reference=selectProcedure(model.exceptions,contest);
          decision=select ? select(model.exceptions,contest) : reference;
        }
      }
      return {...step,issued:{...step.issued,decision:reference??null}};
    },
  };
}
