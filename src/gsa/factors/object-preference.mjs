// Compare exploratory recipients only. A signed change in the relative
// odds of choosing an object is not a probability that it will react.
import {ChoiceHistory,names,localVotes} from './choice-history.mjs';
import {language,compile} from './priority-votes.mjs';
import {key} from './scene.mjs';
import {preferRanked} from './comparisons.mjs';

const vocabulary=language(names);
const admissible=plan=>plan?.command?.d===6&&plan.command.p&&!plan.route&&plan.relation==='responseTo';
export class ObjectPreference extends ChoiceHistory{
  constructor(packet,source='experience'){
    super();
    this.source=source;
    this.vote=compile(source==='local'?localVotes:packet[source],vocabulary);
  }
  compare(scene,plans){
    const first=plans[0];
    if(!admissible(first)||!plans.slice(1).some(admissible))return;
    const candidates=new Map(this.candidates(scene).map(t=>[key(t.p),t]));
    return preferRanked(plans,this.source,plan=>{
      if(!admissible(plan))return;
      const t=candidates.get(key(plan.command.p));
      if(!t)return;
      const proof=[];
      const score=this.vote(t.terms,proof);
      return {p:t.p,score,proof};
    },'selection');
  }
  learn(scene,p,changed,credit,selection){
    this.observe(scene,p,changed,credit);
    if(!selection||!p)return;
    const chosen=(selection.item??selection.incumbent).p;
    return {executed:key(p)===key(chosen),respond:changed||credit,credit};
  }
}
