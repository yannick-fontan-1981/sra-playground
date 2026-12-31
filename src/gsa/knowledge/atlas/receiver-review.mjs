// A missing outline is not a negative measurement. A marker can cover a
// receiver at precisely the moment the proposed cause changes. Keep its
// polarity provisional, then ask again when the identity is visible, even
// if the number of occupied inputs stayed the same.
import {closed,held,visibleCondition} from '../../factors/processes.mjs';
import {truth} from './projects.mjs';

export function receiverReview(m,reading,outstanding,budget,options={}){
  const {g,state:before}=m;
  if(!reading.map?.cells||!g.gates.length||!budget.tests)return;
  const {state}=reading,checks=[];
  let cells;
  for(const gate of g.gates){
    if(!gate.condition||gate.submerged||gate.layered||gate.key==null)continue;
    const changed=held(before,gate.condition)!==held(state,gate.condition);
    const pending=outstanding.get(gate);
    if(!pending&&!changed&&!options.continuousRead)continue;
    const cell=reading.map.cells[gate.i];
    const value=visibleCondition(g,state,reading.map,gate);
    // A receiver is identified by the recurring ends of its marking.
    // When occupied or completely painted over, don't infer its polarity
    // from the fill at its centre. Preserve the other inputs as observed.
    const missing=value==null||!cell?.ends?.includes(gate.key);
    if(!budget.tests||!changed&&!pending&&!missing&&value===gate.open)continue;
    if(!changed&&missing)continue;
    budget.tests--;
    const record={site:gate.i,changed,expected:!closed(state,gate),
      reversed:!!gate.reversed,visible:missing?null:value};
    if(pending)record.previous=pending.at;
    if(missing){
      if(!cells)cells=reading.map.cells.slice();
      cells[gate.i]=undefined;
    }
    checks.push({gate,record,missing,pending});
  }
  if(!checks.length)return;
  return {observation:cells?{...reading,map:{...reading.map,cells}}:reading,
    reconcile(result){
      const events=[];
      for(const {gate,record,missing,pending}of checks){
        if(missing){
          gate.reversed=record.reversed;
          gate.open=!closed(state,gate);
          outstanding.set(gate,{at:m.version});
          events.push({...record,status:'deferred',forecast:gate.open});
        }else if(pending||!record.changed){
          outstanding.delete(gate);
          const contradicted=record.visible!==record.expected;
          if(!options.forecastOnly){
            const old=gate.reversed;
            gate.open=record.visible;
            gate.reversed=truth(state,gate.condition)!==gate.open;
            if(old!==gate.reversed)result.revised=true;
          }
          events.push({...record,status:options.forecastOnly?'unread':contradicted?'refuted':'supported'});
        }
      }
      if(events.length)result.receivers=events;
    }};
}
