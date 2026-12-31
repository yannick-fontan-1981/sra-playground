// One continuous public channel per learner. Even a learner that did
// not propose or win the arbitration observes the chosen command before
// seeing its result. The owner alone knows why that command was selected.
const fields='opportunities silent offered aligned different alone declined selected displaced outsider committed observed credits restored stopped';
export const channelCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
function copyFrame(frame){
  if(!Array.isArray(frame)||!frame.length)throw Error('Missing public observation');
  const width=frame[0]?.length;
  if(!width||!frame.every(row=>row.length===width))throw Error('Incomplete public observation');
  return frame.map(row=>Array.from(row));
}

function copyCommand(value,menu,frame){
  const {d,p}=value??{};
  if(!Number.isSafeInteger(d)||!menu.includes(d))throw Error('Unavailable command');
  if(d===6){
    if(!Array.isArray(p)||p.length!==2||!p.every(Number.isSafeInteger)||
      p[0]<0||p[0]>=frame[0].length||p[1]<0||p[1]>=frame.length)throw Error('Invalid point');
    return {d,p:[p[0],p[1]]};
  }
  if(p!=null)throw Error('Unexpected point');
  return {d};
}
export const agrees=(a,b)=>!!a&&!!b&&a.d===b.d&&a.p?.[0]===b.p?.[0]&&a.p?.[1]===b.p?.[1];

export class PublicLearner{
  constructor(learner,counts=channelCounts()){
    for(const method of ['consider','commit','receive','boundary'])
      if(typeof learner?.[method]!=='function')throw Error('Missing event handler');
    this.reader=learner;this.counts=counts;
  }
  replace(learner){
    if(this.current)throw Error('Unsettled proposal');
    this.reader=new PublicLearner(learner).reader;
  }
  consider({frame,menu,remaining}){
    if(this.current)throw Error('Previous proposal not settled');
    if(!Number.isSafeInteger(remaining)||remaining<1||!Array.isArray(menu)||!menu.length||
      !menu.every(d=>Number.isSafeInteger(d)&&d>0))throw Error('Invalid decision budget or menu');
    const t=this.counts;
    t.opportunities++;
    const r=this.reader.consider({frame:copyFrame(frame),menu:Array.from(menu),remaining});
    const state=this.current={frame,menu:menu.slice()};
    if(r==null){t.silent++;return}
    if(!r.proof||typeof r.proof!=='object'||r.then)throw Error('Missing proposal evidence');
    if(r.utility!=null&&!Number.isFinite(r.utility))throw Error('Invalid preference');
    if(r.host!=null){
      if(!['undo','reset'].includes(r.host)||r.command)throw Error('Invalid restoration');
      state.request=r.host;t.offered++;
      return {host:r.host,proof:structuredClone(r.proof)};
    }
    const command=copyCommand(r.command,menu,frame);
    state.suggestion=command;t.offered++;
    return {command:copyCommand(command,menu,frame),proof:structuredClone(r.proof),
      terminal:!!r.terminal,...r.utility!=null&&{utility:r.utility}};
  }
  // This is examiner accounting only. No alternative or arbitration
  // outcome is passed to the reader.
  commit(command,{selected=false,incumbent}={}){
    const c=this.current;
    if(!c||c.command)throw Error('Expected one public choice');
    const t=this.counts;
    const actual=copyCommand(command,c.menu,c.frame);
    if(selected&&!agrees(actual,c.suggestion))throw Error('Unproposed choice');
    if(c.request)t.declined++;
    if(c.suggestion){
      t[!incumbent?'alone':agrees(c.suggestion,incumbent)?'aligned':'different']++;
      if(!selected)t.declined++;
    }
    if(selected){
      t.selected++;
      if(incumbent&&!agrees(incumbent,actual))t.displaced++;
    }else t.outsider++;
    c.command=actual;t.committed++;
    return structuredClone(this.reader.commit({command:copyCommand(actual,c.menu,c.frame)}));
  }
  receive({credit,frame,menu}){
    if(!this.current?.command||typeof credit!=='boolean')throw Error('Unpaired learner response');
    const payload=credit?{credit}:{frame:copyFrame(frame),menu:Array.from(menu),credit};
    const result=structuredClone(this.reader.receive(payload));
    this.counts.observed++;
    this.current=undefined;
    if(credit){this.counts.credits++;this.reader.boundary()}
    return result;
  }
  restore(host,{selected=false}={}){
    const c=this.current,t=this.counts;
    if(!c||c.command||!['undo','reset'].includes(host)||selected&&host!==c.request)
      throw Error('Unexpected restoration');
    if(selected)t.restoreSelected=(t.restoreSelected??0)+1;
    else if(c.request||c.suggestion)t.declined++;
    t.restored++;t.hostSteps=(t.hostSteps??0)+1;
    this.current=undefined;
    this.reader.boundary({host});
  }
  boundary(change){
    // Undo/reset is a discontinuity, never an ordinary negative label.
    if(this.current?.command)throw Error('Missing return before restoration');
    if(this.current)this.counts.stopped++;
    this.current=undefined;this.reader.boundary(change);this.counts.restored++;
  }
  stop(){
    if(!this.current||this.current.command)throw Error('Outstanding choice');
    this.counts.stopped++;this.current=undefined;
  }
}
