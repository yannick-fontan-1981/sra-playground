const runs = {
  AN96: { sha: 'f8c0d22319c050c5463735d748405d5b71f9f99a', run: '50796614949', matched: false },
  AN96b: { sha: '59baf473af69134eee917dd4fa5999e33c647628', run: '50797873317', matched: true },
  AN96c: { sha: '16da03b8c9bf6c606bad6a048b1fbaf78ac6b49b', run: '50799108636', matched: true },
};
export function version(id) {
  if (!Object.hasOwn(runs, id)) throw Error('Unknown version ' + id);
  return runs[id];
}
