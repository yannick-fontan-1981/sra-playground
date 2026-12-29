// Two orders of the SAME two interventions can form a controlled
// experiment at little extra cost. Simulate both orders and the entire
// return, then check the two intermediate states as well as the endpoints.
// Equality applies only to the selected observable representation.
export function rectangle({start,left,right,advance,reverse,key,remaining=Infinity,reserve=0}){
  if(!left.length||!right.length||reserve<0||2*(left.length+right.length)+reserve>remaining)return;
  const run=(initial,program)=>{
    const steps=[];
    let state=initial;
    for(const command of program){
      const next=advance(state,command);
      if(next==null)return;
      steps.push({command,state:next});
      state=next;
    }
    return {state,steps};
  };
  const a=run(start,left),b=run(start,right);
  if(!a||!b)return;
  const ab=run(a.state,right),ba=run(b.state,left);
  if(!ab||!ba||key(ab.state)!==key(ba.state))return;
  const corners=[start,a.state,ab.state,b.state];
  if(new Set(corners.map(key)).size!==4)return;
  const undo=xs=>xs.slice().reverse().map(reverse);
  const x=undo(left),y=undo(right);
  if(x.some(t=>t==null)||y.some(t=>t==null))return;
  const d=run(ab.state,x);
  if(!d||key(d.state)!==key(b.state))return;
  const e=run(d.state,y);
  if(!e||key(e.state)!==key(start))return;
  const path=[...a.steps,...ab.steps,...d.steps,...e.steps];
  const outward=a.steps.length+ab.steps.length;
  return {corners,path,outward,cost:path.length};
}
