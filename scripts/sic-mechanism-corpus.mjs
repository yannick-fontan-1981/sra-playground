/** Executable mechanisms over public effect states. No grid sprites, game IDs, or solver catalogue. */
export const families = ['alignment','fusion','delay','custody','detour','repair'];
export const training = new Set(['alignment','fusion']);
const READ=0, FIRST=1, SECOND=2, RESTORE=3, DETOUR=4, WAIT=-1, UNDO=-2, RESET=-3;

function* dependencies() {
  const seen=new Set();
  for(let mask=0;mask<64;mask++){
    let i=0;
    const deps=[0,0,0,0];
    for(let child=1;child<4;child++)for(let parent=0;parent<child;parent++,i++){
      if(mask&1<<i)deps[child]|=(1<<parent)|deps[parent];
    }
    let connected=1, previous;
    do{
      previous=connected;
      for(let child=0;child<4;child++){
        const group=(1<<child)|deps[child];
        if(group&connected)connected|=group;
      }
    }while(connected!==previous);
    const key=deps.join('.');
    if(connected!==15||seen.has(key))continue;
    seen.add(key);
    yield deps;
  }
}

export function* programs(perFamily,extended=false,recovery=false) {
  const seen=new Set();
  for(const [index,family] of families.entries()){
    let made=0;
    const peripheral=families.filter(kind=>kind!==family);
    for(let variant=0;variant<24&&made<perFamily;variant++){
      const kinds=[...Array.from({length:3},(_,i)=>training.has(family)
        ?families[variant>>i&1]:peripheral[(Math.floor(variant/5)+i*(variant%2?2:1))%5]),family];
      if(variant%3) kinds.splice(variant%3,0,kinds.pop());
      for(const deps of dependencies()){
        if(made>=perFamily)break;
        const tasks=kinds.map((kind,i)=>{
          const sources=Array.from({length:i},(_,k)=>k).filter(k=>deps[i]&1<<k);
          const pivot=sources.length?sources[variant%sources.length]:-1;
          return {kind,deps:deps[i],source:pivot,
            latency:kind==='delay'?2+(variant+i+index)%2:0,
            consumes:(kind==='fusion'||kind==='custody')&&pivot>=0};
        });
        const signature=JSON.stringify(tasks);
        if(seen.has(signature))continue;
        seen.add(signature);
        yield {id:family+'-'+variant+'-'+deps.join('.'),family,tasks,all:15,recovery,
          hiddenMechanism:extended?kinds.indexOf(family):-1};
        made++;
      }
    }
  }
}

export const initial=()=>({done:0, live:0, faults:0, dead:false,
  seen:[-1,-1,-1,-1], tests:[0,0,0,0], pending:[0,0,0,0], wrong:0, detours:0});
const facts=state=>[state.done,state.live,state.faults,state.dead,state.seen,state.tests,state.pending,state.wrong,state.detours];
export const key = state=>JSON.stringify([facts(state),state.checkpoint?facts(state.checkpoint):null]);
// A queued mistake is not visible before the physical acknowledgement.
export const observe = state=>JSON.stringify([state.done,state.live,state.faults,state.dead,state.seen,
  state.tests.map(Boolean),state.pending.map(Boolean),state.detours,!!state.checkpoint]);
export const won = (program,state)=>state.done===program.all&&!state.dead&&!state.faults;
export const lost=(program,state)=>!program.recovery&&state.dead;
const count = value=>{let n=0;for(;value;value&=value-1)n++;return n;};

function enabled(task,s) {
  return (s.done&task.deps)===task.deps && (task.kind!=='custody'||task.source<0||Boolean(s.live&1<<task.source));
}

