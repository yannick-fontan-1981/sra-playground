// Prism circuitry. All geometry, including controls, is on the 64 x 64 lattice.
// arcprize/ARC-AGI, arc_agi/rendering.py, COLOR_MAP (opaque sRGB).
import { route, ready, suggest } from '../humain-v2/logic.mjs';
import { campaign } from '../tableaux.mjs';

export const palette = Object.freeze([
  '#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6',
]);
export const metal = [2,1], cool = [9,10], warm = [12,11], success = [14,0];
const colors = [cool,warm];
export const gateX = [15,48], keyX = [12,51], choiceX = [22,41];
const lampX = [12,20,28,36,44,52];
const gems = [[9,10],[14,1],[12,11],[13,8],[6,7],[15,2]];
const zoomSpot = won=>won?[5,54]:[32,14];
const center = 32;
const emblems = [
  [62,99,65,65,65,99,62],
  [28,28,28,127,28,28,28],
  [8,28,62,127,62,28,8],
  [119,119,119,0,119,119,119],
];
const inks = [7,10,11,15];
const fork = [119,99,85,20,8,8,8];
const eye = [28,34,73,85,73,34,28];
const arrow = [8,12,6,127,6,12,8];
const tick = [0,1,3,70,108,56,16];
const hintIcon = [28,34,42,34,20,0,28];
const speedIcon = [0,68,102,119,102,68,0];
const resetIcon = [30,33,65,64,69,38,7];
const replayIcon = [32,48,60,62,60,48,32];
const cross = [65,34,20,8,20,34,65];

export function region(x,y,s) {
  const box = (a,b,w,h) => Math.abs(x-a)<=w && Math.abs(y-b)<=h;
  // Union of the beveled face and its one-pixel lower edge.
  const key = (a,b,w,h) => {
    const dy=Math.min(Math.abs(y-b),Math.abs(y-b-1));
    return dy<=h && Math.abs(x-a)<=w-Math.max(0,dy-h+2);
  };
  if (box(3,3,3,3)) return 'reset';
  if (box(60,3,3,3)) return 'speed';
  if (box(...zoomSpot(s.round.won),5,5)) return 'zoom';
  const n=lampX.findIndex(a=>box(a,3,3,3));
  if(n>=0 && n<s.cleared && n!==s.level) return 'board'+n;
  if(s.round.won) return key(32,53,8,6) ? 'reset' : null;
  if (box(5,54,4,4)) return s.replay?'replay':null;
  if (box(58,54,4,4)) return 'hint';
  for (const i of [0,1]) {
    if (key(keyX[i],36,6,5)) return 'probe'+i;
    if (ready(s.round) && key(choiceX[i],54,7,5)) return 'choice'+i;
  }
  return null;
}

// Explicit integer rasterization. No text, antialiasing, fonts, UI overlay or SVG.
function surface() {
  const image=Array.from({length:64},()=>Array(64).fill(5));
  function dot(x,y,c) {
    if(x>=0 && x<64 && y>=0 && y<64) image[y][x]=c;
  }
  function rect(x,y,w,h,c) {
    for(let i=0;i<h;i++) for(let j=0;j<w;j++) dot(x+j,y+i,c);
  }
  function mask(x,y,rows,c) {
    rows.forEach((bits,j)=>{
      for(let i=0; i<7; i++) if(bits & (64>>i)) dot(x-3+i,y-3+j,c);
    });
  }
  function beveled(x,y,a,b,c,k=2) {
    for(let j=-b;j<=b;j++){
      const half=a-Math.max(0,Math.abs(j)-b+k);
      rect(x-half,y+j,2*half+1,1,c);
    }
  }
  function marks(x,y,a,b,c) {
    for(const dx of [-1,1]) for(const dy of [-1,1]) {
      for(let k=0;k<3;k++) {
        dot(x+dx*(a-k),y+dy*b,c);
        dot(x+dx*a,y+dy*(b-k),c);
      }
    }
  }
  function symbol(x,y,skin,bit) {
    const id=2*skin+bit;
    mask(x,y,emblems[id],inks[id]);
    if(id===1) rect(x-3,y-1,7,3,inks[id]);
    if(id===3) {
      for (const dx of [-3,1]) for(const dy of [-3,1]) rect(x+dx,y+dy,2,1,7);
    }
  }
  function pad(x,y,a,b,pair,down=false) {
    beveled(x,y+1,a,b,pair[0]);
    beveled(x,y,a,b,pair[1]);
    beveled(x,y,a-1,b-1,down?pair[0]:5,1);
  }
  return {image,dot,rect,mask,beveled,marks,symbol,pad};
}

