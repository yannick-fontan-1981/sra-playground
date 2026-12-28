// Transfer a prediction about a response, never a claim that two
// interfaces are physically identical. Hold the preparation context
// fixed and keep the evidence for each interface independent.
import {Evidence} from './evidence.mjs';
export class EquivalentInputs extends Evidence{
  project(precondition,channels){
    const readings=channels.map(channel=>this.estimate(precondition+'/'+channel,.5));
    const supported=readings.filter(t=>t.yes>t.no);
    const conflict=readings.some(t=>t.no>t.yes);
    const relation=conflict?'contrast':supported.length>1?'shared':'untested';
    const priority=readings.map(({yes,no,value},i)=>({
      channel:channels[i],
      // One untried control can decide if an established effect has
      // another access. A negative result reduces the future priority.
      value:!yes&&!no&&supported.length?1:value
    })).sort((a,b)=>b.value-a.value);
    return {precondition,channels,readings,relation,priority};
  }
  watch(test,channel,truth,ref){
    if(!test)return;
    const i=test.channels.indexOf(channel);
    if(i<0)return;
    this.resolve(test.readings[i],truth,ref);
    return this.project(test.precondition,test.channels);
  }
}
