import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const frontend = resolve(fileURLToPath(new URL('..', import.meta.url)));
const backend = resolve(frontend, '..', 'zulu-fund-backend');
const python = resolve(backend, process.platform === 'win32' ? '.venv-local/Scripts/python.exe' : '.venv-local/bin/python');
const children = [];
function stop(code) {
  for (const child of children) child.kill();
  process.exit(code);
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(0));
function start(args, cwd, env) {
  const child = spawn(args[0], args.slice(1), { cwd, env, stdio: 'inherit' });
  children.push(child);
  child.on('error', err => { console.error(err.message); stop(1); });
  child.on('exit', code => stop(code ?? 1));
}
function uv(...args) {
  const result = spawnSync('uv', args, { cwd: backend, stdio: 'inherit' });
  if (result.error) throw new Error('Install uv and reopen the terminal. ' + result.error.message);
  if (result.status !== 0) throw new Error('Python setup failed. See the uv output above.');
}
async function checkPort(port) {
  await new Promise((ok, fail) => {
    const server = createServer();
    server.once('error', () => fail(new Error('Port ' + port + ' unavailable. Stop the existing local server and retry.')));
    server.listen(port, '127.0.0.1', () => server.close(ok));
  });
}
try {
  const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
  if (!existsSync(resolve(backend, 'main.py'))) throw new Error('Extract the full package, including zulu-fund-backend.');
  await checkPort(3000);
  await checkPort(8000);
  if (!existsSync(python)) uv('venv', '--python', '3.12', '.venv-local');
  uv('pip', 'install', '--python', python, '-r', 'requirements-runtime.txt');
  const env = {...process.env, ZULU_FUND_REQUIRE_AUTH:'1'};
  if (existsSync(resolve(backend,'.env'))) process.loadEnvFile(resolve(backend,'.env'));
  start([python, '-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000'], backend,
        {...process.env, ZULU_FUND_REQUIRE_AUTH:'1'});
  const deadline = Date.now() + 60000;
  while (true) {
    const res = await fetch('http://127.0.0.1:8000/health',{signal:AbortSignal.timeout(2500)}).catch(() => null);
    if (res?.ok && (await res.json()).status === 'ok') break;
    if (Date.now() > deadline) throw new Error('FastAPI did not become healthy on port 8000. Check the database and server logs.');
    await delay(350);
  }
  console.log('FastAPI ready. When Next.js is ready, open http://localhost:3000/login');
  start([process.execPath, next, 'dev', '-H', '127.0.0.1', '-p', '3000'], frontend,
        {...env, ZULU_API_ORIGIN:'http://127.0.0.1:8000'});
} catch (err) {
  console.error(err.message);
  stop(1);
}
