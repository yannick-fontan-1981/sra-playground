// A fixed mark separating two extents can refer to a sign elsewhere.
// Isolate a reversible adjustment and verify that the sign and reference
// persist before combining a pointing gesture with that new setting.

export function* scales(s,menu){
 for(const axis of [0,1]){
   const plus=axis?2:4;
   if(!menu.includes(plus)||!menu.includes(plus-1))continue;
   const along=t=>axis?t.b:t.a,across=t=>axis?t.a:t.b;
   const start=t=>axis?t.y:t.x,stop=t=>axis?t.s:t.r,cross=t=>axis?t.x:t.y;
   const bands=s.objects.filter(t=>t.rectangular&&t.container&&along(t)>4*across(t));
   for(const a of bands)for(const b of bands){
     if(a.container!==b.container||a.color===b.color||cross(a)!==cross(b)||
        across(a)!==across(b)||start(b)<=stop(a)+1)continue;
     const line=i=>axis?[cross(a),i]:[i,cross(a)];
     const mark=s.label(line(stop(a)+1));
     if(!mark?.rectangular||!mark.bounded||stop(mark)+1!==start(b)||
         across(mark)<=across(a)||along(mark)>across(mark))continue;
     const area=t=>s.inks.get(t.color).reduce((n,p)=>n+p.area,0)-t.area;
     if(area(a)===area(b))continue;
     const fill=area(a)<area(b)?a:b;
     const direction=fill===a?plus:plus-1;
     const points=[];
     for(let i=start(a);i<=stop(b);i++)if(i<=stop(a)||i>=start(b))points.push(line(i));
     if(fill===b)points.reverse();
     const other=fill===a?b:a;
     const measure=t=>{
       let value=0,closed=false;
       if(t.label(mark.point)?.color!==mark.color)return;
       for(const p of points){
         const ink=t.label(p)?.color;
         if(ink===other.color)closed=true;
         else if(ink===fill.color&&!closed)value++;
         else return;
       }
       return value;
     };
     yield {measure,points,direction,mark,field:a.container};
   }
 }
}
export function calibration(s,menu){
 if(!menu.includes(6))return;
 const pairs=[];
 for(const scale of scales(s,menu)){
   const {mark,field}=scale;
   const remote=s.inks.get(mark.color).filter(q=>q.outer&&q.container!==field&&q.area>mark.area&&
      q.a>1&&q.b>1&&s.label(q.p)===q);
   if(remote.length!==1)continue;
   const cue=remote[0];
   const intact=n=>n.label(cue.p)?.signature===cue.signature;
   const value=scale.measure(s);
   if(value>0&&value<scale.points.length)pairs.push({scale,cue,intact,value});
 }
 if(pairs.length===1)return pairs[0];
}

export class Calibration{
 constructor(){this.boundary()}
 boundary(){this.attempted=false;this.gauge=undefined;this.response=undefined}
 propose(s,menu,left){
   if(!this.attempted){
     this.attempted=true;
     if(left>=2)this.gauge=calibration(s,menu);
   }
   const t=this.gauge;
   if(!t||!t.intact(s))return;
   const {scale:g,cue,value}=t;
   const phase=this.response?'intervention':'contrast';
   if(this.response&&g.measure(s)!==this.response.after)return;
   const command=this.response?{d:6,p:cue.point}:{d:g.direction};
   if(!menu.includes(command.d))return;
   const proof={law:'calibration',phase,setting:value,span:g.points.length,
     reference:g.mark.p,sign:cue.point,observed:this.response};
   return {command,proof,utility:1+Math.log2(1+g.points.length/g.mark.area)};
 }
 effect(n,test){
   const t=this.gauge;
   if(!t||!n)return false;
   if(test.proof.phase==='contrast')return t.intact(n)&&t.scale.measure(n)>t.value;
   return !t.intact(n);
 }
 observe(s,n,c,credit,test,film){
   const t=this.gauge;
   if(!t)return;
   this.gauge=undefined;
   if(!test)return;
   if(credit)return {ok:true,credit};
   if(!n)return {ok:false};
   if(test.proof.phase==='contrast'){
     const after=t.scale.measure(n);
     if(!(after>t.value)||!t.intact(n))return {ok:false,after};
     this.gauge=t;
     this.response={after,change:after-t.value};
     return {ok:true,...this.response};
   }
   return {ok:!t.intact(n),frames:film?.length,after:t.scale.measure(n)};
 }
}
