// Cloudflare Worker entry (TypeScript)

// Minimal ambient types to avoid external dependencies
type KVNamespace = {
  get: (key: string, opts?: { type?: 'text' | 'json' | 'arrayBuffer' }) => Promise<any>;
  put: (key: string, value: string, opts?: { expiration?: number; expirationTtl?: number; metadata?: any }) => Promise<void>;
};

type ExecutionContext = {
  waitUntil: (p: Promise<any>) => void;
  passThroughOnException: () => void;
};

export interface Env {
  VERSION: string;
  AUTH_MODE?: 'basic' | 'open' | 'access';
  ADMIN_BASIC_USER?: string;
  ADMIN_BASIC_PASS?: string;
  REALTIME_BASE_URL?: string;
  REALTIME_SECRET?: string;
  FD_CONFIG: KVNamespace;
  FD_LOGS: KVNamespace;
}

type Handler = (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response> | Response;

// Simple in-memory cache for debug flag (per isolate)
let debugCache: { value: boolean; ts: number } | null = null;
const DEBUG_TTL_MS = 10_000;
const DEBUG_KEY = 'DEBUG_ENABLED';

async function getDebug(env: Env): Promise<boolean> {
  const now = Date.now();
  if (debugCache && now - debugCache.ts < DEBUG_TTL_MS) return debugCache.value;
  try {
    const v = await env.FD_CONFIG.get(DEBUG_KEY, { type: 'text' });
    const value = v === '1' || v === 'true';
    debugCache = { value, ts: now };
    return value;
  } catch {
    return false;
  }
}

async function setDebug(env: Env, on: boolean): Promise<void> {
  await env.FD_CONFIG.put(DEBUG_KEY, on ? '1' : '0');
  debugCache = { value: on, ts: Date.now() };
}

function cspHeaders(isAdmin: boolean): HeadersInit {
  const adminDirectives = isAdmin ? " connect-src 'self' https: wss:" : '';
  const csp = "default-src 'none'; frame-ancestors 'none'; object-src 'none';" + adminDirectives;
  return {
    'Content-Security-Policy': csp,
  };
}

function json(body: unknown, init?: ResponseInit & { admin?: boolean }): Response {
  const headers: Record<string, string> = {
    'content-type': 'application/json; charset=utf-8',
    ...cspHeaders(!!init?.admin),
  } as any;
  return new Response(JSON.stringify(body, null, 2), { status: init?.status ?? 200, headers });
}

function unauthorized(realm = 'Admin'): Response {
  return new Response('Unauthorized', {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${realm}", charset="UTF-8"`,
      ...cspHeaders(true),
    },
  });
}

function notFound(): Response {
  return new Response('Not Found', { status: 404, headers: cspHeaders(false) });
}

function parseBasicAuth(header: string | null): { user: string; pass: string } | null {
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  if (!/^basic$/i.test(scheme || '')) return null;
  try {
    const decoded = atob(token || '');
    const idx = decoded.indexOf(':');
    if (idx === -1) return null;
    return { user: decoded.slice(0, idx), pass: decoded.slice(idx + 1) };
  } catch {
    return null;
  }
}

function requireBasicAuth(req: Request, env: Env): boolean {
  if ((env.AUTH_MODE || 'basic') !== 'basic') return true; // open/access not implemented here
  const creds = parseBasicAuth(req.headers.get('Authorization'));
  if (!creds) return false;
  return creds.user === env.ADMIN_BASIC_USER && creds.pass === env.ADMIN_BASIC_PASS;
}

async function log(env: Env, level: 'info' | 'debug' | 'error', message: string, extra?: Record<string, unknown>) {
  const entry = { ts: new Date().toISOString(), level, message, ...extra };
  if (level !== 'debug') console.log(JSON.stringify(entry));
  else if (await getDebug(env)) console.log(JSON.stringify(entry));
  // Optional: also write to KV for simple log capture (best-effort, avoid hot path). No await.
  const key = `log:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;
  env.FD_LOGS.put(key, JSON.stringify(entry), { expirationTtl: 86400 }).catch(() => {});
}

const health: Handler = async (req, env) => {
  const cf = (req as any).cf as { colo?: string } | undefined;
  await log(env, 'info', 'health', { colo: cf?.colo });
  return json({ ok: true, ts: new Date().toISOString(), version: env.VERSION, colo: cf?.colo });
};

const adminDiag: Handler = async (req, env) => {
  if (!requireBasicAuth(req, env)) return unauthorized();
  const cf = (req as any).cf as { colo?: string } | undefined;
  const debug = await getDebug(env);
  const info: Record<string, unknown> = {
    version: env.VERSION,
    colo: cf?.colo,
    debug,
  };
  if (env.REALTIME_BASE_URL) info.realtimeBaseUrl = env.REALTIME_BASE_URL;
  return json(info, { admin: true });
};

const adminDebugGet: Handler = async (req, env) => {
  if (!requireBasicAuth(req, env)) return unauthorized();
  return json({ debug: await getDebug(env) }, { admin: true });
};

const adminDebugSet: Handler = async (req, env) => {
  if (!requireBasicAuth(req, env)) return unauthorized();
  const url = new URL(req.url);
  const on = url.searchParams.get('on');
  const value = on === '1' || on === 'true' || on === 'yes';
  await setDebug(env, value);
  return json({ debug: await getDebug(env) }, { admin: true });
};

function route(pathname: string): 'health' | 'admin:diag' | 'admin:debug.get' | 'admin:debug.set' | 'notfound' {
  if (pathname === '/' || pathname === '/health') return 'health';
  if (pathname === '/admin/diag') return 'admin:diag';
  if (pathname === '/admin/debug.get') return 'admin:debug.get';
  if (pathname === '/admin/debug.set') return 'admin:debug.set';
  return 'notfound';
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    switch (route(url.pathname)) {
      case 'health':
        return health(request, env, ctx);
      case 'admin:diag':
        return adminDiag(request, env, ctx);
      case 'admin:debug.get':
        return adminDebugGet(request, env, ctx);
      case 'admin:debug.set':
        return adminDebugSet(request, env, ctx);
      default:
        return notFound();
    }
  },
};
