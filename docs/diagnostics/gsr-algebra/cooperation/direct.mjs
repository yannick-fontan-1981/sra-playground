// Counterfactual only. Same trigger, same verified movement capabilities,
// same native guards. Remove subgoals and search directly for the final state.
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  registerHooks({
    load(url, context, next) {
      const result = next(url, context);
      if (url.endsWith('/sic/motion-regression.ts')) {
        const anchor = '  for (const { operator, before, after } of solution.chain) {';
        const src = String(result.source);
        if (src.split(anchor).length !== 2) throw Error('Search location changed');
        result.source = src.replace(
          anchor,
          `
        const direct = await findRelayPlan({...model, allowIntermediatePeerPush:true,
          capacity:model.capacity.map(n=>n?state.actors.length+state.loads.length:n)
        },state,{...options,maxNodes:options.maxNodes*solution.chain.length+1200});
        if(!direct?.length || routeCost(direct,active)>remaining)return;
        return {route:direct,chain:['direct']};
      ` + anchor,
        );
      }
      return result;
    },
  });
}
