'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const REVIEW_DIR = path.join(ROOT, 'resources', 'General_reviews', 'Screenshot_Review');
const MANIFEST_PATH = path.join(REVIEW_DIR, 'capture-manifest.json');
const STATES = ['BASELINE', 'INIT', 'START', 'PLAY', 'MEADOW', 'FOREST', 'SHRINE', 'LIGHTHOUSE', 'COMPLETE', 'FREEPLAY', 'BAKER', 'TINKER', 'CAVE_ENTRANCE', 'CAVE_DEPTHS', 'CASTLE_COURTYARD', 'CASTLE_HALL', 'CASTLE_TOWER', 'BAKER_PUZZLE', 'CAVE_PUZZLE', 'CASTLE_PUZZLE', 'COIN_HUD', 'CAVE_ENEMY', 'CASTLE_ENEMY', 'CAVE_ENEMY_DEFEATED'];
const VIEWPORTS = {
  'phone-portrait': { width: 390, height: 844 },
  'phone-landscape': { width: 844, height: 390 },
  'tablet-portrait': { width: 820, height: 1180 },
  'tablet-landscape': { width: 1180, height: 820 },
};

function fail(message) {
  console.error(`FAIL Little Adventure capture manifest: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(MANIFEST_PATH)) fail('capture-manifest.json is missing');
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const currentCommit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();

if (manifest.schemaVersion !== 1 || manifest.mode !== 'review' || manifest.reviewName !== 'Screenshot_Review') {
  fail('unexpected schema, mode, or review name');
}
if (manifest.commitSha !== currentCommit) fail(`manifest commit ${manifest.commitSha} does not match HEAD ${currentCommit}`);
if (!Array.isArray(manifest.pageSet) || !manifest.pageSet.includes('little_adventure')) fail('Little Adventure is missing from pageSet');
if (!manifest.browser || typeof manifest.browser.product !== 'string') fail('browser provenance is missing');
if (!Number.isFinite(Date.parse(manifest.generatedAt))) fail('generatedAt is not a valid timestamp');

const viewportKeys = Object.keys(VIEWPORTS).sort();
if (JSON.stringify(Object.keys(manifest.viewports || {}).sort()) !== JSON.stringify(viewportKeys)) {
  fail('manifest does not contain exactly the four required viewports');
}
for (const [size, expected] of Object.entries(VIEWPORTS)) {
  const actual = manifest.viewports[size];
  if (!actual || actual.width !== expected.width || actual.height !== expected.height) {
    fail(`viewport dimensions are incorrect for ${size}`);
  }
}

if (!Array.isArray(manifest.screenshots) || manifest.screenshots.length !== STATES.length * viewportKeys.length) {
  fail(`expected ${STATES.length * viewportKeys.length} entries, found ${manifest.screenshots?.length ?? 'none'}`);
}

const seen = new Set();
const manifestFiles = new Set();
for (const item of manifest.screenshots) {
  if (item.page !== 'little_adventure') fail(`unexpected page in manifest: ${item.page}`);
  const rawState = Array.isArray(item.state) ? (item.state.length === 1 ? item.state[0] : null) : item.state;
  if (Array.isArray(item.state) && item.state.length !== 1) fail(`invalid state value for ${item.file}`);
  const state = rawState || 'BASELINE';
  if (!STATES.includes(state)) fail(`unexpected state ${state} in ${item.file}`);
  if (!Object.prototype.hasOwnProperty.call(VIEWPORTS, item.size)) fail(`unexpected viewport ${item.size} in ${item.file}`);
  const key = `${state}:${item.size}`;
  if (seen.has(key)) fail(`duplicate capture for ${key}`);
  seen.add(key);

  const expectedFile = state === 'BASELINE'
    ? `little_adventure_${item.size}.png`
    : `little_adventure__${item.size}__${state}.png`;
  if (item.file !== expectedFile) fail(`unexpected filename for ${key}: ${item.file}`);

  const filePath = path.join(REVIEW_DIR, item.file);
  if (!fs.existsSync(filePath)) fail(`image file is missing: ${item.file}`);
  const stat = fs.statSync(filePath);
  if (!Number.isInteger(item.bytes) || stat.size !== item.bytes) fail(`byte count mismatch for ${item.file}`);
  const expectedSize = VIEWPORTS[item.size];
  if (item.width !== expectedSize.width || item.height !== expectedSize.height) {
    fail(`dimension mismatch for ${item.file}`);
  }
  manifestFiles.add(item.file);
}

for (const state of STATES) {
  for (const size of viewportKeys) {
    if (!seen.has(`${state}:${size}`)) fail(`missing capture for ${state} at ${size}`);
  }
}

const diskFiles = fs.readdirSync(REVIEW_DIR)
  .filter(file => /^little_adventure(?:__|_).+\.png$/.test(file))
  .sort();
if (diskFiles.length !== manifestFiles.size) {
  fail(`found ${diskFiles.length} Little Adventure PNGs on disk but ${manifestFiles.size} manifest entries`);
}
for (const file of diskFiles) if (!manifestFiles.has(file)) fail(`unlisted Little Adventure PNG: ${file}`);

console.log(`PASS Little Adventure capture manifest: ${manifestFiles.size} images, ${STATES.length} states, ${viewportKeys.length} viewports, commit ${currentCommit.slice(0, 7)}`);
