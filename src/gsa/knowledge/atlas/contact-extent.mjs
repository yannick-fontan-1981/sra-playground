// Test the extent of an effect only when extending it to another
// contact makes a different prediction. The simulator already accepts
// one contact. Here the model must decide when this distinction matters.
import {projection} from '../../factors/role-dynamics.mjs';
import {identify} from '../../factors/processes.mjs';

export function testExtent(m,op,budget){
  if(!(op>=1&&op<=4)||!budget.tests||budget.edges<2)return;
  const {state:s,g}=m,who=s.turn;
  const rule=m.live[who].find(t=>t.translation&&!t.area&&t.from?.[0]>0&&t.chain==null);
  if(!rule||m.candidates[who].some(t=>t.chain===false)||m.candidates[who].length>=16)return;
  const one=g.step[op][s.agents[who]],two=one>=0?g.step[op][one]:-1;
  const occupant=i=>['agents','crates','mirrors','threats'].find(k=>s[k].includes(i));
  const a=occupant(one),b=occupant(two);
  if(!a||!b)return;
  budget.tests--;budget.edges-=2;
  const restricted={...rule,chain:false};
  const full=projection(g,s,op,rule),local=projection(g,s,op,restricted);
  if(full.risk||local.risk||identify(full.state)===identify(local.state))return;
  const original=m.candidates[who].indexOf(rule),alternative=m.candidates[who].length;
  m.candidates[who]=[...m.candidates[who],restricted];
  m.live[who]=[...m.live[who],restricted];
  return {who,one,two,roles:[a,b],original,alternative,
    predicted:[full.state.agents[who],local.state.agents[who]]};
}
