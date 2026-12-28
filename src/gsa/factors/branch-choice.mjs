// Reconsider only a free exploration decision. Existing purposeful routes
// and available continuation of the last movement take precedence.
import {move,key} from './scene.mjs';
import {ProgressSigns,orient,evenVotes,progressFields} from './progress-signs.mjs';
import {summarize} from './scene-order.mjs';
import {forecast} from './displaced-image.mjs';
import {openings} from './branch-opportunities.mjs';
import {motionTerms,tournament} from './motion-order.mjs';
import {language,compile} from './priority-votes.mjs';
import {estimates,weight} from './branch-ranking.mjs';
import {preferRanked} from './comparisons.mjs';

const exploratory=p=>p?.relation==='response'&&move(p.command?.d)&&!p.route;
const usual=compile(evenVotes('usual'),language(progressFields));
export class BranchChoice{
  constructor(model,options={}){
    this.options=options;
    this.local=!!options.localDirections;
    this.rank=this.local?undefined:estimates(model);
    this.memory=new ProgressSigns();
    this.boundary();
  }
  interrupt(){this.history=[]}
  boundary(){this.interrupt();this.first=undefined}
  compare(e,s,bodies,menu,plans){
    if(!exploratory(plans[0])||!plans.slice(1).some(exploratory))return;
    const guess=forecast(e,s,bodies,this.options);
    if(!guess)return;
    const previous=this.history.at(-1);
    if(move(previous)&&menu.includes(previous)&&guess(previous))return;
    const guessed=new Map(menu.filter(move).map(d=>[d,guess(d)]));
    const ready=[...guessed].filter(([,v])=>v);
    if(ready.length<2||!guessed.get(plans[0].command.d))return;
    const table=openings(e,s,bodies,guessed,this.history,this.options);
    const options=ready.map(([d])=>table?.get(d));
    if(!options.every(Boolean))return;
    const terms=motionTerms(e,s,bodies,ready,orient(this.memory),previous);
    const scores=this.local?{common:tournament(terms,usual).map(n=>n*weight/ready.length)}:
      this.rank({terms,options},true);
    const candidates=ready.map(([d],j)=>({d,score:scores.common[j],...options[j],
      ...!this.local&&{path:scores.proofs[j],tree:scores.tree[j],votes:scores.votes[j]}}));
    const plan=preferRanked(plans,this.local?'local':'experience',p=>
      exploratory(p)?candidates.find(t=>p.command.d===t.d):undefined,'branchChoice');
    if(!plan)return;
    const {d}=plan.command;
    const expected=guessed.get(d).next.map((p,j)=>bodies[j].t.kind+'@'+key(p));
    plan.branchChoice={...plan.branchChoice,candidates,expected,chosen:d};
    return plan;
  }
  learn(scene,d,next,credit,choice){
    this.first??=scene;
    if(credit){
      this.memory.credit(summarize(this.first.rows),summarize(scene.rows));
      this.boundary();
    }else if(move(d))this.history=this.history.slice(-1).concat(d);
    else this.interrupt();
    if(!choice)return;
    const executed=d===choice.chosen;
    const matched=executed&&!credit&&!!next&&choice.expected.every(id=>next.objects.some(t=>t.signature===id));
    return {executed,matched,credit};
  }
}
