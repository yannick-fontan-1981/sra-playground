// Transport a justification, never its old command. An item consists
// of public component measurements in a local reference frame. The
// caller supplies no list of relevant fields and no correspondence
// across lineages. Fragment boundaries need not survive.
export const freshProof=()=>({version:1,projection:null,confirmations:0});
const validForm=p=>p&&Object.keys(p).sort().join('/')==='axes/test'&&
  ['same','includes','represented'].includes(p.test)&&Array.isArray(p.axes)&&
  p.axes.length<=3&&p.axes.every((v,i)=>Number.isSafeInteger(v)&&v>=0&&v<3&&(!i||v>p.axes[i-1]));
export function validateProof(m){
  if(!m||Object.keys(m).sort().join('/')!=='confirmations/projection/version'||
    m.version!==1||!Number.isSafeInteger(m.confirmations)||m.confirmations<0||
    m.confirmations>64||(m.projection===null?m.confirmations!==0:
      !validForm(m.projection)||m.confirmations<2))throw Error('Unverified projection');
  return m;
}

export function terms(bill){
  const forms=[];
  for(let bits=0;bits<8;bits++){
    const axes=[0,1,2].filter(i=>bits&(1<<i));
    for(const test of ['same','includes','represented'])
      forms.push({axes,test});
  }
  bill.debit({branches:forms.length,edges:forms.length*4});
  return forms;
}
function chart(data,bill,absolute){
  if(!data||!Array.isArray(data.parts)||data.parts.length>48||
     data.parts.some(p=>!Array.isArray(p)||p.length>48)||!Array.isArray(data.landmarks)||
     data.landmarks.length!==3)throw Error('Incomplete display');
  const locations=data.parts.flat();
  if(locations.length>48)throw Error('Oversized display');
  bill.debit({edges:data.parts.length+locations.length*10+6});
  const axes=data.landmarks.map((p,i)=>{
    if(absolute)return [0,1];
    if(!p||!p.every(Number.isSafeInteger)||p.length!==2||p[0]===p[1])return null;
    return [p[0],p[1]-p[0]];
  });
  const tokens=locations.map(r=>{
    if(!Array.isArray(r)||r.length!==axes.length)throw Error('Bad component');
    return axes.map((p,i)=>{
      if(!p||!Number.isSafeInteger(r[i]))return null;
      const v=(r[i]-p[0])/p[1];
      return Number.isSafeInteger(v)?v:null;
    });
  });
  return {tokens,axes};
}

export function describe(sample,bill,control={}){
  const a=chart(sample.before,bill,control.absolute);
  const b=chart(sample.now,bill,control.absolute);
  return {a,b};
}
function project(data,axes){
  const counts=new Map();
  for(const row of data.tokens){
    const key=axes.map(j=>row[j]);
    if(key.includes(null))return;
    const id=key.join('.');
    counts.set(id,1+(counts.get(id)??0));
  }
  return counts;
}
export function support(form,{a,b},bill){
  const {test,axes}=form;
  bill.debit({tests:1,edges:(a.tokens.length+b.tokens.length)*(axes.length+4)+2});
  const need=project(a,axes),hold=project(b,axes);
  if(!need||!hold||!need.size)return null;
  for(const [k,n]of need)if((hold.get(k)??0)<(test==='represented'?1:n))return false;
  return test!=='same'||a.tokens.length===b.tokens.length;
}
export function ballot(forms,example,bill,control={}){
  const prepared=describe(example,bill,control);
  return forms.map(f=>support(f,prepared,bill));
}
export function score(votes){
  let yes=0,no=0;
  for(const v of votes){if(v===true)yes++;if(v===false)no++}
  return {yes,no,missing:votes.length-yes-no,split:Math.min(yes,no)};
}
export function restrict(forms,votes,same){
  if(typeof same!=='boolean'||votes.length!==forms.length)throw Error('Unpaired contact');
  return forms.filter((t,i)=>votes[i]===null||votes[i]===same);
}
export function decide(votes){
  const {yes,no,missing}=score(votes);
  if(missing||yes===no)return null;
  return yes>no;
}
export function translate(forms,memory,control={}){
  const f=validateProof(memory).projection;
  if(!f||control.cold)return forms;
  // Do not carry literal axis numbers into another domain.
  return forms.filter(t=>(control.generic||t.test===f.test)&&(control.anyDimension|| (control.literal?
    String(t.axes)===String(f.axes):t.axes.length===f.axes.length)));
}

// The answer to a test is observed only after its selection. This
// primitive also prices a shadow consultation when influence is withheld.
export function investigate(forms,offers,bill,control={}){
  if(!offers.length||offers.length>6||!forms.length)return;
  bill.debit({branches:offers.length,edges:offers.length*forms.length*3});
  const candidates=offers.map((t,index)=>{
    const values=ballot(forms,t,bill,control);
    return {index,values,...score(values)};
  });
  const best=control.first?candidates[0]:candidates.reduce((x,y)=>y.split>x.split?y:x);
  return {which:best.index,values:best.values,
    comparison:candidates.map(t=>[t.yes,t.no,t.missing])};
}
