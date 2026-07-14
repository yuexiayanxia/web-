import { spawn, ChildProcess } from 'child_process';
import { join } from 'path';

let serverProcess: ChildProcess | null = null;
const BACKEND_URL = 'http://localhost:3001';
const TEST_DB = join(__dirname, '..', 'data', 'test.db');

async function waitForServer(url: string, timeout = 30000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(url + '/api/v1/tournaments');
      if (res.ok) return true;
    } catch {
      // server not ready yet
    }
    await new Promise(r => setTimeout(r, 500));
  }
  return false;
}

export async function ensureServer() {
  // Check if a server is already running externally
  const isRunning = await waitForServer(BACKEND_URL, 3000);
  if (isRunning) {
    console.log('[setup] Using existing server on port 3001');
    return;
  }

  // Clean old test database so seeding runs fresh
  const fs = await import('fs');
  try { fs.unlinkSync(TEST_DB); } catch { /* doesn't exist yet */ }

  console.log('[setup] Starting backend server with test database:', TEST_DB);

  // Use compiled dist/app.js which sets up NODE_PATH and starts the MidwayJS Koa server
  serverProcess = spawn('node', ['dist/app.js'], {
    cwd: join(__dirname, '..'),
    env: {
      ...process.env,
      PORT: '3001',
      DB_PATH: TEST_DB,
    },
    stdio: 'pipe',
  });

  serverProcess.stdout?.on('data', (data) => {
    console.log('[backend stdout]', data.toString().trim());
  });

  serverProcess.stderr?.on('data', (data) => {
    console.error('[backend stderr]', data.toString().trim());
  });

  serverProcess.on('exit', (code) => {
    console.log(`[setup] Backend process exited with code ${code}`);
  });

  const ready = await waitForServer(BACKEND_URL, 30000);
  if (!ready) {
    serverProcess.kill('SIGTERM');
    serverProcess = null;
    throw new Error('Backend server failed to start within timeout');
  }

  console.log('[setup] Backend server ready');
}

export async function stopServer() {
  if (serverProcess) {
    serverProcess.kill('SIGTERM');
    serverProcess = null;
    console.log('[setup] Backend process stopped');
  }
}

export const BASE_URL = BACKEND_URL;

export async function apiCall(path: string, options: RequestInit = {}): Promise<any> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  });
  const text = await res.text();
  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    // Server returned non-JSON (likely an HTML error page)
    console.error('[apiCall] Non-JSON response:', text.slice(0, 500));
    body = { _raw: text, _error: 'Server returned non-JSON response' };
  }
  return { status: res.status, body, headers: res.headers };
}

export async function registerUser(username: string, email: string, password: string): Promise<string> {
  const { body } = await apiCall('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
  return body.token;
}

export async function loginUser(email: string, password: string): Promise<string> {
  const { body } = await apiCall('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return body.token;
}

export async function authHeader(token: string): Promise<Record<string, string>> {
  return { Authorization: `Bearer ${token}` };
}
