// Rewrite a ranking procedure through public, delayed feedback. A program
// is a sequence of ordinal comparisons, not the position of a chosen item.
// New comparisons may refine an existing procedure, including one invented
// by this learner. No executable code is deserialized.
function project(program,rows) {
  let front=rows.map((_,i)=>i);
  for(const {field,sign}of program){
    const best=Math.max(...front.map(i=>sign*rows[i][field]));
    front=front.filter(i=>sign*rows[i][field]===best);
  }
  return {pick:front[0],ties:front.length};
}
function fits(program,samples){
  return samples.map(({rows,correct})=>{
    const {pick,ties}=project(program,rows);
    return {hit:correct.includes(pick),ties};
  });
}
function changes(left,right){
  let wins=0,losses=0,ties=0;
  for(const [i,b]of right.entries()){
    const a=left[i];
    if(!a.hit&&b.hit)wins++;
    if(a.hit&&!b.hit)losses++;
    if(b.hit)ties+=b.ties;
  }
  return {wins,losses,ties};
}
const freeze=program=>Object.freeze(program.map(q=>Object.freeze({...q})));

export class MethodStudy {
  constructor(fields,limit=6){
    if(!fields.length||new Set(fields).size!==fields.length||
      !fields.every(x=>typeof x==='string'&&/^[a-z]+$/i.test(x)))throw Error('Invalid fields');
    this.fields=Object.freeze(fields.slice());
    this.limit=limit;
    this.history=[];
    this.programs=[{id:0,parent:null,terms:freeze([])}];
    this.records=[];
    this.active=0;
    this.offers=[];
    this.seen=new Set();
    this.pending=new Map();
    this.failed=new Set();
  }
  // Reverting changes the executable method only. Negative observations
  // and the provenance of the abandoned branch remain available.
  checkout(id,reason){
    if(!this.programs[id]||!Number.isInteger(id)||this.pending.size||!reason)throw Error('Unsafe revision');
    this.records.push({edit:'restore',before:this.active,id,reason});
    this.active=id;
    this.offers=[];
  }
  current(){return this.programs[this.active]}
  preview(rows,branch=this.active){
    if(!Array.isArray(rows)||!rows.length||!rows.every(r=>
      Object.keys(r).length===this.fields.length&&this.fields.every(k=>Number.isFinite(r[k]))))
      throw Error('Malformed alternatives');
    return project(this.programs[branch].terms,rows);
  }
  forecast(ref,scope,rows){
    if(!ref||!scope||this.pending.size||this.seen.has(ref))throw Error('Unbound forecast');
    const base=this.preview(rows);
    const trials=this.offers.map(p=>({id:p.id,...this.preview(rows,p.id)}));
    const parent=this.current().parent;
    const control=parent==null?undefined:this.preview(rows,parent);
    const trial={ref,scope,version:this.active,base,trials,control};
    this.pending.set(ref,{...structuredClone(trial),rows:structuredClone(rows)});
    this.seen.add(ref);
    return trial;
  }
  // Abstention carries no label. A replacement must first remove an
  // error, then improve a forecast made in a different, unseen scope.
  settle(ref,after,correct){
    const q=this.pending.get(ref);
    if(!q||!after||ref===after||this.history.some(v=>v.after===after))throw Error('Missing revision context');
    if(correct&&(!Array.isArray(correct)||!correct.length||
      !correct.every(i=>Number.isInteger(i)&&i>=0&&i<q.rows.length)))throw Error('Invalid supervision');
    this.pending.delete(ref);
    if(!correct)return;
    this.history.push({ref,after,scope:q.scope,rows:q.rows,correct:correct.slice()});
    const hit=x=>correct.includes(x.pick);
    const rec={ref,after,scope:q.scope,version:this.active,correct:correct.slice(),pick:q.base.pick};
    if(q.control&&hit(q.control)&&!hit(q.base)){
      const active=this.current();
      this.failed.add(JSON.stringify(active.terms));
      this.checkout(active.parent,'parent better at '+after);
      rec.revoked=active.id;
    }else if(q.trials.length){
      const accepted=[];
      for(const a of q.trials){
        const edit=this.programs[a.id];
        if(hit(q.base)&&!hit(a))this.failed.add(JSON.stringify(edit.terms));
        if(edit.scopes.includes(q.scope))continue;
        if(!hit(q.base)&&hit(a))accepted.push(a.id);
      }
      // Discovery order settles ties after the training score. All
      // equally successful challengers remain traceable.
      const id=accepted[0];
      if(id!==undefined){
        this.active=id;
        rec.accepted=id;
        rec.rivals=accepted.slice(1);
        this.offers=[];
      }else this.offers=this.offers.filter(p=>!this.failed.has(JSON.stringify(p.terms)));
    }
    if(!this.offers.length)this.refine();
    rec.active=this.active;
    this.records.push(rec);
    return rec;
  }
  refine(){
    const parent=this.current();
    if(parent.terms.length>=this.limit)return;
    const before=fits(parent.terms,this.history);
    if(before.every(q=>q.hit))return;
    for(const field of this.fields){
      if(parent.terms.some(q=>q.field===field))continue;
      for(const sign of [1,-1]){
        for(let position=0;position<=parent.terms.length;position++){
          const terms=parent.terms.slice();
          terms.splice(position,0,{field,sign});
          if(this.failed.has(JSON.stringify(terms)))continue;
          const score=changes(before,fits(terms,this.history));
          if(!score.wins||score.losses)continue;
          const id=this.programs.length;
          const p={id,parent:parent.id,terms:freeze(terms),score,
            from:this.history.map(x=>x.after),scopes:[...new Set(this.history.map(x=>x.scope))]};
          this.programs.push(p);
          this.offers.push(p);
        }
      }
    }
    this.offers.sort((a,b)=>b.score.wins-a.score.wins||a.score.ties-b.score.ties||a.id-b.id);
  }
  report(){
    return structuredClone({active:this.active,programs:this.programs,changes:this.records,
      observations:this.history,rejected:[...this.failed]});
  }
}
