// Primitive equality tests over a public intervention. All features
// are local to a comparison. Only a property *index* can be retained.
const sides=['face','pigment','support','point'];
const forms=['head','end','distinct','bag','order'];
export const language=['length',...sides.flatMap(s=>forms.map(f=>s+'.'+f))];
export const clues=['multiple-sockets','multiple-frames','wide'];
export const scope=({sockets,frames,width})=>
  Number(sockets>1)+2*Number(frames>1)+4*Number(width>1);
const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<=65535;
export const key=w=>w.join('/');

export function stimulus(scene,word,book){
  if(!word.length||word.length>8||!word.every(k=>integer(k)&&k<scene.pads.length))
    throw Error('Invalid pulse envelope');
  book.debit({edges:word.length*(4+9*sides.length)+sides.length*6});
  const terms=[word.length];
  for(const k of sides){
    const s=word.map(i=>scene.pads[i][k]);
    if(!s.every(integer))throw Error('Invalid visible trait');
    terms.push(s[0],s.at(-1),new Set(s).size,key(s.toSorted((a,b)=>a-b)),key(s));
  }
  return terms;
}
export function discrepancy(before,after,book){
  if(before.length!==language.length||after.length!==language.length)
    throw Error('Missing description');
  book.debit({edges:language.length});
  let mask=0;
  for(let i=0;i<language.length;i++)if(before[i]!==after[i])mask|=1<<i;
  return mask;
}
export const nameMask=mask=>language.filter((_,i)=>mask&(1<<i));

export function describeScene(scene,book){
  const {pads,example,rack,outputs}=scene;
  if(!Array.isArray(outputs)||!outputs.length||outputs.length>2||
    !Array.isArray(rack)||rack.length<2||rack.length>8||
    !Array.isArray(pads)||pads.length<2||pads.length>16)
    throw Error('Unbounded scene');
  book.debit({edges:pads.length*4+outputs.length*6+rack.length*3});
  const baseline=stimulus(scene,example,book);
  const compare=word=>discrepancy(baseline,stimulus(scene,word,book),book);
  const requirements=outputs.map(scope);
  const alternatives=rack.map(compare);
  return {requirements,alternatives,compare};
}

// An intervention is synthesized, not selected from a table of
// contrasts. Use only publicly operable pads. Exclude every candidate
// for the final act; a returned effect is not its own exam.
export function interventions(scene,description,tried,book){
  const {pads,example:w,rack}=scene,n=w.length;
  book.debit({edges:8*(rack.length+tried.length+2)});
  const seen=new Set([w,...rack,...tried].map(key));
  const used=new Set(),options=[];
  const ceiling=Math.min(10,Math.floor((32-book.report().branches)/(1+2*scene.outputs.length)));
  function add(word){
    if(!word.length||word.length>8||options.length>=ceiling)return;
    book.debit({edges:2*word.length+3});
    const entry=key(word);
    if(seen.has(entry))return;
    seen.add(entry);
    const d=description.compare(word);
    if(used.has(d))return;
    book.debit({branches:1,edges:2});
    used.add(d);options.push({word,d});
  }
  add(w.slice(1));add(w.slice(0,-1));add(w.toReversed());
  if(n<8)add([...w,w.at(-1)]);
  for(let i=0;i+1<n;i++)add(w.toSpliced(i,2,w[i+1],w[i]));
  for(let v=0;v<pads.length&&options.length<ceiling;v++){
    for(const j of new Set([0,n-1,Math.floor(n/2)])){
      if(w[j]!==v)add(w.toSpliced(j,1,v));
    }
  }
  return options;
}
