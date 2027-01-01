import {generation} from './generation.mjs';
import {answerQuestion,verifyPath} from './question-methods.mjs';
import {contains} from '../../factors/scene.mjs';

// A thin aligned display might instead be a perfectly useful panel of
// controls. Keep the positive alternative and a concrete refutation.
function series(scene,t,g){
  const group=scene.cells.get([t.a,t.b].join())??[];
  if(group.length<3||!g.spend('comparisons',group.length*2))return;
  const rows=group.filter(k=>k.p[1]===t.p[1]),cols=group.filter(k=>k.p[0]===t.p[0]);
  const axis=Number(cols.length>rows.length);
  const line=axis?cols:rows;
  if(line.length<3||!g.spend('inspected',line.length*(2+Math.ceil(Math.log2(line.length)))))return;
  const order=line.map(k=>k.p[axis]).sort((a,b)=>a-b);
  const span=order.at(-1)-order[0];
  const spacing=order.slice(1).every((n,i)=>n-order[i]===order[1]-order[0]);
  const width=axis?t.a:t.b,size=axis?scene.w:scene.h;
  const band=t.p[1-axis];
  const clearance=Math.min(band,size-1-band);
  return {axis,band,width,margin:clearance,number:line.length,spacing,
    span,range:[order[0],order.at(-1)],thin:width*2<span,extent:size,
    periphery:clearance<=width,repeat:t.copies>=3};
}
function members(scene,box,g){
  if(!g.spend('comparisons',scene.objects.length))return [];
  return scene.objects.filter(t=>contains(box,t.p));
}
const cover=(x,y,h)=>[x-((h-1)>>1),y-((h-1)>>1),x+(h>>1),y+(h>>1)];
function describe(scene,item,g){
  const available=item.point?[scene.label(item.point)]:members(scene,item.box,g);
  let best;
  for(const t of available){
    if(!t?.bounded)continue;
    const l=series(scene,t,g);
    if(!l)continue;
    const centrality=Math.min(l.margin,l.extent-l.margin);
    if(!best||l.number>best.number||l.number===best.number&&centrality<best.margin)
      best={...l,at:t.p};
  }
  return best;
}
export function formation(scene,list,remaining,cost,options,h,room){
  const g=generation(cost,'contrast-of-roles');
  const stop=reason=>({stop:reason,work:g.stats});
  if(remaining<2||list.length<2)return stop('no-choice-after-reading');
  if(!g.spend('inspected',list.length))return stop('capacity');
  const lines=list.map(t=>describe(scene,t,g));
  if(g.stats.cuts.length)return stop('capacity');
  if(!g.spend('comparisons',list.length*list.length))return stop('capacity');
  // Consider the most supported ambiguity. Equal explanations are not
  // independent evidence. No claim is made about unexamined classes.
  const classes=new Map();
  for(const [i,l]of lines.entries())if(l){
    const id=[l.axis,l.band,l.width].join('/');
    if(!classes.has(id))classes.set(id,{line:l,subjects:[]});
    classes.get(id).subjects.push(i);
  }
  if(!classes.size)return stop('no-observed-regularity');
  g.held(lines.length+classes.size);
  const bundles=[...classes.entries()].sort(([a,u],[b,v])=>
    Number(v.line.spacing)-Number(u.line.spacing)||
    v.line.number-u.line.number||a.localeCompare(b));
  const signature=l=>[l.spacing,l.repeat,l.periphery,l.thin,l.margin*6<l.extent].join('/');
  const [subject,{line}]=bundles[0];
  const grouped=options.largest?[bundles[0]]:bundles.filter(([,r])=>
    signature(r.line)===signature(line));
  const subjects=grouped.flatMap(([,v])=>v.subjects);
  if(subjects.length===list.length)return stop('same-outcome');
  const known=['different-cohort'];
  if(h?.outcome==='stationary'&&h.point&&subjects.some(i=>
    list[i].box&&contains(list[i].box,h.point)))known.push('previous-refusal');
  const expectation=options.expect&&line.number>=3&&line.thin;
  if(expectation){
    known.push('parallel');
    if(line.spacing)known.push('spacing');
    if(line.repeat)known.push('repeat');
    if(line.periphery)known.push('periphery');
    if(line.thin)known.push('thin');
    if(line.margin*6<line.extent)known.push('outside');
    if(!options.decompose&&line.spacing&&line.repeat&&line.periphery)known.push('independent-contrast');
  }
  const question={subject,relation:'separable',known,remaining,origin:expectation?'visible-regularity':'ordinary',
    hypotheses:['reporting-a-condition','several-equivalent-controls','decoration'],
    issue:'effect-of-addressing-a-member',resource:'preserve-a-remaining-operation',
    divergent:['independent-operation','reference-only'],returnIf:'no-supported-alternative'};
  const receipt={work:g.stats,version:1,line,subjects,origins:grouped.map(([id])=>id),unexamined:classes.size-grouped.length,question};
  if(!g.spend('formed',1,1))return stop('question-budget');
  if(cost.available<3)return {...receipt,stop:'preserve-choice'};
  const old=room?.prior;
  const answer=old&&verifyPath(question,old,cost,room.keep)||answerQuestion(question,cost,options,room?.keep);
  if(room&&answer.permission&&answer.way==='joined'&&answer.path?.length)
    room.next={relation:question.relation,subject:question.subject,path:answer.path.slice()};
  const emphasis=!!(options.constant?line.periphery:answer.permission);
  return {...receipt,answer,emphasis,
    prediction:{for:subjects,expected:'no-local-effect',rival:'measurable-change',
      scope:'only-at-current-address',delay:1,price:1,uncertain:'input-or-indicator'}};
}

