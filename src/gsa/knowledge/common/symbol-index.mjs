// Necessary geometry, shared with the measurement layer. A passing
// index admits the complete reader. It does not propose an interpretation.
import {frames} from '../../factors/lattice.mjs';

function windows(scene,tally){
  // Same population and lattice extraction as layouts(). Do not read a
  // single interior until a lattice has room for two separate witnesses.
  const fresh=!scene.frames;
  const spaces=frames(scene);
  // Periods use at most three spacings on each of two axes and examine
  // at most nine pairs per component. Account cached hits separately.
  if(fresh)tally.work+=11*scene.objects.length;
  for(const {members,size}of spaces){
    tally.work++;
    const n=scene.cells.get(size.join()).length;
    if(members.length>=4&&members.length<=128&&n>=members.length+2&&n<=160&&
      size.every(d=>d>2))return true;
  }
  return false;
}
function bridges(scene,tally){
  // A connector must be repeated in form and hue. Its neighbours
  // include two distinct carriers on opposite sides in the same band.
  // Extra neighbours do not disqualify a candidate. Full recognition
  // can subsequently reject them through the frame and ink tests.
  const seen=[new Set(),new Set()];
  for(const t of scene.objects){
    tally.work++;
    if(t.copies<2||t.neighbors.size<2)continue;
    const sides=[0,0];
    for(const j of t.neighbors){
      tally.work++;
      const u=scene.all[j];
      if(!u||u.a<=2||u.b<=2||u.rectangular)continue;
      if(u.y<=t.y&&t.s<=u.s)
        sides[0]|=u.r<t.x?1:u.x>t.r?2:0;
      if(u.x<=t.x&&t.r<=u.r)
        sides[1]|=u.s<t.y?1:u.y>t.s?2:0;
    }
    for(const axis of [0,1])if(sides[axis]===3){
      if(seen[axis].has(t.kind))return true;
      seen[axis].add(t.kind);
    }
  }
  return false;
}
export function indexed(scene,menu,cost,options={}){
  const tally={work:0};
  const spans=menu.includes(6)&&(options.openLattice||windows(scene,tally));
  const links=!spans&&[1,2,3,4].every(i=>menu.includes(i))&&
    (options.openBridge||bridges(scene,tally));
  if(!cost.assess(0,tally.work))return {admit:false,reason:'index-budget',...tally};
  return {admit:!!(spans||links),reason:spans?'lattice':links?'bridge':'no-site',...tally};
}