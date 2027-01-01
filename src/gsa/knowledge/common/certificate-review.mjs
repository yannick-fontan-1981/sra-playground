// Only views are observable at quotation time. Refreshing a question
// exposes its canonical representation, rebuilds its decision AND checks
// its old proof. A correct final bit alone cannot confirm an old proof.
import {prove,checkClaim,sameRights,deployable,premiseUnits} from './allocation-certificate.mjs';
import {assessor} from './carry-footprint.mjs';
import {account,limits} from './bounded-enquiry.mjs';

const ids=a=>a.map((_,i)=>i);
export function reviewDesk(memory,control={},book=account()){
  let questions,prior,views,remains,selected,pending,advisor,phase='new';
  const fresh=[],old=[],kept=[],hits=[];
  let follow,live,waiting;
  function start(boards){
    if(phase!=='new'||!boards.length||boards.length>4)throw Error('Old work');
    questions=boards;
    prior=boards.map(b=>prove(b,book));
    phase='brief';
    const warrants=prior.map((p,i)=>premiseUnits(p,boards[i],book).need);
    return {prior,warrants,cost:book.report()};
  }
  function brief(packets){
    if(phase!=='brief'||packets.length!==questions.length)throw Error('Bad renewal');
    views=packets.map(({before,present,absent,rights},i)=>{
      if(rights.length>4)throw Error('Excess demands');
      const possible={fields:rights,stock:questions[i].stock};
      const intact=sameRights(questions[i],possible,book);
      const now=prior[i].yes||control.wrongSign?present:absent;
      return {before,now,old:prior[i].yes,intact:intact||!!control.unsafe};
    });
    remains=ids(views);
    if(!control.plain)advisor=assessor(memory,control,book);
    phase='probe';
    return plan();
  }
  function report(i){
    if(!views[i].intact)return {warm:null,plain:null,decision:null,rights:false};
    if(!advisor){
      const t=views[i];
      if(control.plain==='count'){
        const count=s=>s.parts.reduce((n,a)=>n+a.length,0);
        book.debit({edges:t.now.parts.length+t.before.parts.length+2});
        return {decision:count(t.now)>=count(t.before)};
      }
      return {decision:control.plain==='always'?true:null};
    }
    const {warm,plain,strict,decision,distribution,selected,rejected,available}=advisor.judge(views[i]);
    return {warm,plain,strict,decision,distribution,selected,rejected,available};
  }
  function plan(){
    // A withdrawal after consultation must not affect an earlier test.
    // No adviser sees the revised board before choosing an inspection.
    const forecasts=remains.map(report);
    const bodies=[];
    for(const [j,i]of remains.entries()){
      const p=forecasts[j];
      if(views[i].intact&&p.warm!==true&&views[i].now.landmarks.every(Boolean))
        bodies.push(i);
    }
    book.start();book.debit({edges:7*remains.length,branches:remains.length});
    const n=control.inspections??2;
    const spareWalks=limits.walks-questions.length*2;
    if(control.reserve&&spareWalks>=2)bodies.length=0;
    if(advisor&&hits.length<n&&bodies.length){
      const offers=bodies.map(i=>views[i]);
      if(!hits.length)book.debit({branches:24});
      const ask=advisor.ask(offers,offers[0]);
      if(!ask.stop){
        selected=bodies[ask.which];
        pending='paid';
        return {type:'inspect',which:selected,remains:[...remains],forecasts,ask,cost:book.report()};
      }
    }
    // The estimates that are about to influence reuse are frozen here.
    const proposed=[];
    for(const [j,i]of remains.entries()){
      const p=forecasts[j];
      const admit=!control.withoutReuse&&(control.cautious?p.strict===true:p.decision===true);
      if(views[i].intact&&admit)proposed.push(i);
    }
    pending='batch';
    const check=!!control.local;
    const open=check?remains:remains.filter(i=>!proposed.includes(i));
    selected=[...open];
    return {type:'decide',proposed,open:[...open],remains:[...remains],
      forecasts,check,cost:book.report()};
  }
  function refresh(i,problem){
    if(!remains.includes(i))throw Error('Already accepted');
    const valid=sameRights(questions[i],problem,book)&&checkClaim(prior[i],problem.stock,book);
    fresh[i]=prove(problem,book);old[i]=valid;
    remains=remains.filter(k=>k!==i);
    return {valid,yes:fresh[i].yes,certificate:fresh[i]};
  }
  function inspect(problem){
    if(phase!=='probe'||pending!=='paid')throw Error('No inspection');
    const result=refresh(selected,problem);
    const review=advisor.receive(result.valid===prior[selected].yes);
    hits.push(selected);
    pending=null;
    return {result,review,next:plan()};
  }
  function complete(boards){
    if(phase!=='probe'||pending!=='batch'||boards.length!==selected.length)
      throw Error('Unpriced disclosure');
    for(const [j,i]of selected.entries()){
      const b=boards[j];
      if(control.local&&sameRights(questions[i],b,book)&&
        checkClaim(prior[i],b.stock,book,control.relax))continue;
      refresh(i,b);
    }
    kept.push(...remains);
    const decisions=questions.map((_,i)=>{
      const reuse=kept.includes(i);
      if(reuse===Boolean(fresh[i]))throw Error('Missing disposition');
      return {reuse,proof:reuse?prior[i]:fresh[i],verified:old[i]??null};
    });
    phase='next';
    return {decisions,cost:book.report()};
  }
  // An independent, previously unseen problem. A service can be
  // delivered if a feasible arrangement uses a particular kind of
  // capacity. Which kind? Only the response of a tried case is known.
  function learn(newProblems){
    if(phase!=='next'||newProblems.length>6)throw Error('Bad intake');
    phase='learn';
    follow=newProblems.map(problem=>({problem,used:false}));
    live=ids(follow[0].problem.stock);
    return tryOne();
  }
  function tryOne(){
    const paid=book.report().spent;
    if(paid.walks>=limits.walks||paid.investigations>=limits.investigations||
       live.length<2||follow.every(t=>t.used))return {stop:true,live:[...live],cost:book.report()};
    book.start();
    book.debit({edges:follow.length*(4*live.length+16),branches:follow.length});
    const score=({problem,used})=>{
      if(used)return -1;
      const allowed=new Set(problem.fields[0]);
      const p=live.filter(k=>allowed.has(k)&&problem.stock[k]).length;
      return Math.min(p,live.length-p);
    };
    const scores=follow.map(score);
    const which=scores.indexOf(Math.max(...scores));
    book.debit({investigations:1,probes:1,tests:1});
    const entry=follow[which];entry.used=true;
    const options=deployable(entry.problem,book);
    waiting={which,options};
    return {...waiting,live:[...live],scores,cost:book.report()};
  }
  function observe(yes){
    if(phase!=='learn'||!waiting||typeof yes!=='boolean')throw Error('Observation');
    book.debit({edges:live.length});
    live=live.filter(i=>waiting.options[i]===yes);
    if(!live.length)throw Error('Unexpected rule');
    waiting=null;
    return tryOne();
  }
  function answer(paths){
    if(phase!=='learn'||waiting)throw Error('Unfinished');
    book.start();
    book.debit({branches:live.length,edges:paths.length*live.length*6});
    const forecast=paths.map(path=>{
      const v=live.map(k=>path.includes(k));
      return v.every(e=>e===v[0])?v[0]:null;
    });
    phase='done';
    return {live:[...live],forecast,cost:book.report()};
  }
  return {start,brief,inspect,complete,learn,observe,answer};
}
