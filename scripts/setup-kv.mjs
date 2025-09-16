#!/usr/bin/env node
import { execFile } from 'child_process';
import { promises as fs } from 'fs';
import { promisify } from 'util';
const pexec = promisify(execFile);

// Usage: node scripts/setup-kv.mjs <binding> <title>
// Example: node scripts/setup-kv.mjs FD_CONFIG my-worker-FD_CONFIG

async function main() {
  const [binding, title] = process.argv.slice(2);
  if (!binding || !title) {
    console.error('Usage: node scripts/setup-kv.mjs <binding> <title>');
    process.exit(1);
  }
  console.log(`[setup-kv] Creating namespace for ${binding} with title ${title} ...`);
  const { stdout } = await pexec('wrangler', ['kv', 'namespace', 'create', title, '--json'], { encoding: 'utf8' });
  const data = JSON.parse(stdout);
  const id = data?.id || data?.result?.id;
  if (!id) {
    console.error('Could not parse KV id from Wrangler output:', stdout);
    process.exit(1);
  }
  console.log(`[setup-kv] Created KV id=${id}. Updating wrangler.toml ...`);
  const tomlPath = 'wrangler.toml';
  const toml = await fs.readFile(tomlPath, 'utf8');
  const lines = toml.split(/\r?\n/);
  let inKvBlock = false;
  let currentBinding = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('[[kv_namespaces]]')) {
      inKvBlock = true;
      currentBinding = null;
      continue;
    }
    if (inKvBlock && line.trim().startsWith('binding')) {
      const m = line.match(/binding\s*=\s*"([^"]+)"/);
      if (m) currentBinding = m[1];
    }
    if (inKvBlock && line.trim().startsWith('id') && currentBinding === binding) {
      lines[i] = `id = "${id}"`;
      inKvBlock = false;
      currentBinding = null;
    }
    if (line.trim() === '' && inKvBlock) {
      inKvBlock = false;
      currentBinding = null;
    }
  }
  await fs.writeFile(tomlPath, lines.join('\n'), 'utf8');
  console.log(`[setup-kv] Updated wrangler.toml for binding ${binding}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

