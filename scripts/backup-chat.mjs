#!/usr/bin/env node
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
import readline from 'readline/promises';

const log = (...a) => console.log('[chat-backup]', ...a);

async function exists(p) { try { await fs.stat(p); return true; } catch { return false; } }

async function findChatStores() {
  const base = path.join(os.homedir(), 'Library', 'Application Support', 'Code', 'User', 'globalStorage');
  if (!(await exists(base))) return [];
  const entries = await fs.readdir(base);
  const hits = entries.filter(e => /chatgpt/i.test(e));
  return hits.map(e => path.join(base, e));
}

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const e of entries) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) await copyDir(s, d);
    else if (e.isFile()) await fs.copyFile(s, d);
  }
}

async function main() {
  const stores = await findChatStores();
  if (stores.length === 0) {
    console.error('No chatgpt-related globalStorage folder found.');
    process.exit(1);
  }
  let store = stores[0];
  if (stores.length > 1) {
    log('Multiple candidates found:');
    stores.forEach((s, i) => console.log(`${i + 1}. ${s}`));
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question('Choose number: ');
    rl.close();
    const idx = Math.max(1, Math.min(stores.length, parseInt(answer, 10) || 1)) - 1;
    store = stores[idx];
  }

  const outBase = path.join(process.cwd(), 'chat-backups');
  await fs.mkdir(outBase, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const out = path.join(outBase, ts);
  log('Copying from', store, 'to', out);
  await copyDir(store, out);

  const latest = path.join(outBase, 'latest');
  try { await fs.rm(latest, { recursive: true, force: true }); } catch {}
  try { await fs.symlink(ts, latest); }
  catch { await fs.mkdir(latest, { recursive: true }); }

  log('Done. Backup at:', out);
}

main().catch(err => { console.error(err); process.exit(1); });

