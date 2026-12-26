// A centred contour proposes an extent, not a verb. Compare the same
// action under several hypotheses with identical terrain and constraints.
import {transition,identify} from './processes.mjs';
import {move} from './scene.mjs';

export function alternatives(radius){
  return {passive:{},push:{translation:true,from:[1,0]},pull:{translation:true,from:[-1,0]},
    swap:{permute:true},enclosed:{area:radius},inside:{area:radius-1},
    beyond:{area:radius+1},diamond:{area:radius,diamond:true}};
}
export function scopeTest(g,s,d,radius){
  if(!radius||!move(d))return;
  const cases=alternatives(radius),rules=[];
  const forecasts={};
  for(const [name,rule] of Object.entries(cases)){
    rules[s.turn]=rule;
    forecasts[name]=transition(g,s,d,rules)??s;
  }
  return forecasts;
}
export function discriminate(forecasts,observed){
  if(!forecasts||!observed)return;
  const seen=identify(observed);
  const matches=Object.keys(forecasts).filter(k=>identify(forecasts[k])===seen);
  const near=['passive','push','pull','swap'].some(k=>matches.includes(k));
  const region=matches.includes('enclosed');
  const evidence=region&&!near?1:near&&!region?-1:0;
  return {matches,evidence};
}
