// Certificates are generated AFTER an actual call to the same finite
// search as the joint claim solver. A failed or truncated search is
// never its own proof that a new request is impossible.
import {enumerateAllocations} from './finite-allocations.mjs';

export function checkBoard({fields,stock}){
  const n=fields.length,m=stock.length;
  if(n<1||n>4||m<1||m>4||
    fields.some(a=>a.length<1||a.length>2||a.some(i=>!Number.isInteger(i)||i<0||i>=m))||
    stock.some(v=>!Number.isInteger(v)||v<0||v>n))throw Error('Bad finite problem');
}
function search({fields,stock},book){
  checkBoard({fields,stock});
  book.start();
  book.debit({walks:1,edges:2*stock.length+4*fields.length});
  const room=n=>{book.debit({edges:n});return true};
  const result=enumerateAllocations({
    fields:fields.map((permitted,i)=>({i,permitted})),
    least:new Map(),most:new Map(stock.map((v,i)=>[i,v])),
    room,step:n=>{book.debit({search:1,edges:n});return true},
    retain:()=>{book.debit({branches:1,tests:1});return true},
    limit:16
  });
  if(result.incomplete)throw Error('Incomplete search');
  return result.possible;
}
function shortage({fields,stock},book){
  // All the requests whose permitted roles are contained in S need
  // at least one distinct place in S. Record the first deficient S.
  book.start();
  for(let mask=1;mask<2**stock.length;mask++){
    book.debit({edges:3*stock.length+4*fields.length,branches:1,tests:1});
    const taken=i=>!!(mask&(1<<i));
    const jobs=fields.map((_,i)=>i).filter(i=>fields[i].every(taken));
    const cap=stock.map((v,i)=>taken(i)?v:null);
    const sum=cap.reduce((s,v)=>s+(v??0),0);
    if(jobs.length>sum)return {jobs,cap};
  }
  throw Error('Refusal without a shortage');
}
export function prove(problem,book){
  const paths=search(problem,book),path=paths[0];
  if(!path)return {yes:false,...shortage(problem,book)};
  book.debit({edges:2*path.length+problem.stock.length});
  const needs=problem.stock.map(()=>0);
  for(const k of path)needs[k]++;
  return {yes:true,path,needs};
}

// Roles and permitted alternatives are invariant within one question.
// The absence of a role from an upper bound means that it is irrelevant.
// A change of right, even with unchanged counts, requires new evidence.
export function sameRights(old,current,book){
  book.debit({edges:4*(old.fields.length+current.fields.length)+2});
  const ok=old.stock.length===current.stock.length&&old.fields.length===current.fields.length;
  return ok&&old.fields.every((a,i)=>a.length===current.fields[i].length&&
    a.every(v=>current.fields[i].includes(v)));
}
export function checkClaim(cert,stock,book,relax=false){
  book.debit({edges:3*stock.length,tests:1});
  if(cert.yes)return cert.needs.every((n,i)=>stock[i]>=n);
  if(relax)return cert.cap.reduce((s,v,i)=>s+(v===null?0:stock[i]),0)<cert.jobs.length;
  return cert.cap.every((v,i)=>v===null||stock[i]<=v);
}

// A common quantity representation. A floor needs present units.
// A ceiling needs exclusions up to the fixed maximum useful stock.
// The target must be encoded without consulting its solvability.
export function premiseUnits(cert,board,book){
  const n=board.fields.length;
  book.debit({edges:2*board.stock.length+1});
  if(cert.yes)return {need:cert.needs.slice(),available:board.stock.slice()};
  return {
    need:cert.cap.map(v=>v===null?0:n-v),
    available:board.stock.map(v=>n-v)
  };
}

// Which resources could serve the first request in at least one
// admissible allocation? Another request may bind a permitted resource.
export function deployable(problem,book){
  const paths=search(problem,book),roles=problem.stock.map(()=>false);
  for(const path of paths){
    book.debit({edges:2*path.length});
    roles[path[0]]=true;
  }
  return roles;
}
