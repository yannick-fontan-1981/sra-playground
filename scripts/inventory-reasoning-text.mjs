import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// Static inventory of production wording, with confidence separated from syntax.
// A cited source location is the unit of counting. This is not a call-graph analysis.
const root = fileURLToPath(new URL('../', import.meta.url));
const roots = ['src/sic', 'src/logos-engine', 'src/runtime', 'src/main.ts'];
const fields = new Set([
  'why', 'rationale', 'purpose', 'expected', 'observed', 'reviewEvidence', 'expectedEffect',
  'observation', 'openQuestion', 'explanation', 'resolutionExplanation',
]);
const broadFields = new Set(['reason', 'result', 'description', 'question', 'label', 'title', 'finding', 'retest']);
const summarySources = new Set([
  'resolution-summary.ts', 'native-resolution.ts', 'contact-discoveries.ts', 'public-role-candidates.ts',
  'completion-evidence.ts', 'mechanism-evidence.ts', 'plan-step.ts',
]);

function* walkFiles(path) {
  if (!statSync(path).isDirectory()) {
    if (/\.tsx?$/.test(path) && !/\.d\.ts$/.test(path)) yield path;
    return;
  }
  for (const file of readdirSync(path)) yield* walkFiles(join(path, file));
}

function nameOf(node) {
  return node && (ts.isIdentifier(node) || ts.isStringLiteralLike(node)) ? node.text : '';
}

function contextOf(node) {
  let field = '', routine = '';
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (!field && ts.isPropertyAssignment(parent)) field = nameOf(parent.name);
    if (!routine && ts.isFunctionLike(parent)) {
      routine = nameOf(parent.name) || nameOf(parent.parent.name);
    }
  }
  return { field, routine };
}

function literalFragments(node) {
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map(span => span.literal.text)];
  if (ts.isParenthesizedExpression(node)) return literalFragments(node.expression);
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    return [...literalFragments(node.left), ...literalFragments(node.right)];
  }
  if (ts.isArrayLiteralExpression(node)) return node.elements.flatMap(literalFragments);
  return [];
}

function phraseKind(node) {
  if (ts.isTemplateExpression(node)) return 'interpolation';
  if (ts.isStringLiteralLike(node)) return 'fixed-wording';
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) return 'concatenation';
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
    && node.expression.name.text === 'join' && node.arguments.length === 1
    && ts.isStringLiteralLike(node.arguments[0]) && /^\s+$|^\.\s+$/.test(node.arguments[0].text)) return 'fragment-join';
}

function hasProse(text) {
  return /\p{L}{2,}\s+\p{L}{2,}/u.test(text) && !/<[a-z!/?]/i.test(text);
}

function reasoningClause(node) {
  if (!ts.isObjectLiteralExpression(node)) return false;
  const members = new Map(node.properties.filter(ts.isPropertyAssignment).map(prop => [nameOf(prop.name), prop.initializer]));
  return nameOf(members.get('kind')) === 'relation' && members.has('subject') && members.has('verb');
}

function classify(node, text, file, context, form) {
  const { field, routine } = context;
  if (form === 'relation-with-text-arguments') return 'reasoning';
  // The renderer's own join and conjunction syntax needs review as grammar,
  // while the three prose arguments at its call sites are migration targets.
  if (file === 'src/sic/experiment-justification.ts') return form === 'fixed-wording' ? undefined : 'review';
  const purposefulHelper = /^(describe|explain|summarize|statedReason|recordedExplorationOutcome)[A-Z]/.test(routine);
  const reasoningField = fields.has(field);
  const descriptiveField = broadFields.has(field);
  const surface = summarySources.has(file.split('/').at(-1)) || /^src\/sic\/(?:panel|directional-return)\.ts$/.test(file);
  if (hasProse(text)) {
    if (reasoningField || purposefulHelper) return 'reasoning';
    if (surface || descriptiveField) return 'review';
    if (form !== 'fixed-wording' && /[.!?]|\b(check|test|confirm|observed|expected|before|after|because)\b/i.test(text)) return 'review';
  }
  if (form === 'fixed-wording' || /<\/?[a-z]/i.test(node.getText())) return undefined;
  if (form === 'fragment-join' || form === 'interpolation' && !text.trim()) {
    if (reasoningField || purposefulHelper) return 'reasoning';
    if (surface && /reason|text|phrase|sentence|detail|clause|result|evidence/i.test(node.getText())) return 'review';
  }
}

function locations(path) {
  const file = relative(root, path).replaceAll('\\', '/');
  const source = ts.createSourceFile(file, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
  const rows = [];
  function visit(node) {
    const form = reasoningClause(node) ? 'relation-with-text-arguments' : phraseKind(node);
    if (form) {
      const context = contextOf(node);
      const material = form === 'fragment-join' ? node.expression.expression : node;
      const text = literalFragments(material).join(' ');
      const confidence = classify(node, text, file, context, form);
      if (confidence) {
        const position = source.getLineAndCharacterOfPosition(node.getStart(source));
        const sample = node.getText(source).replace(/\s+/g, ' ').trim();
        rows.push({ file, line: position.line + 1, column: position.character + 1, ...context, form, confidence, sample });
        return;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return rows;
}

const files = [...new Set(roots.flatMap(path => [...walkFiles(join(root, path))]))].sort();
const rows = files.flatMap(locations);
if (process.argv.includes('--summary')) {
  const counts = Object.create(null), hotspots = Object.create(null);
  for (const { confidence, form, file } of rows) {
    const key = `${confidence}/${form}`;
    counts[key] = (counts[key] ?? 0) + 1;
    if (confidence === 'reasoning') hotspots[file] = (hotspots[file] ?? 0) + 1;
  }
  console.log(JSON.stringify({ filesScanned: files.length, total: rows.length, counts,
    hotspots: Object.entries(hotspots).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12),
  }, null, 2));
} else {
  const columns = ['confidence', 'form', 'file', 'line', 'column', 'field', 'routine', 'sample'];
  const chosen = process.argv.includes('--reasoning-assemblies')
    ? rows.filter(row => row.confidence === 'reasoning' && row.form !== 'fixed-wording')
    : rows;
  const lines = [columns.join('\t'), ...chosen.map(row => columns.map(key => row[key]).join('\t'))];
  const output = lines.join('\n') + '\n';
  const target = process.argv.indexOf('--output');
  if (target < 0) process.stdout.write(output);
  else if (process.argv[target + 1]) writeFileSync(process.argv[target + 1], output);
  else throw new Error('--output requires a file path.');
}
