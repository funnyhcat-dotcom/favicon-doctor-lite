#!/usr/bin/env node
import path from 'node:path';
import { readHtml, auditFavicons, formatReport } from '../src/index.js';

function help() {
  return `favicon-doctor-lite\n\nAudit favicon and app icon tags in HTML before launching a site.\n\nUsage:\n  favicon-doctor-lite <index.html> [options]\n  favicon-doctor <index.html> [options]\n\nOptions:\n  --root <public-dir>            Check referenced /assets exist under this root\n  --format <text|json|markdown> Output format (default: text)\n  --fail-on <none|warn|error>   Exit non-zero for warnings/errors (default: none)\n  -h, --help                    Show help\n\nExamples:\n  favicon-doctor-lite dist/index.html --root dist\n  favicon-doctor index.html --fail-on warn\n  favicon-doctor index.html --format markdown > FAVICON_AUDIT.md\n`;
}
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help') || !args.length) { process.stdout.write(help()); process.exit(0); }
let file = null, root = '', format = 'text', failOn = 'none';
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--root') root = args[++i] || '';
  else if (a === '--format') format = args[++i] || format;
  else if (a === '--fail-on') failOn = args[++i] || failOn;
  else if (!a.startsWith('-') && !file) file = a;
  else { console.error(`Unknown option: ${a}`); process.exit(2); }
}
if (!['text', 'json', 'markdown'].includes(format)) { console.error('Invalid --format'); process.exit(2); }
if (!['none', 'warn', 'error'].includes(failOn)) { console.error('Invalid --fail-on'); process.exit(2); }
try {
  const report = auditFavicons(readHtml(file), { root: root ? path.resolve(root) : '' });
  process.stdout.write(formatReport(report, format));
  if (failOn === 'error' && report.summary.errors) process.exit(1);
  if (failOn === 'warn' && (report.summary.errors || report.summary.warnings)) process.exit(1);
} catch (err) {
  console.error(`favicon-doctor-lite: ${err.message}`);
  process.exit(1);
}
