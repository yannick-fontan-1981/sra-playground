// Keep signed warrants and their scope separate. Only permitted
// role inventories with a matching demand contract can be inspected.
import {warrantTest} from './role-conservation.mjs';
import {account} from './bounded-enquiry.mjs';
import {prove,sameRights,checkClaim,premiseUnits} from './allocation-certificate.mjs';
import {serviceInquiry} from './evidence-agenda.mjs';

export function verifyScope(memory,control={},book=account()){
  let source,certificates,claims,reuse,inquiry,phase=0;
  function start(boards){
    if(phase||!boards.length||boards.length>4)throw Error('Unsupported proof set');
    source=boards;certificates=boards.map(p=>prove(p,book));
    claims=certificates.map((v,i)=>premiseUnits(v,boards[i],book).need);
    phase=1;
    return {prior:certificates,warrants:claims,cost:book.report()};
  }
  function brief(packets){
    if(phase!==1||packets.length!==source.length)throw Error('No matching warrants');
    const forecasts=packets.map((t,i)=>{
      const {yes}=certificates[i],old=source[i];
      if(!sameRights(old,{...old,fields:t.rights},book))return {granted:false,reason:'authority'};
      return warrantTest(t,claims[i],yes,book,memory,control);
    });
    const ids=packets.map((_,i)=>i);
    const proposed=ids.filter(i=>forecasts[i].granted);
    reuse=ids.map(i=>!control.withdraw&&forecasts[i].granted);
    phase=2;
    return {type:'decide',forecasts,proposed,open:ids.filter(i=>!reuse[i]),cost:book.report()};
  }
  function complete(boards){
    if(phase!==2||boards.length!==reuse.filter(t=>!t).length)throw Error('Unpaired review');
    let next=0;
    const decisions=source.map((old,i)=>{
      const prior=certificates[i];
      if(reuse[i])return {reuse:true,proof:prior,verified:null};
      const board=boards[next++];
      const verified=sameRights(old,board,book)&&checkClaim(prior,board.stock,book);
      const proof=prove(board,book);
      return {reuse:false,verified,proof};
    });
    phase=3;
    return {decisions,cost:book.report()};
  }
  function learn(offers){
    if(phase!==3)throw Error('Inquiry before settlement');
    inquiry=serviceInquiry(offers,book);phase=4;
    return inquiry.ask();
  }
  function observe(answer){
    if(phase!==4)throw Error('No query');
    return inquiry.observe(answer);
  }
  function answer(exams){
    if(phase!==4)throw Error('No forecast');
    phase=5;
    return inquiry.forecast(exams);
  }
  return {start,brief,complete,learn,observe,answer};
}
