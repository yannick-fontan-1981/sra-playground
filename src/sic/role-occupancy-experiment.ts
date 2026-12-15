import {pairPreparations,type Pair} from './inner-voice-paired-test.ts';

// Plan two preparations from the same observation. They differ only in the last
// motion of the first subject. The second subject then receives the same input.
export type RoleSite = readonly [number, number];
export type MeasuredMotor = {input: string; dx: number; dy: number; ref: number};
export type RoleStep = {input: string; site: RoleSite};
export type OccupancyExperiment = {comparison?:Pair;occupied: RoleStep[]; clear: RoleStep[]; test: MeasuredMotor; destination: RoleSite};
const key = (site: RoleSite) => site.join(',');

export function planRoleOccupancy(
  first: RoleSite, second: RoleSite, motors: readonly MeasuredMotor[],
  possible: (site: RoleSite) => boolean, maxSteps: number,
  exclude: ReadonlySet<string> = new Set(),
  observedRelation?: {input:string; offset:RoleSite},
): OccupancyExperiment | null {
  const secondKey=key(second);
  if (key(first)===secondKey || maxSteps<1) return null;
  let front: {site: RoleSite; path: RoleStep[]}[]=[{site:first,path:[]}];
  const visited=new Set([key(first)]);
  for(let depth=1;depth<=maxSteps && front.length;depth++){
    const next: typeof front=[];
    for(const {site,path} of front){
      const endings:RoleStep[]=[];
      for(const motor of motors){
        const target:RoleSite=[site[0]+motor.dx,site[1]+motor.dy];
        if(key(target)!==secondKey && possible(target)) endings.push({input:motor.input,site:target});
      }
      for(const test of motors){
        if(observedRelation && test.input!==observedRelation.input)continue;
        const relative=observedRelation?.offset??[test.dx,test.dy];
        const destination:RoleSite=[second[0]+relative[0]!,second[1]+relative[1]!];
        const occupied=endings.find(step=>key(step.site)===key(destination));
        if(!occupied)continue;
        for(const clear of endings){
          if(key(clear.site)===key(destination))continue;
          const signature=[key(first),secondKey,...path.map(p=>p.input),occupied.input,clear.input,test.input].join('/');
          if(exclude.has(signature))continue;
          const setup=(step:RoleStep)=>({witness:test.input,settings:{
            preparer:key(step.site), second:secondKey, target:key(destination),
          }});
          const comparison=pairPreparations('act','preparer',setup(occupied),setup(clear));
          if(comparison)return {occupied:[...path,occupied],clear:[...path,clear],test,destination,comparison};
        }
      }
      for(const ending of endings)if(!visited.has(key(ending.site))){
        visited.add(key(ending.site));next.push({site:ending.site,path:[...path,ending]});
      }
    }
    front=next;
  }
  return null;
}
