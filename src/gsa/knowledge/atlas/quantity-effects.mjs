// Hypotheses over differences in quantities. No source mechanism or
// actuator binding survives a boundary. A deferred change is charged even
// on a refused command. The trigger is tested in the preceding picture.
const peers=['compact','elongated'];

export function quantitativeHypotheses(scene){
  const laws=[];
  const add=(operation,properties={})=>laws.push({operation,...properties});
  for(const step of [1,-1])add('periodic',{step});
  const signs=new Set(scene.start.map(n=>n>0));
  if(signs.size>1)for(const conserve of [false,true])add('polarize',{conserve});
  for(const peer of peers){
    for(const inward of [true,false])add('transport',{peer,inward});
    for(const step of [1,-1])for(const deferred of [false,true])
      add('periodic',{step,peer,deferred});
  }
  return laws;
}

export const view=s=>s.values.concat(s.loose);
export const key=s=>s.values.join('')+'/'+s.loose.join(',')+'/'+s.queue;
const rotate=(x,step,n)=>(x+n+step)%n;

export function settle(scene,h,s){
  if(s.queue<0)return s;
  const values=s.values.slice();
  values[s.queue]=rotate(values[s.queue],h.step,scene.capacity+1);
  return {values,loose:s.loose,queue:-1};
}

export function projectCount(scene,h,idle,i){
  if(i<0)return idle;
  const {capacity:n}=scene,x=idle.values[i],j=scene.links[i][h.peer];
  switch(h.operation){
    case 'periodic':{
      const values=idle.values.slice();
      values[i]=rotate(x,h.peer?1:h.step,n+1);
      if(h.peer&&!h.deferred)values[j]=rotate(values[j],h.step,n+1);
      return {values,loose:idle.loose,queue:h.deferred?j:-1};
    }
    case 'transport':{
      const a=h.inward?j:i,b=h.inward?i:j;
      if(!idle.values[a]||idle.values[b]>=n||a===b)return idle;
      const values=idle.values.slice();
      values[a]--;
      values[b]++;
      return {values,loose:idle.loose,queue:-1};
    }
    case 'polarize':{
      const direction=scene.start[i]?-1:1;
      if(x+direction<0||x+direction>n)return idle;
      const values=idle.values.slice();
      values[i]+=direction;
      let loose=idle.loose;
      if(direction<0&&h.conserve){
        loose=loose.slice();
        loose[i]++;
      }
      return {values,loose,queue:-1};
    }
    default:throw Error('Unknown effect');
  }
}
