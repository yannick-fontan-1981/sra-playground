// A compartment at one edge can hold repeated symbols even when
// their interiors, colours and functions differ. Its normal defines
// one axis, independently of what any single policy sees in it.
function compartment(rows) {
  const h=rows.length,w=rows[0].length;
  const ground=rows[h-1][0];
  if(!rows[h-1].every(x=>x===ground))return;
  let top=h-1;
  while(top>=Math.floor(h*3/4)&&rows[top][0]===ground&&rows[top].at(-1)===ground)top--;
  if(top<Math.floor(h*3/4)||!rows[top].every(x=>x===rows[top][0])||
    !rows[top+1]?.every(x=>x===ground))return;
  const blocks=[];
  for(let x=0;x<w;x++){
    let low=h,high=-1;
    for(let y=top+1;y<h;y++)if(rows[y][x]!==ground){
      low=Math.min(low,y);
      high=y;
    }
    if(high<0)continue;
    const last=blocks.at(-1);
    if(last&&last.end===x){
      last.end++;
      last.low=Math.min(last.low,low);
      last.high=Math.max(last.high,high);
    }else blocks.push({start:x,end:x+1,low,high});
  }
  if(blocks.length<2)return;
  const first=blocks[0],pitch=blocks[1].start-first.start;
  const length=first.end-first.start,height=first.high-first.low+1;
  if(height*length<2||pitch>length*4)return;
  const descriptors=[];
  for(const [i,block]of blocks.entries()){
    const {start,end,low,high}=block;
    if(start!==first.start+pitch*i||end-start!==length||low!==first.low||high!==first.high)return;
    const pixels=[];
    for(let j=low;j<=high;j++)pixels.push(...rows[j].slice(start,end));
    descriptors.push(pixels.join(','));
  }
  return {ticks:descriptors,pitch,len:length,height,offset:h-first.high-1,start:first.start,
    end:w-blocks.at(-1).end,back:ground,depth:h-top-1,separator:rows[top][0]};
}

export function separatedBand(margins,previous){
  const options=[];
  for(const {local,swap,reverseY}of margins){
    const t=compartment(local);
    if(!t)continue;
    const shape=['compartment',swap,reverseY,t.pitch,t.len,t.height,t.offset,t.start,t.end,t.ticks.length].join('/');
    const band=[swap,reverseY,local.length,local[0].length,t.depth,t.separator,t.back].join('/');
    const prior=previous?.shape===shape?previous:undefined;
    let reverseX=prior?.reverseX;
    if(prior){
      const changes=t.ticks.map((v,i)=>v!==prior.ticks[i]);
      if(changes.filter(Boolean).length===1&&(changes[0]||changes.at(-1)))reverseX=changes.at(-1);
    }
    if(reverseX==null&&Math.abs(t.start-t.end)>1)reverseX=t.start>t.end;
    options.push({swap,reverseY,reverseX,shape,band,ticks:t.ticks,evidence:'separate repeated marks'});
  }
  // A second compartment may appear after a credit. Preserve the
  // previously witnessed boundary if exactly one candidate retains it.
  if(options.length===1)return options[0];
  const stable=options.filter(o=>o.band===previous?.band);
  if(stable.length===1)return {...stable[0],evidence:'preserved compartment'};
}
