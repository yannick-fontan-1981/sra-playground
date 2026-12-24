import { readSigns } from './signs.mjs';
import { chooseEdits,shift } from './word-relations.mjs';
import { SignMemory } from './sign-memory.mjs';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const tokens=x=>x.tokens;
const signature=s=>JSON.stringify([s.edit,s.items.map(x=>x.c),
  s.edit==='phrase'?[s.from,s.rules]:[s.from,s.to]]);
const stamp=s=>s.items.map(tokens);
function step(s,local,cycles){
  const i=s.cursor,values=stamp(s);
  if(local>2){
    const cursor=(i+(local===4?1:-1)+values.length)%values.length;
    return {cursor,values};
  }
  values[i]=shift(values[i],cycles.get(s.items[i].c),local===1?1:-1)??null;
  return {cursor:i,values};
}

function compare(before,then,after){
  if(!after||after.cursor!==then.cursor||signature(before)!==signature(after))return false;
  return then.values.every((expected,i)=>expected===null?
    after.items[i].tokens.length===before.items[i].tokens.length&&
      !equal(after.items[i].tokens,before.items[i].tokens):
    equal(expected,after.items[i].tokens));
}

// Infer which side of a relation can be edited. Learn the order on one
// site, then forecast the consequences on other sites of the same alphabet.
export class Translation {
  constructor(world){
    this.world=world;
    this.options=world.options.translation;
    this.boundary();
  }
  boundary(){
    this.pending=undefined;
    this.stopped=false;
    this.plan=undefined;
    this.scene=undefined;
    this.study=undefined;
  }
  propose(b){
    if(this.stopped)return;
    const menu=b.o.available_action_refs;
    if(![1,2,3,4].every(i=>menu.includes('ACTION'+i)))return;
    const o=this.options;
    const s=readSigns(b.rows,o.exact);
    if(!s||this.scene&&signature(s)!==this.scene){
      this.stopped=true;
      return;
    }
    const source=b.o.observation_ref;
    this.scene??=signature(s);
    this.study??=new SignMemory(this.world.knowledge,o.local?this.world.scope:'universe');
    const learned=this.study.read(s.items);
    if(!learned){this.stopped=true;return}
    const {unknown,cycles,prior}=learned;
    let local,plan=this.plan,opening;
    if(unknown!==undefined){
      // Search for missing evidence without moving the selected symbol
      // in another alphabet. A completed order supersedes exploration.
      const n=s.items.length;
      const dist=(unknown-s.cursor+n)%n;
      local=!dist?1:dist*2<=n?4:3;
    }else{
      if(!plan){
        const proposal=chooseEdits(s,cycles,o);
        if(!proposal?.actions?.length||proposal.actions.length>b.left){
          this.stopped=true;
          return;
        }
        this.plan=plan={proposal,origin:source,at:0};
        opening={...proposal,scene:s,prior};
      }
      local=plan.proposal.actions[plan.at];
    }
    const command={action_ref:'ACTION'+s.axes[local-1]};
    const expect=step(s,local,cycles);
    const remaining=plan?plan.proposal.actions.length-plan.at:1;
    const terminal=!!plan&&remaining===1;
    const inference={method:'word-relation',from:source,local,cursor:s.cursor,mode:s.edit,
      alphabet:s.items[s.cursor].c,before:s.items[s.cursor].tokens,
      effect:expect.values[s.cursor],position:expect.cursor,opening,
      origin:plan?.origin,at:plan?.at,investigate:unknown!==undefined,terminal};
    this.pending={s,source,command,expect,local,terminal};
    return {command,cost:remaining,rule:'word-relation',operations:[],
      support:Math.min(7,s.rules.length+(plan?2:0)),
      induction:{intent:{inference}},
      test:a=>!terminal&&compare(s,expect,readSigns(a.rows,o.exact))};
  }
  observe({trial,after,credit}){
    const q=this.pending;
    this.pending=undefined;
    if(!q||q.source!==trial.source)return;
    if(q.command.action_ref!==trial.action.action_ref){
      this.plan=undefined;
      return {used:false};
    }
    const {s,local,terminal}=q;
    if(credit)return {used:true,matched:terminal};
    const next=readSigns(after.rows,this.options.exact);
    const matched=!terminal&&compare(s,q.expect,next);
    const events=[];
    if(local<3&&next&&compare(s,{cursor:s.cursor,values:stamp(s).map((v,i)=>i===s.cursor?null:v)},next)){
      const {c,tokens}=s.items[s.cursor];
      events.push(...this.study.record(c,tokens,next.items[s.cursor].tokens,local===1,
        q.source,after.o.observation_ref));
    }
    if(!matched){
      this.plan=undefined;
      this.stopped=terminal||!events.length;
    }else if(this.plan)this.plan.at++;
    return {used:true,matched,events};
  }
}
