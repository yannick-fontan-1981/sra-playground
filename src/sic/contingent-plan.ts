/** A bounded plan over rival effect models with publicly distinguishable branches. */
export type Rival<State> = { id: string; state: State };
export type ContingentPolicy<Action> = { action: Action; branches: Map<string, ContingentPolicy<Action> | null> };
export type ContingentProblem<State, Action> = {
  rivals: readonly Rival<State>[];
  observe: (state: State) => string;
  key: (state: State) => string;
  /** Commands are public and identical for states with the same observation. */
  commands: (state: State) => readonly Action[];
  advance: (rival: Rival<State>, action: Action) => State;
  won: (state: State) => boolean;
  lost: (state: State) => boolean;
  resolved?: (rivals: readonly Rival<State>[]) => boolean;
  bestEffort?: boolean;
  pruneCycles?: boolean;
  minimumCommands?: (state: State) => number;
  budget: { commands: number; states: number };
};

export function planContingent<State, Action>(p: ContingentProblem<State, Action>) {
  const memo = new Map<string, ContingentPolicy<Action> | null | false>();
  const ancestors = new Set<string>();
  let examined = 0, capped = false, cycleCuts = 0;
  const identify=(rivals:readonly Rival<State>[],left:number)=>
    JSON.stringify([left,rivals.map(rival=>[rival.id,p.key(rival.state)])]);

  function visit(rivals: readonly Rival<State>[], left: number): ContingentPolicy<Action> | null | false {
    if (p.resolved?.(rivals) || rivals.every(rival => p.won(rival.state))) return null;
    if (left < 1 || rivals.some(({ state }) => p.lost(state) || (p.minimumCommands?.(state) ?? 0) > left)) return false;
    const signature = identify(rivals,left);
    if (memo.has(signature)) return memo.get(signature)!;
    const position=p.pruneCycles?identify(rivals,0):'';
    if(p.pruneCycles&&ancestors.has(position)){
      cycleCuts++;
      return false;
    }
    if (examined >= p.budget.states) {
      capped = true;
      return false;
    }
    examined++;
    const previousCuts=cycleCuts;
    if(p.pruneCycles)ancestors.add(position);
    try {
      const options = p.commands(rivals[0]!.state).flatMap(action => {
        const outcomes = new Map<string, Rival<State>[]>();
        let changed = false;
        let lowerBound=0;
        for (const rival of rivals) {
          const state = p.advance(rival, action);
          if (p.lost(state) || !p.won(state) && (p.minimumCommands?.(state) ?? 0) >= left) return [];
          changed ||= p.key(state) !== p.key(rival.state);
          if(p.pruneCycles)lowerBound=Math.max(lowerBound,p.minimumCommands?.(state)??0);
          const observed = p.observe(state);
          const group = outcomes.get(observed) ?? [];
          group.push({ id: rival.id, state });
          outcomes.set(observed, group);
        }
        return changed ? [{ action, outcomes, lowerBound }] : [];
      });
      // An observation is useful only if the surviving models predict different returns.
      options.sort((a,b) => b.outcomes.size-a.outcomes.size || a.lowerBound-b.lowerBound);
      for (const { action, outcomes } of options) {
        const branches = new Map<string, ContingentPolicy<Action> | null>();
        for (const [observation, group] of outcomes) {
          const branch = visit(group, left - 1);
          if (branch === false) break;
          branches.set(observation, branch);
        }
        if (branches.size === outcomes.size) {
          const policy = { action, branches };
          memo.set(signature, policy);
          return policy;
        }
        if (capped) return false;
      }
      // A failure caused by an ancestor cut depends on this particular path.
      if(previousCuts===cycleCuts)memo.set(signature,false);
      return false;
    } finally {
      if(p.pruneCycles)ancestors.delete(position);
    }
  }

  const policy = p.rivals.length ? visit(p.rivals,p.budget.commands) : false;
  if(policy!==false)return {status:'solved',policy,examined} as const;
  if(p.bestEffort&&p.rivals.length&&!capped){
    type Prefix={wins:number;policy:ContingentPolicy<Action>|null};
    const partial=new Map<string,Prefix>();
    const ceiling=Math.min(p.budget.states,examined+768);
    function explore(rivals:readonly Rival<State>[],left:number):Prefix {
      const stopped={wins:rivals.filter(rival=>p.won(rival.state)).length,policy:null};
      if(left<1||stopped.wins===rivals.length||examined>=ceiling)return stopped;
      const signature=identify(rivals,left);
      const complete=memo.get(signature);
      if(complete)return {wins:rivals.length,policy:complete};
      const used=partial.get(signature);
      if(used)return used;
      examined++;
      let best:Prefix=stopped;
      const attainable=rivals.filter(rival=>p.won(rival.state)||(p.minimumCommands?.(rival.state)??0)<=left).length;
      for(const action of p.commands(rivals[0]!.state)){
        const outcomes=new Map<string,Rival<State>[]>();
        let changed=false, safe=true;
        for(const rival of rivals){
          const state=p.advance(rival,action);
          if(p.lost(state)){safe=false;break;}
          changed||=p.key(state)!==p.key(rival.state);
          const observation=p.observe(state);
          const group=outcomes.get(observation)??[];
          group.push({id:rival.id,state});
          outcomes.set(observation,group);
        }
        if(!safe||!changed)continue;
        let wins=0;
        const branches=new Map<string,ContingentPolicy<Action>|null>();
        for(const [observation,group] of outcomes){
          const child=explore(group,left-1);
          wins+=child.wins;
          branches.set(observation,child.policy);
        }
        if(wins>best.wins)best={wins,policy:{action,branches}};
        if(best.wins===attainable||examined>=ceiling)break;
      }
      partial.set(signature,best);
      return best;
    }
    const compact=explore(p.rivals,p.budget.commands);
    if(compact.policy)return {status:'partial_policy',policy:compact.policy,examined,covered:compact.wins} as const;
  }
  return {status:capped?'state_cap':'no_policy',policy:false,examined} as const;
}
