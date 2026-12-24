// Compare a measured step with a previous law in the same basis.
// A vanishing displacement answers the question of motion only. It
// cannot provide a counterexample to the direction of a moving track.
const norm=([x,y])=>x*x+y*y;
const vector=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite);
export function motionAspects(prior,actual){
  if(!vector(prior)||!norm(prior))throw Error('Missing displacement model');
  if(actual==null)return {matches:null,motion:null,heading:null,extent:null};
  if(!vector(actual))throw Error('Unmeasured displacement');
  if(!norm(actual))return {matches:false,motion:false,heading:null,extent:null};
  const [x,y]=prior,[u,v]=actual;
  const heading=x*v!==y*u?'divergent':x*u+y*v>0?'same':'reverse';
  const difference=norm(actual)-norm(prior);
  const extent=difference===0?'equal':difference<0?'shorter':'longer';
  return {matches:heading==='same'&&extent==='equal',motion:true,heading,extent};
}
export function motionKind(aspects){
  if(aspects.motion===null)return 'unknown';
  if(!aspects.motion)return 'still';
  if(aspects.heading!=='same')return aspects.heading;
  return aspects.extent;
}
