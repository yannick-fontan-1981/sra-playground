// An action can identify one letter, or rule out every letter
// currently requested. The meanings are names, never magnitudes.
import {sameEncoding as same} from './collections.mjs';
import {ContextReadings} from './glyph-contexts.mjs';
import {advance} from './prefixes.mjs';

const id=JSON.stringify;
const order=xs=>xs.slice().sort();

export class ResponsiveLetters{
  constructor(){
    this.turn=0;
  }
  boundary(){
    this.timeline?.boundary();
    this.markers=new Set();
  }
  enter(alphabet,menu){
    const names=order(alphabet),targets=order(menu);
    this.usable=names.length===targets.length&&names.length>=2;
    if(!this.usable)return;
    if(!same(names,this.names)||!same(targets,this.menu)){
      this.names=names;this.menu=targets;
      this.timeline=new ContextReadings(names.map((_,i)=>i),targets);
      this.markers=new Set();
    }
  }
  note(words,at,observed,d,ref){
    if(!this.usable||!observed||!this.menu.includes(d)||observed.length!==at.length||
       observed.some(q=>!Number.isInteger(q)))return;
    // Keep every letter whose progress could match. The effect may
    // interrupt a concurrent prefix, leave it intact or do nothing.
    const possible=this.names.flatMap((x,i)=>[true,false].some(flag=>
      same(advance(words,at,x,flag),observed))?[i]:[]);
    if(!possible.length||possible.length===this.names.length)return;
    const fact={target:d,possible},key=id(fact);
    if(this.markers.has(key))return;
    this.markers.add(key);
    const turn=++this.turn;
    const revision=this.timeline.consider([{constraint:fact,source:{turn,ref}}],{turn,ref});
    return {turn,ref,...fact,revision};
  }
  propose(words,at,letter,interrupt){
    const history=this.timeline;
    if(!this.usable||!history?.active||history.exhausted)return;
    const readings=[...new Map(history.result.answers.map(t=>[id(t.links),new Map(t.links)])).values()];
    const required=this.names.indexOf(letter);
    if(required<0)return;
    const scores=this.menu.flatMap(d=>{
      const favor=readings.filter(m=>m.get(required)===d).length;
      if(!favor)return [];
      const outcomes=new Map();
      for(const m of readings){
        const x=this.names.find((t,i)=>m.get(i)===d);
        const code=id(advance(words,at,x,interrupt));
        outcomes.set(code,(outcomes.get(code)??0)+1);
      }
      return [{d,favor,outcomes:outcomes.size,worst:Math.max(...outcomes.values())}];
    });
    scores.sort((a,b)=>b.favor-a.favor||a.worst-b.worst||b.outcomes-a.outcomes);
    if(!scores.length)return;
    return {at:required,scores,alternatives:history.last};
  }
}
