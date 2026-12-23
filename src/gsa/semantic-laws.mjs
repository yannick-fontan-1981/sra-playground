// Falsifiable *possibilities*. Their availability does not establish that
// an instance is present. Scene binding + an action-level prediction follow.
export const laws={
  linkedChange:['actuator → remote field','local recolouring','a local and a distant footprint both distinguish the target'],
  retained:['stored intermediate state','overwrite','part of A survives B but is absent under B alone'],
  pointContrast:['addressable locus','interchangeable sites','another click gives a different successor'],
  directed:['transport along commanded axis','undirected animation','loss and gain of a conserved ink align with the command'],
  sharedMovement:['common drive','single focus','at least two inks move independently along the same axis'],
  ordered:['conditional response','independent writes','B changes previously untouched sites only after A'],
  commandContrast:['selective command','shared clock','a different control gives a different successor']
};
export function distill(profiles){
  return Object.fromEntries(Object.keys(laws).map(k=>{
    const evidence=profiles.map(p=>p[k]).filter(Boolean);
    const donors=evidence.filter(v=>v.yes>=3&&v.levels>=2&&v.yes/v.tests>=.05).length;
    const sum=f=>evidence.reduce((a,p)=>a+p[f],0);
    return [k,{admitted:donors>=2,donors,yes:sum('yes'),tests:sum('tests')}];
  }));
}

// No identity, colour code, action number, coordinate or direction as a key.
// Learn whether an intervention is informative given palette complexity,
// locality, action modality and whether its addressed region seems exceptional.
export function context(pixels,id,data){
  const count=new Map();
  for(const c of pixels)count.set(c,(count.get(c)??0)+1);
  const mode=id===6?'point':id<5?'axis':'other';
  const band=count.size<=4?'few':count.size<=8?'some':'many';
  let locality='any';
  if(mode==='point'&&data){
    const {x,y}=data,p=x+y*64;
    const uniform=[-64,64,-1,1].every(d=>pixels[p+d]===pixels[p]);
    locality=(count.get(pixels[p])<pixels.length/10?'rare':'bulk')+(uniform?'Inside':'Edge');
  }
  return [mode,mode+'/'+band,mode+'/'+band+'/'+locality];
}
export function anticipate(prior,keys,law){
  let rate=.5;
  for(const key of keys){
    const v=prior.contexts?.[key]?.[law];
    if(v&&v.games>=2)rate=(v.yes+12*rate)/(v.tests+12);
  }
  return rate;
}
export function poolContexts(tables){
  const result={};
  for(const table of tables)for(const [context,h] of Object.entries(table)){
    const r=result[context]??={};
    for(const [k,p] of Object.entries(h)){
      const v=r[k]??={games:0,yes:0,tests:0};
      v.games++;v.yes+=p.yes;v.tests+=p.tests;
    }
  }
  return result;
}
