import fs from 'node:fs';
import path from 'node:path';

function attr(tag, name) {
  const re = new RegExp(`${name}\\s*=\\s*(["'])(.*?)\\1`, 'i');
  return tag.match(re)?.[2] || '';
}

export function parseIconTags(html) {
  const links = [...String(html).matchAll(/<link\b[^>]*>/gi)].map(m => m[0]);
  const icons = [];
  let manifest = '';
  let themeColor = '';
  for (const tag of links) {
    const rel = attr(tag, 'rel').toLowerCase();
    const href = attr(tag, 'href');
    const sizes = attr(tag, 'sizes');
    const type = attr(tag, 'type');
    if (rel === 'manifest') manifest = href;
    if (rel.includes('icon') || rel.includes('apple-touch-icon')) icons.push({ rel, href, sizes, type });
  }
  const theme = String(html).match(/<meta\b[^>]*name=["']theme-color["'][^>]*>/i)?.[0];
  if (theme) themeColor = attr(theme, 'content');
  return { icons, manifest, themeColor };
}

export function auditFavicons(html, options = {}) {
  const parsed = parseIconTags(html);
  const findings = [];
  const root = options.root || '';
  if (!parsed.icons.length) findings.push(err('missing_icons', 'No favicon/icon link tags found.', 'Add favicon link tags in <head>.'));
  const hasSvg = parsed.icons.some(i => /svg/i.test(i.type) || /\.svg($|\?)/i.test(i.href));
  const hasPng = parsed.icons.some(i => /png/i.test(i.type) || /\.png($|\?)/i.test(i.href));
  const hasIco = parsed.icons.some(i => /\.ico($|\?)/i.test(i.href));
  const hasApple = parsed.icons.some(i => i.rel.includes('apple-touch-icon'));
  if (!hasSvg && !hasPng && !hasIco) findings.push(warn('unknown_icon_format', 'No SVG, PNG, or ICO icon detected.', 'Use SVG/PNG/ICO favicon assets.'));
  if (!hasApple) findings.push(warn('missing_apple_touch_icon', 'No apple-touch-icon found.', 'Add <link rel="apple-touch-icon" href="/apple-touch-icon.png">.'));
  if (!parsed.manifest) findings.push(warn('missing_manifest', 'No web app manifest link found.', 'Add <link rel="manifest" href="/site.webmanifest"> if this is an app/site.'));
  if (!parsed.themeColor) findings.push(warn('missing_theme_color', 'No theme-color meta tag found.', 'Add <meta name="theme-color" content="#...">.'));
  for (const icon of parsed.icons) {
    if (!icon.href) findings.push(err('icon_missing_href', `${icon.rel} icon has no href.`, 'Add an href.'));
    if (icon.href && !icon.href.startsWith('/') && !/^https?:\/\//i.test(icon.href) && !icon.href.startsWith('./') && !icon.href.startsWith('../')) findings.push(warn('suspicious_relative_href', `Icon href looks unusual: ${icon.href}`, 'Use /favicon.svg or a clear relative path.'));
    if (/png/i.test(icon.href + icon.type) && !icon.sizes) findings.push(warn('png_missing_sizes', `PNG icon ${icon.href} has no sizes attribute.`, 'Add sizes like 32x32 or 180x180.'));
    if (root && icon.href && icon.href.startsWith('/')) {
      const file = path.join(root, icon.href);
      if (!fs.existsSync(file)) findings.push(warn('icon_file_missing', `Icon file not found: ${icon.href}`, 'Create the asset or fix href.'));
    }
  }
  if (root && parsed.manifest?.startsWith('/') && !fs.existsSync(path.join(root, parsed.manifest))) findings.push(warn('manifest_file_missing', `Manifest file not found: ${parsed.manifest}`, 'Create the manifest or fix href.'));
  return { parsed, findings, summary: { errors: findings.filter(f => f.level === 'error').length, warnings: findings.filter(f => f.level === 'warning').length }, ok: findings.every(f => f.level !== 'error') };
}
function err(code, message, fix) { return { level: 'error', code, message, fix }; }
function warn(code, message, fix) { return { level: 'warning', code, message, fix }; }

export function formatReport(report, format = 'text') {
  if (format === 'json') return `${JSON.stringify(report, null, 2)}\n`;
  if (format === 'markdown') {
    const lines = ['# Favicon Doctor Report', '', `Summary: ${report.summary.errors} errors, ${report.summary.warnings} warnings`, '', `Icons: ${report.parsed.icons.length}`, `Manifest: ${report.parsed.manifest || 'missing'}`, `Theme color: ${report.parsed.themeColor || 'missing'}`, ''];
    if (!report.findings.length) lines.push('✅ Favicon/app icon setup looks healthy.');
    for (const f of report.findings) lines.push(`- **${f.level}** \`${f.code}\`: ${f.message} ${f.fix}`);
    return `${lines.join('\n')}\n`;
  }
  const lines = [`Favicon Doctor: ${report.summary.errors} errors, ${report.summary.warnings} warnings`, `Icons: ${report.parsed.icons.length} · Manifest: ${report.parsed.manifest || 'missing'} · Theme color: ${report.parsed.themeColor || 'missing'}`];
  if (!report.findings.length) lines.push('✓ Favicon/app icon setup looks healthy.');
  for (const f of report.findings) lines.push(`${f.level === 'error' ? '✖' : '~'} ${f.level} ${f.code} — ${f.message}\n  fix: ${f.fix}`);
  return `${lines.join('\n')}\n`;
}
export function readHtml(file) { return fs.readFileSync(file, 'utf8'); }
