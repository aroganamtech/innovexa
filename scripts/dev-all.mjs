import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWin = process.platform === 'win32';
const children = [];
let isShuttingDown = false;

function isPortOpen(port) {
  const check = (host) =>
    new Promise((resolve) => {
      const s = net.createConnection({ port, host });
      s.once('connect', () => {
        s.destroy();
        resolve(true);
      });
      s.once('error', () => {
        s.destroy();
        resolve(false);
      });
    });

  return check('127.0.0.1').then((res) => (res ? true : check('::1')));
}

function freePort(port) {
  if (isWin) {
    try {
      const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      for (const line of out.split('\n')) {
        if (line.includes('LISTENING') || line.includes('Listen')) {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];
          if (pid && !isNaN(pid) && Number(pid) !== process.pid) {
            try {
              execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
              console.log(`[dev] Freed busy port ${port} (terminated previous process PID ${pid})`);
            } catch {
              // ignore
            }
          }
        }
      }
    } catch {
      // ignore
    }
  }
}

function waitForPort(port, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const check = async () => {
      if (await isPortOpen(port)) return resolve(true);
      if (Date.now() - start > timeoutMs) return resolve(false);
      setTimeout(check, 250);
    };
    check();
  });
}

function readMongoUriFromEnv() {
  try {
    const envPath = path.join(root, 'erp-backend', '.env');
    if (!fs.existsSync(envPath)) return '';
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (trimmed.startsWith('MONGODB_URI=')) {
        return trimmed.slice('MONGODB_URI='.length).trim();
      }
    }
  } catch {
    /* ignore */
  }
  return '';
}

async function ensureMongoDB() {
  const uri = readMongoUriFromEnv();
  if (uri.startsWith('mongodb+srv://')) {
    console.log('[dev] Using MongoDB Atlas connection from erp-backend/.env');
    return true;
  }
  const mongoUp = await isPortOpen(27017);
  if (mongoUp) {
    console.log('[dev] MongoDB is running on 127.0.0.1:27017');
    return true;
  }
  console.warn('[dev] Notice: Local MongoDB not detected on 127.0.0.1:27017. Ensure MongoDB is running or configure Atlas MONGODB_URI.');
  return false;
}

function shutdown(code = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  for (const c of children) {
    try {
      c.kill();
    } catch {
      /* ignore */
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

function startBackend() {
  if (isShuttingDown) return;
  console.log('[dev] Starting DATA BANK ERP backend on http://127.0.0.1:4000 ...');
  const backend = spawn(process.execPath, ['--watch', 'src/server.js'], {
    cwd: path.join(root, 'erp-backend'),
    stdio: 'inherit',
  });
  children.push(backend);

  backend.on('exit', (code) => {
    if (isShuttingDown) return;
    if (code && code !== 0) {
      console.warn(`[dev] ERP backend exited with code ${code}. Auto-restarting in 2s...`);
      setTimeout(() => {
        if (!isShuttingDown) startBackend();
      }, 2000);
    }
  });
}

async function main() {
  await ensureMongoDB();

  freePort(55764);

  const backendUp = await isPortOpen(4000);
  if (!backendUp) {
    startBackend();
    await waitForPort(4000, 15000);
  } else {
    console.log('[dev] DATA BANK ERP backend already running on http://127.0.0.1:4000');
  }

  console.log('[dev] Starting Vite frontend on http://localhost:55764 ...');
  const viteCli = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
  const vite = spawn(process.execPath, [viteCli, '--port', '55764', '--strictPort', '--host', 'localhost'], {
    cwd: root,
    stdio: 'inherit',
    shell: false,
  });
  children.push(vite);
  vite.on('exit', (code) => shutdown(code || 0));
}

main();
