// Compare a change to the active link with a change of controller.
// A second projection is useful only if it changes an observable pose.
import {connected,uncouple,moveGroup,goal,pair} from './formation.mjs';
const moved=(a,b)=>a.some((v,i)=>v!==b[i]);
export function contribution(g,v,u,next){
 if(g.paired||!g.selectContact)return;
 const contacts=connected(g,v);
 if(!contacts.length)return;
 const active=contacts.map(({j,d,form})=>({load:j,side:d,form,
   engaged:!v.free?.includes(pair(v,v.turn,j))}));
 const selection=u===-v.turn-1;
 const bound=u<0&&!selection?undefined:uncouple(g,v);
 const other=selection?v:bound&&(moveGroup(g,bound,u)??bound);
 const different=!!other&&(moved(next.a,other.a)||moved(next.b,other.b));
 const proof={active,selection,changesOutcome:different&&goal(g,next)!==goal(g,other)};
 if(different){
   proof.alternative={actors:other.a,loads:other.b,terminal:goal(g,other)};
 }
 return {proof,other:different?other:undefined};
}

// The geometric position is unchanged on release. Require a change
// at the contact itself. Ignore unrelated changes in a remote gauge.
export function contactSignal(g,s,before,after){
 if(!before||!after)return;
 let differences=0;
 for(const {j}of connected(g,s)){
   const [x,y]=g.m.cells[s.b[j]].source,[a,b]=g.m.cells[s.a[s.turn]].source;
   const dx=Math.sign(a-x),dy=Math.sign(b-y),span=g.m.stride>>1;
   for(let d=1;d<=span;d++)for(let offset=1-span;offset<span;offset++){
     const i=a-d*dx+offset*dy,k=b-d*dy-offset*dx;
     if(before.rows[k]?.[i]!==after.rows[k]?.[i])differences++;
   }
 }
 return differences;
}
