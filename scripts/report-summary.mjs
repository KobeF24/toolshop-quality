import { readFileSync, appendFileSync } from 'node:fs';

const report = JSON.parse(readFileSync('reports/results.json', 'utf-8'));

// Collect every test result (one per spec x browser)
const results = [];
const hasTag = (spec, tag) => (spec.tags ?? []).some((t) => t.replace('@', '') === tag);
const walk = (suite) => {
  for (const spec of suite.specs ?? []) {
    const isP1 = hasTag(spec, 'p1');
    for (const t of spec.tests) {
      results.push({ title: spec.title, project: t.projectName, status: t.status, isP1 });
    }
  }
  (suite.suites ?? []).forEach(walk);
};
report.suites.forEach(walk);

const count = (list, status) => list.filter((r) => r.status === status).length;
const p1 = results.filter((r) => r.isP1);
const others = results.filter((r) => !r.isP1);
const failed = results.filter((r) => r.status === 'unexpected');

// Decision rules (see README: Release decision)
let decision = '✅ GO';
if (count(p1, 'unexpected') > 0) decision = '❌ NO-GO: P1 failure';
else if (failed.length > 0 || count(results, 'flaky') > 0) decision = '⚠️ GO under conditions: P2/P3 failures or flaky tests to analyse';

const row = (name, list) =>
  `| ${name} | ${list.length} | ${count(list, 'expected')} | ${count(list, 'unexpected')} | ${count(list, 'flaky')} | ${count(list, 'skipped')} |`;

const lines = [
  `## Release decision: ${decision}`,
  '',
  '| Scope | Total | Passed | Failed | Flaky | Skipped |',
  '|---|---|---|---|---|---|',
  row('P1 (blocking)', p1),
  row('P2/P3', others),
  row('**All**', results),
  '',
  `Duration: ${Math.round(report.stats.duration / 1000)}s`,
];

if (failed.length > 0) {
  lines.push('', '### Failed tests', ...failed.map((f) => `- [${f.project}] ${f.title}${f.isP1 ? ' **(P1)**' : ''}`));
}

const markdown = lines.join('\n');
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n');
else console.log(markdown);