// Once a tessellation explains the complete support of a variable, a
// coloured island in an enclosed hole need not change the tessellation.
// Read the entire support on the live view. Every subcell must still be
// uniform. This is a second segmentation, not a repair of missing data.
export function sampleWindow(s,t,background){
  const {a,b,scale,bbox,p}=t;
  const members=new Set(),palette=new Set(),tokens=[];
  let mass=0;
  for(let j=0;j<a*b;j++){
    const x=bbox[0]+(j%a)*scale,y=bbox[1]+Math.floor(j/a)*scale;
    const value=s.rows[y]?.[x];
    if(value==null)return;
    for(let v=y;v<y+scale;v++)for(let u=x;u<x+scale;u++)if(s.rows[v]?.[u]!==value)return;
    if(value!==background){
      const mark=s.label([x,y]);
      if(!mark)return;
      members.add(mark.i);
      palette.add(value);
      mass++;
    }
    tokens.push(value===background?-1:value);
  }
  if(!mass||mass===tokens.length)return;
  return {a,b,scale,bbox,p,tokens,mass,palette:[...palette].sort((x,y)=>x-y).join(','),
    members:[...members],identity:a+'x'+b+'/'+tokens.join(','),measured:true};
}
export function aperture(s,t){
  const {a,scale,bbox}=t;
  const blanks=new Set();
  for(const [j,k]of t.tokens.entries())if(k<0){
    const x=bbox[0]+(j%a)*scale,y=bbox[1]+Math.floor(j/a)*scale;
    blanks.add(s.rows[y]?.[x]);
  }
  if(blanks.size!==1)return;
  const [background]=blanks;
  const actual=sampleWindow(s,t,background);
  if(actual?.identity===t.identity)return {t,background};
}
