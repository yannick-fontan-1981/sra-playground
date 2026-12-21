// Paths retain co-reference of the first operand. Never store concrete sites or commands.
export function relationPath(job, peers, command, previous) {
  const { id, probe } = job.q ?? job;
  const shared = [
    ...new Set(
      peers
        .map((x) => x.q ?? x)
        .filter((x) => x.id !== id && probe[1] != null && x.probe[1] === probe[1])
        .map((x) => x.id),
    ),
  ].sort();
  return [
    group(id),
    id,
    shared.join('+') || 'alone',
    command.startsWith('ACTION6:') ? 'point' : 'key',
    previous,
  ];
}
function group(id) {
  if (['C07', 'C21', 'C28'].includes(id)) return 'compose';
  if (['C01', 'C03', 'C20'].includes(id)) return 'compare';
  if (['C18', 'C22'].includes(id)) return 'transform';
  return 'expect';
}
