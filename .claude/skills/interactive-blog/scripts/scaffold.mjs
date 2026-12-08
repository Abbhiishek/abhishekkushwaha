#!/usr/bin/env node
// Creates placeholder widgets for a new post and registers them, so parallel
// agents never have to touch the shared registry.
//
//   node .claude/skills/interactive-blog/scripts/scaffold.mjs <folder> <Component>=<widget-name> [...]
//   node .claude/skills/interactive-blog/scripts/scaffold.mjs redis RedisEviction=redis-eviction
//
// Idempotent: existing files and registry entries are left alone.
// Run from the repo root.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [folder, ...pairs] = process.argv.slice(2);

function fail(msg) {
  console.error(`scaffold: ${msg}`);
  console.error(
    'usage: scaffold.mjs <folder> <Component>=<widget-name> [...]'
  );
  process.exit(1);
}

if (!folder || !/^[a-z0-9-]+$/.test(folder)) {
  fail('folder must be lowercase letters, digits or dashes');
}
if (pairs.length === 0) fail('give at least one <Component>=<widget-name>');

const widgets = pairs.map((p) => {
  const [comp, name] = p.split('=');
  if (!/^[A-Z][A-Za-z0-9]*$/.test(comp ?? '')) {
    fail(`"${comp}" must be a PascalCase component name`);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name ?? '')) {
    fail(`"${name}" must be a kebab-case widget name`);
  }
  return { comp, name };
});

const root = process.cwd();
const widgetsDir = join(root, 'components', 'blog', 'widgets');
const indexPath = join(widgetsDir, 'index.ts');
if (!existsSync(indexPath)) {
  fail(`no ${indexPath}; run this from the repo root`);
}

// 1. Placeholder components.
const dir = join(widgetsDir, folder);
mkdirSync(dir, { recursive: true });
for (const { comp } of widgets) {
  const file = join(dir, `${comp}.tsx`);
  if (existsSync(file)) {
    console.log(`kept      ${folder}/${comp}.tsx (already exists)`);
    continue;
  }
  writeFileSync(
    file,
    `'use client';\n\n// Placeholder: being built.\nexport function ${comp}() {\n  return null;\n}\n`
  );
  console.log(`created   ${folder}/${comp}.tsx`);
}

// 2. Registry: imports after the last import, entries before the closing brace.
const raw = readFileSync(indexPath, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
let src = raw.replace(/\r\n/g, '\n');

for (const { comp, name } of widgets) {
  const importLine = `import { ${comp} } from './${folder}/${comp}';`;
  if (src.includes(`'${name}':`)) {
    console.log(`kept      '${name}' (already registered)`);
    continue;
  }
  if (!src.includes(importLine)) {
    const lastImport = [...src.matchAll(/^import .*;$/gm)].pop();
    if (!lastImport) fail('could not find the imports in index.ts');
    const at = lastImport.index + lastImport[0].length;
    src = `${src.slice(0, at)}\n${importLine}${src.slice(at)}`;
  }
  const close = src.lastIndexOf('};');
  if (close === -1) fail('could not find the end of the widgets map');
  src = `${src.slice(0, close)}  '${name}': ${comp},\n${src.slice(close)}`;
  console.log(`registered '${name}' -> ${comp}`);
}

writeFileSync(indexPath, src.replace(/\n/g, eol));

console.log('\nIn the post, on its own line:');
for (const { name } of widgets) console.log(`  {{widget:${name}}}`);
