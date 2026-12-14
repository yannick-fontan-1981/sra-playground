/** Choose the required CI checks from the actual base→head source diff.
 * This is a delivery-scope check, never a game or SIC replay.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import ts from 'typescript';

const args = new Map();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i], process.argv[i + 1]);
const event = process.env.GITHUB_EVENT_PATH && existsSync(process.env.GITHUB_EVENT_PATH)
  ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
const eventName = args.get('--event') ?? process.env.GITHUB_EVENT_NAME ?? 'local';
const base = args.get('--base') ?? event.pull_request?.base?.sha ?? event.merge_group?.base_sha ?? event.before;
const head = args.get('--head') ?? process.env.GITHUB_SHA ?? 'HEAD';
const branch = args.get('--branch') ?? event.pull_request?.head?.ref ?? '';
const pr = Number(args.get('--pr') ?? event.number ?? 0);
const git = (...input) => execFileSync('git', input, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
const sha = git('rev-parse', '--verify', head + '^{commit}').trim();
const show = (ref, path) => git('show', ref + ':' + path);
const present = (ref, path) => {
  try { execFileSync('git', ['cat-file', '-e', ref + ':' + path], { stdio: 'ignore' }); return true; }
  catch { return false; }
};
const parse = (text, path) => ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const nodes = (node, predicate) => {
  const found = [];
  function visit(current) { if (predicate(current)) found.push(current); ts.forEachChild(current, visit); }
  visit(node); return found;
};
const literal = node => node && ts.isStringLiteral(node) ? node.text : undefined;
const field = (node, name) => node.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText() === name)?.initializer;
const without = (text, node) => text.slice(0, node.getStart()) + text.slice(node.end);
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const policyPaths = ['.github/workflows/sic-continuity.yml', 'scripts/classify-game-integration.mjs', 'scripts/check-new-game-integration.mjs', '.github/workflows/sic-strict-replays.yml'];
let changes = [];
function full(reason) { return { route: 'full', reason, codes: [] }; }
function classify() {
  if (!['pull_request', 'push', 'merge_group', 'local'].includes(eventName)) return full('Explicit/manual continuity invocation.');
  if (!base || !/^[0-9a-f]{40}$/.test(base) || /^0+$/.test(base)) throw Error('A verified base commit is required.');
  if (!present(base, 'package.json')) git('fetch', '--no-tags', '--depth=1', 'origin', base);
  if (!present(base, 'package.json')) throw Error('The comparison base is unavailable.');
  changes = git('diff', '--name-status', '--no-renames', base, sha).trim().split('\n').filter(Boolean).map(line => {
    const [status, path] = line.split('\t'); return { status, path };
  });
  if (!changes.length) return full('No isolated new game was added.');
  const catalogPath = 'src/games/playground-catalog.ts';
  if (!changes.some(c => c.path === catalogPath)) return full('The experimental catalogue has no addition.');
  const oldCatalog = show(base, catalogPath), newCatalog = show(sha, catalogPath);
  const array = text => nodes(parse(text, catalogPath), n => ts.isVariableDeclaration(n) && n.name.getText() === 'EXPERIMENTAL_GAMES')[0]?.initializer;
  const beforeArray = array(oldCatalog), afterArray = array(newCatalog);
  if (!beforeArray || !afterArray || !ts.isArrayLiteralExpression(beforeArray) || !ts.isArrayLiteralExpression(afterArray)) throw Error('Cannot inspect experimental catalogue.');
  if (without(oldCatalog, beforeArray) !== without(newCatalog, afterArray)) return full('Catalogue changes outside the experimental entries.');
  const previous = beforeArray.elements.map(e => e.getText());
  const kept = [], added = [];
  for (const entry of afterArray.elements) (previous.includes(entry.getText()) ? kept : added).push(entry);
  if (!equal(kept.map(e => e.getText()), previous) || !added.length) return full('Existing catalogue entries changed.');
  const registrations = [];
  const oldRoster = oldCatalog + show(base, 'src/games/catalog.ts');
  for (const entry of added) {
    if (!ts.isObjectLiteralExpression(entry)) return full('A new entry is not an explicit object.');
    const code = literal(field(entry, 'code')), path = literal(field(entry, 'sourcePath'));
    const match = path?.match(/^src\/games\/([a-z][a-z0-9-]*)\/backend\.ts$/);
    if (!code || !/^[A-Z0-9]{4}$/.test(code) || !match || new RegExp("['\"]" + code + "['\"]").test(oldRoster)) return full('Game code/path is not new and isolated.');
    if (literal(field(entry, 'group')) !== 'experimental' || literal(field(entry, 'availability')) !== 'playable') return full('Only playable Experimental additions are scoped here.');
    if (present(base, 'src/games/' + match[1])) return full('An existing game directory is being changed.');
    registrations.push({ code, slug: match[1], sourcePath: path });
  }
  if (new Set(registrations.map(r => r.code)).size !== registrations.length) return full('Duplicate new game code.');
  const codes = registrations.map(r => r.code);
  const roots = registrations.map(r => 'src/games/' + r.slug + '/');
  // This one-time policy introduction was explicitly requested with HDLE in PR355.
  // It cannot admit later edits of the workflow or either checker.
  const bootstrap = base === '084843f4eb2584825b901f50d18db78b04caf34b'
    && equal(codes, ['HDLE']) && !present(base, policyPaths[1]) && !present(base, policyPaths[2])
    && createHash('sha256').update(show(base, policyPaths[0])).digest('hex') === 'f0668d0b7c7f659e048fc63a8c87b0eab214db08891976480fd6ac57848dc091'
    && createHash('sha256').update(show(base, policyPaths[3])).digest('hex') === '80ccc551c875b69fcab0ba3d4437344d952995ecedba6056a99c618f99e7cd71'
    && ((eventName === 'pull_request' && pr === 355 && branch === 'codex/hdle-experimental-20261214')
      || (eventName === 'push' && (event.ref ?? process.env.GITHUB_REF) === 'refs/heads/main')
      || (eventName === 'local' && pr === 355 && branch === 'codex/hdle-experimental-20261214'));
  for (const change of changes) {
    const { path, status } = change;
    if (roots.some(root => path.startsWith(root))) {
      if (status !== 'A' || !git('ls-tree', sha, path).startsWith('100644 blob ')) return full('Game source is not solely new regular files.');
    } else if (path === 'AGENTS.md' || /^docs\/.*\.md$/.test(path)) {
      if (!['A', 'M'].includes(status)) return full('Documentation removal/rename is outside this route.');
    } else if ([catalogPath, 'src/runtime/native-game-dispatcher.ts', 'src/main.ts'].includes(path)) {
      if (status !== 'M') return full('Existing registration files must be retained.');
    } else if (bootstrap && policyPaths.includes(path)) {
      if (status !== (path.endsWith('.yml') ? 'M' : 'A')) return full('Unexpected bootstrap file operation.');
    } else return full('Change outside the isolated new-game scope: ' + path);
  }
  if (!registrations.every(r => changes.some(c => c.path === r.sourcePath && c.status === 'A'))) return full('A registered backend is not newly added.');
  if (!registrations.every(r => changes.some(c => c.path === 'src/games/' + r.slug + '/specification.md' && c.status === 'A'))) return full('A new game specification is required.');
  const dispatchPath = 'src/runtime/native-game-dispatcher.ts';
  const oldDispatch = show(base, dispatchPath), newDispatch = show(sha, dispatchPath);
  const switchNode = text => nodes(parse(text, dispatchPath), n => ts.isSwitchStatement(n) && n.expression.getText() === 'code')[0]?.caseBlock;
  const beforeSwitch = switchNode(oldDispatch), afterSwitch = switchNode(newDispatch);
  if (!beforeSwitch || !afterSwitch) throw Error('Cannot inspect the native dispatcher.');
  if (without(oldDispatch, beforeSwitch) !== without(newDispatch, afterSwitch)) return full('Dispatcher changes outside registrations.');
  const oldClauses = beforeSwitch.clauses.map(c => c.getText()), retained = [], newClauses = [];
  for (const clause of afterSwitch.clauses) (oldClauses.includes(clause.getText()) ? retained : newClauses).push(clause);
  if (!equal(retained.map(c => c.getText()), oldClauses) || newClauses.length !== registrations.length) return full('Existing dispatch clauses changed.');
  for (const clause of newClauses) {
    const code = ts.isCaseClause(clause) ? literal(clause.expression) : undefined;
    const reg = registrations.find(r => r.code === code);
    const pattern = reg && new RegExp("^case['\"]" + code + "['\"]:\\{const\\{(create[A-Za-z0-9]+Backend)\\}=awaitimport\\(['\"]\\.\\./games/" + reg.slug + "/backend\\.ts['\"]\\);backend=\\1\\(\\);break;\\}$");
    if (!pattern || !pattern.test(clause.getText().replace(/\s+/g, ''))) return full('Nonstandard new dispatch code.');
  }
  let ui = show(sha, 'src/main.ts');
  const oldUi = show(base, 'src/main.ts');
  for (const code of codes) {
    ui = ui.split('\n').filter(line => !new RegExp("^\\s+: game\\.code === '" + code + "' \\? '(?:[^'\\\\]|\\\\.)*'\\s*$").test(line)).map(line => {
      if (line.startsWith('const usesNativeManualControls = ')) line = line.replace("code === '" + code + "' || ", '');
      if (line.startsWith("  if (game.group === 'experimental'")) line = line.replace(" && game.code !== '" + code + "'", '');
      if (line.startsWith("  element('#runtime-overlay').hidden = ")) line = line.replace(" || gameCode === '" + code + "'", '');
      return line;
    }).join('\n');
  }
  if (ui !== oldUi) return full('Manual UI changes exceed the new-game registration hooks.');
  return { route: 'new-game', reason: 'New isolated native game; compile, catalogue and initial-load checks only.', codes, registrations, bootstrap };
}
const result = { schema: 'sra.ci-game-integration-scope.v1', base, sha, event: eventName, ...classify(), changes };
if (args.get('--output')) writeFileSync(args.get('--output'), JSON.stringify(result, null, 2) + '\n');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `route=${result.route}\ncodes=${JSON.stringify(result.codes)}\nsha=${sha}\n`);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Delivery scope\n\nRoute: **${result.route}**\n\n${result.reason}\n\nBase: \`${base}\`\n\nHead: \`${sha}\`\n\nGames: ${result.codes.join(', ') || 'none'}\n`);
console.log(JSON.stringify(result, null, 2));