export function commands(program,s) {
  if(won(program,s))return [];
  const recovery=program.recovery?(s.checkpoint?[UNDO,RESET]:[RESET]):[];
  if(s.dead)return recovery;
  const options=[];
  for(const [i,task] of program.tasks.entries()){
    const bit=1<<i;
    const base=i*5;
    if(s.faults&bit){options.push(base+RESTORE);continue;}
    if(s.done&bit){
      if(!(s.live&bit)&&program.tasks.some((next,j)=>next.kind==='custody'&&next.source===i&&!(s.done&1<<j)))
        options.push(base+RESTORE);
      continue;
    }
    if(s.pending[i]||!enabled(task,s))continue;
    if(s.seen[i]<0&&!s.tests[i])options.push(base+READ);
    options.push(base+FIRST,base+SECOND);
    if(task.kind==='detour')options.push(base+DETOUR);
  }
  if(s.pending.some(Boolean)||s.tests.some(Boolean))options.push(WAIT);
  return [...options,...recovery];
}

export function advance(program,law,prior,action) {
  if(!commands(program,prior).includes(action))return prior;
  if(action===RESET)return initial();
  if(action===UNDO)return prior.checkpoint;
  const {checkpoint:_,...saved}=prior;
  const s={...saved,seen:prior.seen.slice(),tests:prior.tests.slice(),pending:prior.pending.slice(),
    ...(program.recovery?{checkpoint:saved}:{})};
  const taskIndex=Math.floor(action/5);
  const operation=action%5;
  const tick=(waiting,i)=>{
    if(waiting[i])waiting[i]--;
    return waiting[i]===0;
  };
  const finish=i=>{
    const bit=1<<i;
    const task=program.tasks[i];
    if(task.kind==='custody'&&task.source>=0&&!(s.live&1<<task.source)){s.dead=true;return;}
    s.done|=bit;
    s.live|=bit;
    const switched=Boolean(law&16)&&i===program.hiddenMechanism;
    const consumes=switched&&(task.kind==='fusion'||task.kind==='custody')? !task.consumes:task.consumes;
    if(consumes&&task.source>=0)s.live&=~(1<<task.source);
  };
  // Every executed command advances delayed observations and material effects.
  for(const [i] of program.tasks.entries()){
    const bit=1<<i;
    if(prior.tests[i]&&tick(s.tests,i))s.seen[i]=law>>i&1;
    if(prior.pending[i]&&tick(s.pending,i)){
      if(s.wrong&bit)s.dead=true;
      else finish(i);
    }
  }
  if(action===WAIT||s.dead)return s;
  const task=program.tasks[taskIndex];
  const bit=1<<taskIndex;
  const switched=Boolean(law&16)&&taskIndex===program.hiddenMechanism;
  const delay=task.kind==='delay'?task.latency+(switched?1:0):switched&&task.kind==='alignment'?2:0;
  if(operation===READ){
    if(delay)s.tests[taskIndex]=delay;
    else s.seen[taskIndex]=law>>taskIndex&1;
  }else if(operation===RESTORE){
    if(s.faults&bit){
      s.faults&=~bit;
      if(switched&&task.kind==='repair')s.seen[taskIndex]=-1;
    }
    else s.live|=bit;
  }else if(operation===DETOUR){
    if(s.detours&bit){
      if(switched)s.pending[taskIndex]=2;
      else finish(taskIndex);
    }
    else s.detours|=bit;
  }else if(delay){
    s.pending[taskIndex]=delay;
    if(operation-FIRST!==(law>>taskIndex&1))s.wrong|=bit;
  }else if(operation-FIRST===(law>>taskIndex&1)){
    finish(taskIndex);
  }else if(task.kind==='fusion'||task.kind==='repair'||task.kind==='detour'){
    s.faults|=bit;
    s.seen[taskIndex]=1-(operation-FIRST);
  }else{
    s.dead=true;
  }
  return s;
}

export function minimum(program,s) {
  const lower=state=>Math.max(count(program.all&~state.done)-state.pending.filter(Boolean).length+count(state.faults),...state.pending);
  const bound=lower(s);
  return program.recovery?Math.min(bound,1+lower(initial()),s.checkpoint?1+lower(s.checkpoint):Infinity):bound;
}
export function describes(action){
  if(action===UNDO)return {kind:'undo'};
  if(action===RESET)return {kind:'reset'};
  if(action===WAIT)return {kind:'wait'};
  return {task:Math.floor(action/5),kind:['measure','commit-a','commit-b','restore','detour'][action%5]};
}
