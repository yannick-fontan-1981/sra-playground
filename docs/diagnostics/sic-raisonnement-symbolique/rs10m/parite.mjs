import assert from 'node:assert/strict';
import { routeOrders } from '../../../../src/sic/inner-voice-route-orders.ts';
import { configuredRoute, configuredDistances } from '../../../../src/logos-engine/v6-configured-arrivals.ts';
import { clockArrival, planTimedArrival } from '../../../../src/sic/shared-arrival-timing.ts';
const orders = (slots) =>
  slots.length
    ? slots.flatMap((k, i) => orders(slots.filter((_, j) => i !== j)).map((r) => [k, ...r]))
    : [[]];
const modes = orders([0, 1, 2, 3]),
  directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
// Independent route construction: for each observation compare the sequence
// of arrival times in all orders, including ties, conflicts and hidden costs.
export function parity() {
  const sites = Array.from({ length: 9 }, (_, i) => String([i % 3, Math.floor(i / 3)]));
  const target = '2,0';
  const neighbors = (id) => {
    const [x, y] = id.split(',').map(Number);
    return directions.map(([u, v]) => String([x + u, y + v]));
  };
  const active = new Set(sites);
  const changes = sites.filter((id) => id !== target);
  const networks = [
    { starts: ['0,0', '0,2', '2,2'], pause: 1, possible: [[true, false, false]] },
    {
      starts: ['0,0', '2,2'],
      pause: null,
      possible: [
        [true, true],
        [false, true],
      ],
    },
    {
      starts: ['0,0', '1,1', '2,2'],
      pause: 0,
      possible: [
        [false, true, true],
        [false, true, false],
      ],
    },
  ];
  let matched = 0,
    checks = 0,
    verdicts = 0;
  for (const { starts, pause, possible } of networks) {
    const advance = (from, to, at) => {
      if (from === '1,1' && pause == null) return null;
      const attempt = at + 1 + (from === '1,1' ? pause : 0);
      return to === '1,0' ? clockArrival(possible, attempt) : attempt;
    };
    const predict = routeOrders({ sites, active, starts, target, neighbors, orders: modes, advance });
    for (let mask = 0; mask < 2 ** changes.length; mask++) {
      const toggles = changes.filter((_, k) => (mask >> k) & 1);
      const projected = predict(toggles);
      const nodes = new Set(sites.filter((id) => !toggles.includes(id)));
      const end = target.split(',').map(Number);
      const distances = configuredDistances(nodes, end, 1);
      const schedule = modes.map((order) => order.map((i) => directions[i]));
      let matchingOrders = 0;
      const ticks = new Set();
      for (const [i, order] of schedule.entries()) {
        const expected = starts.map((id) => {
          const route = configuredRoute(nodes, id.split(',').map(Number), end, order, 1, distances);
          if (!route) return null;
          let at = 0;
          for (let k = 1; k < route.length; k++) {
            at = advance(String(route[k - 1]), String(route[k]), at);
            if (at === null) break;
          }
          return at;
        });
        assert.deepEqual(projected[i], expected);
        checks += starts.length;
        if (expected[0] !== null && new Set(expected).size === 1) {
          matchingOrders++;
          ticks.add(expected[0]);
        }
      }
      const scene = {
        actors: starts.map((id, i) => [i, ...id.split(',').map(Number)]),
        target: end,
        grid: [1, 0, 0],
      };
      const network = { nodes, gates: [], clocks: new Map([['1,0', {}]]), pads: new Map([['1,1', 'stop']]) };
      const timing = {
        orders: schedule,
        delays: pause === null ? {} : { stop: pause },
        possibleClocks: { '1,0': possible },
      };
      const outcome = planTimedArrival(scene, network, timing, 1);
      assert.deepEqual(
        outcome,
        matchingOrders ? { edits: [], ticks: [...ticks].sort((a, b) => a - b), matchingOrders } : null,
      );
      if (outcome) matched++;
      verdicts++;
    }
  }
  assert.ok(matched > 0 && matched < verdicts);
  return { checks, verdicts, matched };
}