export function studyRoles(built,state,remaining,cost,room){
  const source=state.available.get('response'),opts=source?.options;
  if(!opts?.reason||source.law?.matrix||source.law?.layers||source.law?.mode==='touch'||built.offers.length<2)return;
  const routes=!!source.law;
  if(routes&&source.law.route?.commands.length)return;
  const list=[];
  for(const p of built.offers){
    if(routes){
      const point=p.uses.destination;
      list.push({box:cover(...point,source.law.pitch)});
    }else{
      const c=p.steps[0];
      if(!c.p)return;
      const t=source.report.sites[p.contrast.sites[0]];
      if(!t)return;
      list.push({point:c.p,box:t.box});
    }
  }
  const r=formation(state.scene,list,remaining,cost,opts,source.history,room);
  if(room)room.prior=room.next;
  const trace=built.attempts[0];
  trace.roles={...r,items:list};
  if(!r.emphasis)return;
  for(const i of r.subjects){
    const p=built.offers[i];
    p.contested={origin:r.question.origin,issue:r.question.issue,
      alternative:'active-control',defer:!!(opts.watch||opts.cutAssembly&&r.answer?.way==='joined')};
  }
}

// A new bearer can continue a function previously carried from elsewhere.
// Past successes can only license a new local test. They cannot assert
// that an absent mark was itself seen or that this is the earlier world.
export function restoreQuestion(x,report,cost,remaining){
  const o=x.options;
  if(!o.reason||report.marked||report.options?.length!==1||report.eligible)return;
  const old=x.inherited;
  const known=['origin-displaced','uncontested'];
  const local=report.before.matches;
  if(local&&report.before.losses===0)known.push('serial-exchange');
  if(o.expect&&old?.confirmed){
    known.push('other-event');
    if(x.law.observations&&x.law.mode===old.mode)known.push('equivalent-change');
    if(!o.decompose&&old.confirmed>1)known.push('repeat-demonstrated');
  }
  const question={subject:report.options[0][1].join('/'),known,remaining,relation:'addressable',
    origin:known.includes('other-event')?'previous-evidence':'ordinary',
    issue:'is-the-same-function-still-addressable',hypotheses:['transfer','extinction','unrelated-occurrence'],
    resource:'one-further-measurement',divergent:['try-a-new-bearer','retain-ambiguity']};
  if(cost.available<2)return {stop:'question-budget',question};
  const answer=answerQuestion(question,cost,o,1);
  return {question,answer,origin:old??null,emphasis:o.sticky?!!old:!!answer.permission,
    expected:'another-unique-crossing',rival:'disappearance',deadline:1};
}
