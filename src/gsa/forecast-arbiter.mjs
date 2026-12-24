// Compare proposed commands without conflating agreement on the action,
// agreement on the explanation and an actual prediction of the return.
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';

export function rankClaims(claims) {
  const votes = new Map();
  for (const x of claims) {
    if (!x.author || !x.command || !Number.isFinite(x.score) || !(x.cost >= 1))
      throw Error('Invalid forecast claim');
    if (x.score <= 0 || !x.predicts || x.probe) continue;
    const sources = votes.get(x.command) ?? new Set();
    sources.add(x.author);
    votes.set(x.command, sources);
  }
  const result = claims.map((x, index) => {
    const votesFor = votes.get(x.command);
    const peers = votesFor ? votesFor.size - Number(votesFor.has(x.author)) : 0;
    // Agreement cannot turn a rejected or unfalsifiable claim into a plan.
    // A bounded increment also prevents a crowd from outvoting strong evidence.
    const extra = x.predicts && !x.probe && x.score > 0 ? peers / (1 + peers) : 0;
    return { ...x, index, peers, merit: x.score + extra };
  });
  return result.sort((a,b) => b.merit - a.merit || a.cost - b.cost ||
    a.command.localeCompare(b.command) || a.author.localeCompare(b.author));
}


// A complete route consumes a portion of the remaining budget. A costly
// inquiry that starts differently may use up its margin. Discount only
// that competing experimental bid, in proportion to the margin consumed.
// Neither a rule name nor a winner from the leaderboard enters this test.
export function reserveBudget(claims,predictions,left) {
  if(claims.length!==predictions.length||!Number.isFinite(left))throw Error('Incomplete comparison');
  const plans=[];
  for(const [i,p] of predictions.entries()){
    const t=p.induction?.intent;
    if(!t?.inference||!t.goals?.length||!t.goals.every(q=>t.arrival?.includes(q))||
       !t.route?.length||!p.test||t.horizon!==claims[i].cost||t.horizon>left||claims[i].score<=0)continue;
    plans.push({claim:claims[i],margin:left-t.horizon});
  }
  if(!plans.length)return claims;
  return claims.map((c,i)=>{
    const probe=predictions[i].induction?.revision;
    if(!probe?.objective||!(probe.forecast?.length>0)||c.score<=0||
      plans.some(t=>t.claim.command===c.command))return c;
    const margin=Math.max(...plans.map(t=>t.margin));
    const span=probe.forecast.length;
    return {...c,available:margin,span,unadjusted:c.score,score:c.score*(1+margin)/(1+margin+span)};
  });
}

// Distinct verifiers can justify the same action. A secondary forecast
// must explicitly volunteer for this return. Never run the same closure
// twice, even if arbitration provided a wrapped copy as the speaker.
export function independent(issued,choices) {
  const command=key(issued.command);
  const used=new Set([issued.test]),peers=[];
  for(const x of choices){
    if(!x.shareReturn||!x.test||used.has(x.test)||key(x.command)!==command)continue;
    used.add(x.test);
    peers.push(x);
  }
  return peers;
}

export class ForecastHistory {
  #models = new Map();
  #runs = new Map();
  #credit;
  #previous;

  boundary() {
    this.#previous = this.#credit;
    this.#credit = undefined;
    this.#runs.clear();
  }
  record({ strategy, prediction, induction }, outcome) {
    if (!prediction) return;
    const record = this.#models.get(strategy) ?? { yes: 0, no: 0 };
    // Winning terminates a forecast. It is not another successful
    // prediction of an intermediate state.
    if (outcome === 'confirmed') record.yes++;
    if (outcome === 'refuted') record.no++;
    this.#models.set(strategy, record);
    if (!induction?.revision) return;
    const series = this.#runs.get(strategy) ?? 0;
    if (outcome === 'credit' && series >= 2) this.#credit = { strategy, series };
    this.#runs.set(strategy, outcome === 'confirmed' ? series + 1 : 0);
  }
  compare(b, bids, first) {
    const claims = bids.map(({id, p}) => {
      const author = 'compose-' + id;
      const { yes, no } = this.#models.get(author) ?? { yes: 0, no: 0 };
      const reliability = (yes + 1) / (yes + no + 2);
      const cost = Math.max(1, p.trace.length ?? 1);
      const probe = !!p.exploration;
      const support = Math.max(0, Number(p.trace.learned) || 0);
      // An exploratory move may be the only proposal. Prefer less costly
      // forecasts and relations backed by independent observed crossings.
      const score = 2 * reliability + support/(1+support) - cost/(1+b.left) - Number(probe)/2;
      return { author, command: key(p.action), score, cost, probe, predicts: true,
        reliability, confirmations: yes, refutations: no, hypothesis: p.trace.hypothesis };
    });
    const ranked = rankClaims(claims);
    const choice = ranked[0];
    const defer = !!(first && this.#previous && choice?.probe &&
      !ranked.some(r=>!r.probe) && choice.confirmations===0);
    return { ranked, index: choice?.index, defer, previous: first ? this.#previous : undefined };
  }
}
