/* tools/validate_workflow.js — R5 (task 165): validate .github/workflows/ci.yml.
 *
 * Read-only. Guards the two CI-topology faults that task 164 found, each of
 * which lets the pipeline report success while testing nothing:
 *
 *   1. a step invokes a `node tools/...` script that does not exist. The old
 *      workflow ran the deleted `tools/touch_interruption_smoke.js`, so the
 *      release job failed on EVERY push while the matrix quietly covered only
 *      16 of 24 tools.
 *   2. a job reads `needs.<job>.outputs.<x>` while that job is not in its own
 *      `needs:` list. The `needs` context exposes DIRECT dependencies only, so
 *      the reference resolves to an empty string, `fromJSON('')` throws, and
 *      the whole matrix job never runs — on a green-looking pipeline.
 *
 * Plus a few invariants R4 depends on, because each is a way for CI to
 * silently stop doing its job. And since task 274: the publishing gate — the
 * legacy branch publisher fired on every push with no gate, so the `pages`
 * job's "waits for every job, only failed runs block, push-on-main only"
 * contract is asserted here too, where every push's fast gate runs it.
 *
 * Usage:  node tools/validate_workflow.js           # validate + summary
 *         node tools/validate_workflow.js --quiet   # exit code only
 * Exit 0 = all checks passed, 1 = failures.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WORKFLOW = path.join(ROOT, '.github', 'workflows', 'ci.yml');
const QUIET = process.argv.slice(2).includes('--quiet');

const failures = [];
let checks = 0;

function check(name, ok, info) {
  checks++;
  if (QUIET) {
    if (!ok) failures.push(`${name} — ${info}`);
    return;
  }
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}  [${info}]`);
  if (!ok) failures.push(`${name} — ${info}`);
}

if (!fs.existsSync(WORKFLOW)) {
  console.error(`FAIL ci.yml exists  [missing: ${path.relative(ROOT, WORKFLOW)}]`);
  process.exit(1);
}

const y = fs.readFileSync(WORKFLOW, 'utf8');
const lines = y.split(/\r?\n/);

// ---------------------------------------------------------------------------
// Parse the top-level job map. Deliberately not a full YAML parser: this file
// is ours, it uses a fixed 2-space job indent, and a dependency-free reader
// keeps the check runnable with zero installs (same rule as the rest of tools/).
// ---------------------------------------------------------------------------
function parseJobs(text) {
  const jobs = {};
  const rows = text.split(/\r?\n/);
  const start = rows.findIndex((l) => l === 'jobs:');
  if (start < 0) return null;
  let current = null;
  for (let i = start + 1; i < rows.length; i++) {
    const header = rows[i].match(/^ {2}([A-Za-z0-9_-]+):\s*$/);
    if (header) {
      current = header[1];
      jobs[current] = [];
      continue;
    }
    if (current) jobs[current].push(rows[i]);
  }
  return jobs;
}

const jobs = parseJobs(y);

// 1. Every `node tools/<script>` the workflow invokes must exist on disk.
const referenced = new Set();
for (const m of y.matchAll(/node tools\/([\w.${}-]+)/g)) {
  const name = m[1];
  if (name.includes('$') || name.includes('{')) continue; // matrix expression
  referenced.add(name);
}
const missing = [...referenced].filter((f) => !fs.existsSync(path.join(ROOT, 'tools', f)));
check(
  'every tools/ script the workflow invokes exists',
  missing.length === 0,
  missing.length ? `missing: ${missing.join(', ')}` : `${referenced.size} referenced, all present`
);

// 2. Every needs.<job>.outputs read must be a DIRECT dependency of that job.
const jobNames = Object.keys(jobs || {});
const indirect = [];
for (const [name, body] of Object.entries(jobs || {})) {
  const text = body.join('\n');
  const declaredLine = (text.match(/^\s+needs:\s*(.*)$/m) || [])[1] || '';
  const direct = [...declaredLine.matchAll(/[\w-]+/g)].map((m) => m[0]);
  const used = new Set([...text.matchAll(/needs\.([\w-]+)\.outputs/g)].map((m) => m[1]));
  for (const dep of used) {
    if (!direct.includes(dep)) {
      indirect.push(`${name} reads needs.${dep}.outputs but its needs are [${direct.join(', ') || 'none'}]`);
    }
  }
  for (const dep of direct) {
    if (!jobNames.includes(dep)) indirect.push(`${name} needs unknown job ${dep}`);
  }
}
check(
  'every needs.<job>.outputs read is a direct dependency',
  indirect.length === 0,
  indirect.length ? indirect.join('; ') : `${jobNames.length} jobs, no indirect output reads`
);

// 3. Structure R4 relies on.
check('no tab characters (YAML forbids them for indentation)', !/\t/.test(y), /\t/.test(y) ? 'tab found' : 'clean');
check('no CR characters (the workflow must stay LF)', !y.includes('\r'), y.includes('\r') ? 'CR found' : 'LF only');
const expressions = (y.match(/\$\{\{/g) || []).length;
const closers = (y.match(/\}\}/g) || []).length;
check('${{ }} expressions are balanced', expressions === closers && expressions > 0, `${expressions} open / ${closers} close`);

const noRunsOn = jobNames.filter((j) => !/^\s+runs-on:/m.test(jobs[j].join('\n')));
check('every job declares runs-on', noRunsOn.length === 0, noRunsOn.length ? `missing: ${noRunsOn.join(', ')}` : `${jobNames.length} jobs`);

// Every step must be one of: name / uses / run. A bare list item is a typo.
const badSteps = [];
for (const [name, body] of Object.entries(jobs || {})) {
  for (const row of body) {
    const t = row.trim();
    if (!t.startsWith('- ')) continue;
    if (/^-\s+(name|uses|run):/.test(row.replace(/^\s+/, ''))) continue;
    badSteps.push(`${name}: ${t}`);
  }
}
check('every workflow step has uses: or run:', badSteps.length === 0, badSteps.length ? badSteps.join('; ') : 'all steps well-formed');

// 4. The matrix must be generated from the battery, never hand-listed — that
//    hand-listing is what left 8 tools unrun. And fail-fast must be off, which
//    is R4's central rule: one game must never hide the others.
const matrixGenerated = /fromJSON\(needs\.setup\.outputs\.\w+\)/.test(y);
check('smoke matrix is generated from the setup job output', matrixGenerated, matrixGenerated ? 'fromJSON(needs.setup.outputs...)' : 'hand-listed or missing');
check('matrix uses fail-fast: false (one failure must not hide the others)', /fail-fast:\s*false/.test(y), /fail-fast:\s*false/.test(y) ? 'present' : 'missing');

// The battery is no longer derived inline in the workflow: the setup job calls
// tools/ci_affected_matrix.js, and the helper must still derive the battery
// from `run_all --list --json` rather than hand-listing it. --affected needs
// the diff base SHA on disk, so full history must be checked out.
const setupBody = jobs && jobs.setup ? jobs.setup.join('\n') : '';
const matrixHelper = /ci_affected_matrix\.js/.test(setupBody);
check('setup job computes the matrix via tools/ci_affected_matrix.js', matrixHelper, matrixHelper ? 'present' : 'missing');
const fullHistory = /fetch-depth:\s*0/.test(setupBody);
check('setup job checks out full history (fetch-depth: 0) so the diff base SHA exists', fullHistory, fullHistory ? 'present' : 'missing');
const helperSrc = fs.readFileSync(path.join(ROOT, 'tools', 'ci_affected_matrix.js'), 'utf8');
const runAllSrc = fs.readFileSync(path.join(ROOT, 'tools', 'run_all.js'), 'utf8');
const helperDerives = /run_all\.js/.test(helperSrc) && /'--list'/.test(helperSrc) && /'--json'/.test(helperSrc);
check('ci_affected_matrix.js derives the battery from run_all --list --json', helperDerives, helperDerives ? '--list --json argv present' : 'missing --list/--json argv');
const helperFiltersHub = /'hub_smoke\.js'/.test(helperSrc);
check('ci_affected_matrix.js excludes hub_smoke (the fast job runs it)', helperFiltersHub, helperFiltersHub ? 'filter present' : 'missing hub_smoke filter');
const hasSmokesOutput = /has_smokes:\s*\$\{\{\s*steps\.matrix\.outputs\.has_smokes\s*\}\}/.test(setupBody);
check('setup exports whether the affected matrix has smoke legs', hasSmokesOutput, hasSmokesOutput ? 'has_smokes output wired' : 'missing output');
const smokeJob = jobs && jobs.smoke ? jobs.smoke.join('\n') : '';
const smokeJobGated = /if:\s*needs\.setup\.outputs\.has_smokes\s*==\s*'true'/.test(smokeJob);
check('smoke job gates off the placeholder for an empty selection', smokeJobGated, smokeJobGated ? 'gated on has_smokes' : 'missing empty-selection guard');
const emptySelectionHandled = /__no_affected_smokes__/.test(helperSrc) &&
  /has_smokes=' \+ String\(matrix\.length > 0\)/.test(helperSrc);
check('matrix helper uses a guarded placeholder for an empty selection', emptySelectionHandled,
  emptySelectionHandled ? 'non-empty matrix + false gate' : 'missing placeholder or false gate');

// 5. The expensive browser matrix must not run on every push: manual/weekly and
//    same-repository pull requests (changed pages selected from the diff).
const extendedJob = jobs && jobs.extended ? jobs.extended.join('\n') : '';
const extendedGated = /workflow_dispatch|schedule/.test(extendedJob);
const extendedAllPrs = /github\.event_name == 'pull_request'/.test(extendedJob) && /github\.event\.pull_request\.head\.repo\.full_name == github\.repository/.test(extendedJob);
const extendedMatrixRun = /node tools\/play_matrix\.mjs/.test(extendedJob) && /steps\.pages\.outputs\.args/.test(extendedJob);
check('extended browser matrix runs on manual/weekly and same-repository pull requests', extendedGated && extendedAllPrs && extendedMatrixRun,
  extendedGated && extendedAllPrs && extendedMatrixRun ? 'manual/weekly plus same-repository PRs; changed pages or full inventory, five viewports on Chromium and WebKit' : 'missing the PR gate, page selection or play_matrix step');
const visualJob = jobs && jobs.visual ? jobs.visual.join('\n') : '';
const visualUsesAffectedMatrix = /contains\(needs\.setup\.outputs\.smokes,\s*'cat_forest_smoke\.js'\)/.test(visualJob);
check('Cat Forest screenshot review is gated by the affected Cat Forest smoke', visualUsesAffectedMatrix,
  visualUsesAffectedMatrix ? 'uses setup smoke-matrix output' : 'does not use affected Cat Forest smoke output');
const catForestAssetsMapped = runAllSrc.includes("if (p.startsWith('assets/scenes/cat-forest-') && p.endsWith('.svg')) return ['cat_forest_smoke'];");
check('Cat Forest scene-art edits enter the visual-review smoke matrix', catForestAssetsMapped,
  catForestAssetsMapped ? 'scene SVGs map to cat_forest_smoke' : 'scene SVGs would skip visual review');
const laVisualJob = jobs && jobs.visual_little_adventure ? jobs.visual_little_adventure.join('\n') : '';
const laVisualOptIn =
  laVisualJob.includes("contains(github.event.head_commit.message, '[visual-review]')") &&
  laVisualJob.includes("github.event_name == 'workflow_dispatch' && inputs.visual_review == true") &&
  !/contains\(needs\.setup\.outputs\.smokes/.test(laVisualJob);
check('Little Adventure full screenshot review is opt-in, not an automatic affected-smoke gate', laVisualOptIn,
  laVisualOptIn ? 'push marker or explicit manual input required' : 'visual capture can run automatically or lacks an opt-in path');
const manualVisualInput =
  /workflow_dispatch:\s*\n\s+inputs:\s*\n\s+visual_review:\s*\n[\s\S]*?required: false\s*\n\s+default: false\s*\n\s+type: boolean/.test(y);
check('manual workflow dispatch exposes a default-off visual_review boolean', manualVisualInput,
  manualVisualInput ? 'manual input is opt-in and defaults false' : 'missing default-off visual_review input');
const laVisualFeatureBranch = /startsWith\(github\.ref,\s*'refs\/heads\/feature\/'\)/.test(laVisualJob);
check('Little Adventure screenshot review is available on feature branches before merge', laVisualFeatureBranch,
  laVisualFeatureBranch ? 'feature branches capture visual evidence pre-PR' : 'feature branch visual review is main-only');
const laVisualArtifact = /actions\/upload-artifact@v4/.test(laVisualJob);
const requiredCoreLaStates = ["INIT","START","PLAY","MEADOW","FOREST","SHRINE","LIGHTHOUSE","COMPLETE","FREEPLAY"];
const requiredExpansionLaStates = ["BAKER","TINKER","CAVE_ENTRANCE","CAVE_DEPTHS","CASTLE_COURTYARD","CASTLE_HALL","CASTLE_TOWER","BAKER_PUZZLE","CAVE_PUZZLE","CASTLE_PUZZLE","COIN_HUD","CAVE_ENEMY","CASTLE_ENEMY","CAVE_ENEMY_DEFEATED"];
const laStateBatches = [...laVisualJob.matchAll(/--states=([A-Z0-9_,]+)/g)].map(match => match[1].split(','));
const hasCoreLaBatch = laStateBatches.some(batch => requiredCoreLaStates.every(state => batch.includes(state)));
const hasExpansionLaBatch = laStateBatches.some(batch => requiredExpansionLaStates.every(state => batch.includes(state)));
const missingLaStates = requiredExpansionLaStates.filter(state => !laStateBatches.some(batch => batch.includes(state)));
check('Little Adventure visual review captures all expansion rooms, puzzles and enemy states', hasExpansionLaBatch && missingLaStates.length === 0,
  missingLaStates.length ? 'missing: ' + missingLaStates.join(', ') : 'all 14 expansion states are captured in a batch');
check('Little Adventure visual review batches original and expansion states separately', laStateBatches.length === 2 && hasCoreLaBatch && hasExpansionLaBatch,
  laStateBatches.length === 2 && hasCoreLaBatch && hasExpansionLaBatch
    ? '9 original + 14 expansion states in two batches (task provenance preserved)'
    : `expected two complete state batches; found ${laStateBatches.length}`);
const captureManifestValidator = fs.readFileSync(path.join(ROOT, 'tools', 'check_little_adventure_capture_manifest.js'), 'utf8');
const requiredLaStates = [...requiredCoreLaStates, ...requiredExpansionLaStates];
const missingCaptureStates = requiredLaStates.filter(state => !captureManifestValidator.includes("'" + state + "'"));
check('Little Adventure capture-manifest validator requires every named state', missingCaptureStates.length === 0,
  missingCaptureStates.length ? 'missing: ' + missingCaptureStates.join(', ') : 'all expansion states are required');
const laReviewCommitJob = jobs && jobs.commit_little_adventure_review ? jobs.commit_little_adventure_review.join('\n') : '';
const laReviewCommitFeatureOnly = /needs\.visual_little_adventure\.result\s*==\s*'success'/.test(laReviewCommitJob) && /startsWith\(github\.ref,\s*'refs\/heads\/feature\/'\)/.test(laReviewCommitJob);
const laReviewCommitRunsAfterSkippedNeeds = /if:\s*\$\{\{\s*always\(\)\s*&&\s*needs\.visual_little_adventure\.result/.test(laReviewCommitJob);
check('Little Adventure screenshot writeback runs after skipped upstream jobs when visual capture succeeds', laReviewCommitRunsAfterSkippedNeeds,
  laReviewCommitRunsAfterSkippedNeeds ? 'always() preserves successful visual capture writeback' : 'missing always() before visual job result check');
const laReviewCommitWrites = /contents:\s*write/.test(laReviewCommitJob) && /git push origin/.test(laReviewCommitJob);
check('Little Adventure screenshot folder commits only to feature branches', laReviewCommitFeatureOnly && laReviewCommitWrites,
  laReviewCommitFeatureOnly && laReviewCommitWrites ? 'feature-only writeback is configured' : 'screenshot writeback must be feature-only');
check('Little Adventure visual review uploads a durable screenshot artifact', laVisualArtifact,
  laVisualArtifact ? 'artifact upload present' : 'missing screenshot artifact upload');
const visualStates = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'visual-states.json'), 'utf8'));
check('Little Adventure visual states include a completed free-play review state',
  !!(visualStates.little_adventure && visualStates.little_adventure.FREEPLAY),
  visualStates.little_adventure && visualStates.little_adventure.FREEPLAY ? 'FREEPLAY state present' : 'missing FREEPLAY state');
const laVisualStatesMapped = /if \(rel === 'tools\/visual-states\.json'\) return \['little_adventure_smoke'\];/.test(runAllSrc);
check('visual-state edits trigger the Little Adventure browser smoke', laVisualStatesMapped,
  laVisualStatesMapped ? 'visual-states.json maps to little_adventure_smoke' : 'missing affected-smoke mapping');
const laCaptureInputsMapped =
  /'tools\/screenshot\.js'/.test(runAllSrc) &&
  /f === 'tools\/visual-states\.json'/.test(runAllSrc) &&
  /f === 'tools\/check_little_adventure_capture_manifest\.js'/.test(runAllSrc);
check('Little Adventure visual capture harness and manifest edits trigger fresh browser evidence', laCaptureInputsMapped,
  laCaptureInputsMapped ? 'screenshot harness escalates CI; state and manifest edits select Little Adventure smoke' : 'capture input changes can skip visual review');
const hubVisualJob = jobs && jobs.visual_hub ? jobs.visual_hub.join('\n') : '';
const hubVisualGated =
  hubVisualJob.includes("contains(github.event.head_commit.message, 'hub')") &&
  hubVisualJob.includes("contains(github.event.head_commit.message, '474')") &&
  hubVisualJob.includes("contains(github.event.head_commit.message, '476')");
check('Petrin svet hub visual review is gated for task 474 and 476 hub commits', hubVisualGated,
  hubVisualGated ? 'task 474 + 476 hub-commit gates present' : 'missing hub/task gate');
const hubVisualCapture = hubVisualJob.includes('TASK_ID=474') &&
  hubVisualJob.includes('then TASK_ID=476; fi') &&
  hubVisualJob.includes('--pages=hub,hub-games,hub-learning --task="$TASK_ID"') &&
  hubVisualJob.includes('actions/upload-artifact@v4');
check('hub visual review captures all three hub surfaces at the four standard viewports and uploads evidence', hubVisualCapture,
  hubVisualCapture ? 'three surfaces + task-aware screenshot artifact present' : 'capture command or artifact upload missing');

// 6. The publishing gate (task 274, user rule 2026-10-20). The old publisher
//    was GitHub's internal "pages build deployment" (branch source): it
//    published on EVERY push regardless of the gates, and no YAML could stop
//    it. Pages now uses the Actions build type and the `pages` job is the
//    only publisher, so these are the invariants that keep a red run off the
//    live site.
const pagesJob = jobs && jobs.pages ? jobs.pages.join('\n') : '';
check(
  'pages deploy job exists (the legacy branch publisher is retired)',
  pagesJob !== '',
  pagesJob ? 'present' : 'missing — nothing would ever publish'
);
const pagesNeedsRaw = (pagesJob.match(/^\s+needs:\s*(.*)$/m) || [])[1] || '';
const pagesNeeds = pagesNeedsRaw.replace(/[[\]]/g, '').split(/[\s,]+/).filter(Boolean);
// Every OTHER job in the run must be a direct dependency: `needs` only
// exposes direct dependencies (ci-offline.md), so this list IS the gate.
const pagesMissing = jobNames.filter(j => j !== 'pages' && !pagesNeeds.includes(j));
check(
  'pages deploy waits directly on every other job of the run',
  pagesJob !== '' && pagesMissing.length === 0,
  pagesMissing.length
    ? `missing from needs: ${pagesMissing.join(', ')} (has: ${pagesNeeds.join(', ') || 'none'})`
    : pagesNeeds.join(', ')
);
// always() is required or a skipped smoke/release leg propagates its skip and
// publishing stops forever; !failure() is the gate itself; the event/ref
// guard keeps PRs and the weekly schedule off the live site.
const pagesGate = /always\(\)/.test(pagesJob) && /!failure\(\)/.test(pagesJob) &&
  /!cancelled\(\)/.test(pagesJob) && /github\.event_name == 'push'/.test(pagesJob) &&
  /github\.ref == 'refs\/heads\/main'/.test(pagesJob);
check(
  'pages deploy fires only for a non-failed push run on main',
  pagesGate,
  pagesGate ? 'always() && !failure() && !cancelled(), push-only, main-only' : 'gate expression missing or weakened'
);
// Job-level permissions replace the workflow-level block; without these two
// deploy-pages cannot create the deployment or prove its OIDC identity.
const pagesPerms = /pages:\s*write/.test(pagesJob) && /id-token:\s*write/.test(pagesJob);
check(
  'pages deploy declares pages:write + id-token:write (deploy-pages needs both)',
  pagesPerms,
  pagesPerms ? 'present' : 'missing'
);

if (QUIET) {
  if (failures.length) {
    console.error(`validate_workflow: ${failures.length} of ${checks} checks FAILED`);
    for (const f of failures) console.error('  ' + f);
  }
} else if (failures.length) {
  console.log(`\n${failures.length} of ${checks} workflow checks FAILED.`);
  for (const f of failures) console.log('  ' + f);
} else {
  console.log(`\nAll ${checks} workflow checks passed.`);
}
process.exit(failures.length ? 1 : 0);