export function pathOf(points) {
  const path=[points[0]];
  for(const [x,y] of points.slice(1)) {
    let [a,b]=path[path.length-1];
    while (x!==a || y!==b) {
      a+=Math.sign(x-a); b+=Math.sign(y-b);
      path.push([a,b]);
    }
  }
  return path;
}
export function lead(i,side) {
  const x=gateX[side]+(i?3:-3), dest=keyX[i], bend=i?26:23;
  return pathOf([[x,20],[x,bend],[dest,bend],[dest,31]]);
}
export function delivery(side,button) {
  const a=side?61:2;
  return pathOf([[choiceX[button],49],[choiceX[button],45],[a,45],[a,14],[gateX[side],14]]);
}
function ion(p,x,y,color) {
  p.beveled(x,y,2,2,color,2);
  p.rect(x-1,y,3,1,0); p.rect(x,y-1,1,3,0);
}

// The transient arguments below describe an individual rendered receipt.
// They are never input data or commands available to the player.
export function raster(s, fx={}) {
  const p=surface(), {image,dot,rect,mask,beveled,marks,symbol,pad}=p;
  const level=campaign[s.level], r=s.round, l=r.last;
  const ask=ready(r)&&!r.won&&r.answer<2;
  const which=ask?r.answer:-1;
  const focus=fx.focus??which;
  const guided=!ask&&!r.won && (s.hint || s.level===0 || l?.repeat || l?.fault);
  const highlighted=fx.highlight??(guided?suggest(level,r):null);
  const teaching=s.level===0;
  const resting=!fx.busy;
  const stateColor=fx.wrong?8:11;

  // Level lights are also the replay selectors for earlier boards.
  mask(3,3,resetIcon,2); mask(60,3,speedIcon,s.fast?11:3);
  rect(10,3,45,1,4);
  lampX.forEach((x,n)=>{
    const [base,glint]=gems[n];
    if(s.level===n && !r.won) {
      beveled(x,3,3,3,0,2); beveled(x,3,2,2,5,1);
    } else if(n<s.cleared) {
      beveled(x,3,2,2,base,1);
      rect(x-1,6,3,1,14);
    }
    rect(x-1,2,3,3,base);
    rect(x-1,2,3,1,glint);
    if(n<s.cleared) dot(x-1,3,0);
  });

  // A gesture on this icon changes only the viewing scale.
  const [zx,zy]=zoomSpot(r.won);
  beveled(zx,zy,5,5,3); beveled(zx,zy,4,4,4);
  marks(zx,zy,3,3,0);
  for(const dx of [-1,1]) for(const dy of [-1,1]) dot(zx+2*dx,zy+2*dy,1);

  if (r.won) {
    // Six faceted lights above a trophy. The lower key starts a new run.
    for(const [x,y] of [[7,16],[53,22],[12,34],[46,11],[56,39],[19,10]]) {
      rect(x-1,y,3,1,10); rect(x,y-1,1,3,10); dot(x,y,0);
    }
    for(const x of [16,40]){
      beveled(x+4,24,5,6,12,2); beveled(x+4,24,3,4,5,1);
    }
    rect(29,30,7,10,12); rect(30,32,3,9,11);
    for(let j=0;j<18;j++) {
      const w=11-Math.floor(Math.max(0,j-6)*.75);
      rect(32-w,16+j,2*w+1,1,12);
      rect(32-w,16+j,2*w-2,1,11);
      if(j<10) rect(24,16+j,2,1,0);
    }
    rect(19,14,27,3,11);rect(20,14,24,1,0);
    mask(32,23,tick,5);
    beveled(32,40,9,2,11,1); rect(21,42,23,2,12);
    pad(32,53,8,6,success);mask(32,53,resetIcon,0);
    return image;
  }

  // A single gold return rail links both answer keys to the selected shutter.
  if(ask && !fx.hideChoices) {
    for(const i of [0,1]) for (const [x,y] of delivery(which,i)) dot(x,y,stateColor);
    const x=which?61:2;
    for(let j=0;j<3;j++) {
      dot(x-j,27+j,stateColor); dot(x+j,27+j,stateColor);
      dot(x-j,35+j,stateColor); dot(x+j,35+j,stateColor);
    }
    mask(which?59:4,14,which?[8,24,48,127,48,24,8]:arrow,stateColor);
  }
  const routes=[0,1].map(i=>lead(i,route(level,r,i)));
  for (const i of [1,0]) {
    const path=routes[i], pair=colors[i];
    const skip=fx.unplug?.[i]??0;
    const wire=path.slice(skip);
    for(const [x,y] of wire) rect(x-1,y-1,3,3,5);
    for(const [x,y] of wire) {
      dot(x+1,y,pair[0]);
      dot(x,y,fx.hot===i?0:pair[1]);
    }
    if(skip && wire.length) ion(p,...wire[0],pair[1]);
    const a=keyX[i];
    for(let j=0;j<3;j++) dot(a+(i?-1:1)*(8+2*j),36,pair[0]);
  }

  // Two shutters. A green stud records a reliable reading without copying it.
  for(const i of [0,1]) {
    const x=gateX[i], active=focus===i, seen=r.seen[i]!==null, fixed=i<r.answer;
    const rim=active?(ask?stateColor:0):fixed?14:seen?14:2;
    beveled(x,14,7,5,rim); beveled(x,14,6,4,5,1);
    if(fx.expose===i && fx.sample!==null) symbol(x,14,level.skin,fx.sample);
    else if(fx.wrong && active) mask(x,14,cross,8);
    else if(fixed) mask(x,14,tick,14);
    else if(active && ask) {
      marks(x,14,4,3,stateColor);
      if(fx.place!==undefined) symbol(x,14,level.skin,fx.place);
    } else {
      for(let k=-4;k<=4;k+=2) rect(x+k,12,1,5,seen?4:3);
      rect(x-2,13,5,3,5);
      rect(x-1,14,3,1,seen?14:2);
    }
    if(active || (s.hint && highlighted!=null && route(level,r,highlighted)===i))
      marks(x,14,9,6,active?rim:11);
    for(const j of [0,1]) {
      const port=x+(j?3:-3);
      rect(port-1,19,3,2,5);
      rect(port-1,19,3,1,route(level,r,j)===i && !fx.unplug?.[j]?colors[j][1]:3);
    }
  }
  for(const i of [0,1]) {
    const x=keyX[i], selected=fx.press===i;
    pad(x,36,6,5,colors[i],selected);
    mask(x,36,i===level.fork?fork:eye,selected?0:colors[i][1]);
    if((resting || s.hint) && highlighted===i) marks(x,36,8,7,0);
  }

  // The only readout. A fault may show consecutive samples, never a pair.
  beveled(center,36,7,7,3,4); beveled(center,36,6,6,2,3);
  beveled(center,36,5,5,5,3);
  const sample=fx.clear?null:fx.signal!==undefined?fx.signal:l?.fault||l?.value;
  const from=fx.from??l?.side;
  if (sample===0 || sample===1) {
    symbol(center,36,level.skin,sample);
    if(from===0 || from===1) {
      const d=from?1:-1;
      for(let k=0;k<3;k++) rect(center+d*(10-k),36-k,1,1+2*k,0);
    }
  } else if(sample==='repair') {
    for(let k=-3;k<=3;k+=3) for(let j=-3;j<=3;j++) {
      if(Math.abs(k-j)<=3) dot(center+j,36+k-j,12);
    }
  } else if(sample==='conflict') {
    mask(center,36,[65,34,20,8,20,34,65],8);
    rect(center-3,36,7,1,12);
  }
  if(fx.reward) {
    beveled(center,36,5,5,5,3);
    mask(center,36,tick,14);
  }
  if(fx.wrong) {
    beveled(center,36,5,5,5,3);
    mask(center,36,cross,8);
  }
  // Quiet utility controls have a separate visual weight from the main keys.
  const replayInk=s.replay?1:3;
  for(const [x,icon,c] of [[5,replayIcon,replayInk],[58,hintIcon,s.hint?11:1]]) {
    beveled(x,54,4,4,4,1); mask(x,54,icon,c);
  }
  for(const i of [0,1]) {
    const x=choiceX[i];
    if(ask && !fx.hideChoices) {
      pad(x,54,7,5,fx.wrong && fx.choice===i?[13,8]:[12,11],fx.choice===i);
      symbol(x,54,level.skin,i);
    } else {
      beveled(x,54,7,5,4); beveled(x,54,6,4,5);
      for(let z=-4;z<=3;z+=3) for(let j=0;j<4;j++) dot(x+z+j,56-j,4);
    }
  }
  if(s.hint && ask && resting) {
    const k=level.mode==='clear'?(route(level,r,0)===which?0:1):1-level.fork;
    marks(keyX[k],36,8,7,0);
  }
  if(resting && teaching && !l && !ask) {
    const x=keyX[level.fork];
    rect(x-1,23,3,3,0); rect(x-2,26,5,1,0); rect(x-1,27,3,1,0); dot(x,28,0);
  }
  if(fx.dot) ion(p,...fx.dot,fx.color??11);
  if(fx.spark!==undefined) {
    for (const x of gateX) for(const [dx,dy] of [[1,-1],[-1,-1],[-1,1],[1,1]]) {
      const n=fx.spark;
      dot(x+(8+n)*dx,14+(4+n)*dy,n%2?11:14);
      dot(x+(7+n)*dx,14+5*dy,0);
    }
  }
  return image;
}
