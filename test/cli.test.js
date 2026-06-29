import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('CLI emits valid JSON', () => {
  const r = spawnSync(process.execPath, ['bin/favicon-doctor-lite.js', 'examples/bad/index.html', '--format', 'json'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.ok(JSON.parse(r.stdout).summary.warnings >= 1);
});

test('CLI can check root files', () => {
  const r = spawnSync(process.execPath, ['bin/favicon-doctor-lite.js', 'examples/good/index.html', '--root', 'examples/good'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /healthy/);
});
