// A single fresh episode. Calls alternate an irreversible public
// commitment and a receipt for precisely that commitment. Only the
// learning process is permitted to export the declarative residue.
import {account} from './bounded-enquiry.mjs';
import {describeScene,key,interventions} from './intervention-properties.mjs';
import {chooseContrast} from './contrast-demand.mjs';
import {generalize,instantiate,checkParent} from './effect-lineage.mjs';
import {validate,supported,singleProperty,proposals,forecast,resolveAgenda,
  receive,summary,comparison} from './effect-consensus.mjs';

export function cycle(scene,initial,control={}){
  const book=account();
  const {outputs,rack,goal,past,example}=scene;
  book.start();
  validate(initial,book);
  if(control.parent)checkParent(control.parent,book);
  let memory=structuredClone(initial),pending,done=false,remaining=scene.remaining;
  const {requirements,alternatives,compare}=describeScene(scene,book);
  const anchor=comparison(scene,example,goal,book);
  const history=[anchor],tried=[],adjustments=[];
  const latency=Math.max(...outputs.map(t=>t.frames));
  if(!Number.isSafeInteger(remaining)||remaining<1||remaining>20||
    !Number.isSafeInteger(latency)||latency<1||latency>3||!Array.isArray(past)||past.length>4)
    throw Error('Unsupported session');
  function incorporate(word,values,origin){
    const item=comparison(scene,word,values,book);
    const basis=control.anchor?[anchor]:history;
    const updates=[];
    if(!control.inert)for(const other of basis){
      const {snapshot,d,receipts}=receive(memory,requirements,other,item,book,control);
      memory=snapshot;
      updates.push({d,receipts});
    }
    const event={origin,updates};
    adjustments.push(event);history.push(item);tried.push(word);
    return event;
  }
  for(const {word,values}of past){
    if(rack.some(r=>key(r)===key(word)))throw Error('Calibration overlaps exam');
    incorporate(word,values,'other');
  }
  const opening={cost:book.report(),observed:adjustments.slice()};

  function plan(){
    if(done||pending)throw Error('Pending receipt');
    book.start();
    const scopes=requirements.map(at=>{
      if(control.parent){
        const rule=instantiate(control.parent,at,book);
        if(rule)return rule;
      }
      if(control.hypotheses)return proposals(memory,at,book,control.hypotheses);
      if(control.menu)return singleProperty(memory,at,book);
      return supported(memory,at,book,control);
    });
    book.debit({branches:rack.length});
    const votes=forecast(scopes,alternatives,book);
    const intended=resolveAgenda(votes,book);
    const descriptions=scopes.map(({guards,status,relation})=>({guards,status,relation}));
    const before=book.report();
    const measure=before.spent.investigations<4&&remaining>=latency+(control.spendLast?0:1)&&
      before.spent.edges<175000&&before.spent.tests<7300;
    let offer;
    if(measure&&intended.status==='question'&&!control.passive){
      const options=interventions(scene,{compare},tried,book);
      offer=chooseContrast(options,scopes,alternatives,votes,book,control);
    }
    const index=intended.choice;
    // If no target task is supported, commit to abstaining. The
    // examiner alone can tell whether there was a satisfying one.
    const operation=offer?'measure':'answer';
    const d=offer?.d??(index==null?null:alternatives[index]);
    const prior=d==null?[]:scopes.map(s=>summary(s.views,d,book));
    const ordinary=0;
    const choice=remaining===0?null:control.withdraw?ordinary:index;
    book.debit({edges:3+votes.length});
    const word=offer?.word??(choice==null?null:rack[choice]);
    const price=offer?latency:Number(word!==null);
    if(offer)book.debit({investigations:1,probes:1,edges:price,tests:1});
    remaining-=price;
    if(remaining<0)throw Error('Overdrawn');
    pending={operation,word};
    return {votes,intended,descriptions,operation,choice:offer?null:choice,
      word,offer,prior,remaining,cost:book.report()};
  }
  function accept(values){
    if(done||!pending||pending.operation!=='measure')throw Error('No experiment in progress');
    const {word}=pending;
    pending=null;
    const receipt=incorporate(word,values,'self');
    return {receipt,cost:book.report()};
  }
  function finish(values,compile=false){
    if(done||pending?.operation!=='answer')throw Error('Unsettled');
    done=true;
    if(values!==undefined&&pending.word)incorporate(pending.word,values,'committed');
    validate(memory,book);
    const parent=compile?generalize(memory,book):undefined;
    return {memory,parent,cost:book.report()};
  }
  return {opening,plan,accept,finish};
}
