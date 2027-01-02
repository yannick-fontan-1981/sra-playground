// A task receiving a residual account. The candidates describe
// resource roles. An offer is selected before its receipt is known.
// The account belongs to the episode; the induced relation does not
// leave it unless the caller explicitly stores a qualified record.
import {limits} from './bounded-enquiry.mjs';
import {deployable} from './allocation-certificate.mjs';

export function serviceInquiry(boards,book){
  if(!boards.length||boards.length>6)throw Error('Unsupported menu');
  const used=new Set();
  let survivors=boards[0].stock.map((_,i)=>i),pending,done=false;
  const choices=()=>survivors.slice();
  function ask(){
    if(pending||done)throw Error('Unmeasured service');
    const {spent}=book.report();
    if(spent.walks>=limits.walks||spent.investigations>=limits.investigations||
      used.size===boards.length||survivors.length<2){
      done=true;
      return {stop:true,live:choices(),cost:book.report()};
    }
    book.start();
    book.debit({branches:boards.length,edges:boards.length*(4*survivors.length+16)});
    const scores=boards.map(({stock,fields},i)=>{
      if(used.has(i))return -1;
      const count=survivors.filter(k=>stock[k]>0&&fields[0].includes(k)).length;
      return Math.min(count,survivors.length-count);
    });
    const which=scores.indexOf(Math.max(...scores));
    used.add(which);book.debit({investigations:1,probes:1,tests:1});
    pending=deployable(boards[which],book);
    return {which,scores,live:choices(),options:pending.slice(),cost:book.report()};
  }
  function observe(answer){
    if(!pending||typeof answer!=='boolean')throw Error('No service requested');
    book.debit({edges:survivors.length});
    survivors=survivors.filter(k=>pending[k]===answer);
    pending=null;
    if(!survivors.length)throw Error('Unexplained service');
    return ask();
  }
  function forecast(queries){
    if(!done||pending)throw Error('Still acquiring');
    book.start();book.debit({branches:survivors.length,edges:queries.length*survivors.length*6});
    const forecast=queries.map(options=>{
      const n=survivors.filter(i=>options.includes(i)).length;
      return !n?false:n===survivors.length?true:null;
    });
    return {forecast,live:choices(),cost:book.report()};
  }
  return {ask,observe,forecast};
}
