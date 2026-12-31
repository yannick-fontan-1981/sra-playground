// A closed, data-only handover contract. No coordinates in the world,
// favoured operation, order, route or priority are expressible.
const nonneg=t=>Number.isSafeInteger(t)&&t>=0;
const palette=t=>nonneg(t)&&t<256;

export function acceptToken(t){
  if(t==null||Object.getPrototypeOf(t)!==Object.prototype||
    Object.keys(t).sort().join(',')!=='base,inks,pattern')throw Error('Only appearance can travel');
  const {pattern,base,inks}=t;
  if(!palette(base)||!Array.isArray(inks)||!inks.length||!inks.every(palette)||
    new Set(inks).size!==inks.length||typeof pattern!=='string'||pattern.length>50000)
    throw Error('Unknown signature');
  const [box,body,...extra]=pattern.split('/');
  if(extra.length||!body||!/^\d+x\d+$/.test(box))throw Error('Invalid glyph');
  const [w,h]=box.split('x').map(Number);
  if(box!==w+'x'+h)throw Error('Noncanonical extent');
  if(!w||!h||w>64||h>64)throw Error('Invalid extent');
  let previous=-1,used=0;
  for(const pair of body.split(';')){
    if(!/^\d+,\d+=\d+$/.test(pair))throw Error('Invalid sample');
    const [x,y,i]=pair.split(/[,=]/).map(Number);
    if(pair!==x+','+y+'='+i)throw Error('Noncanonical sample');
    if(x>=w||y>=h||y*w+x<=previous||!i||i>used+1)throw Error('Invalid incidence');
    used=Math.max(used,i);previous=y*w+x;
  }
  if(used!==inks.length)throw Error('Missing channel');
  return Object.freeze({base,inks:Object.freeze(inks.slice()),pattern});
}
