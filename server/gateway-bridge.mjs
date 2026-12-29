import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const HOST = '127.0.0.1';
const PORT = Number(process.env.GOAL_BACKEND_PORT || 8765);
const MAX_BODY = 64 * 1024;
const GATEWAY_PROTOCOL = 'hermes-gateway-v1';
let requestCounter = 0;

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function getAttachInfo() {
  const result = spawnSync('hermes', ['gateway', 'attach', '--json', '--start'], {
    encoding: 'utf8',
    timeout: 75000,
    windowsHide: true,
    env: process.env,
  });

  if (result.error) throw new Error(`Hermes CLI চালানো যায়নি: ${result.error.message}`);
  let info;
  try {
    info = JSON.parse((result.stdout || '').trim());
  } catch {
    const detail = (result.stderr || result.stdout || '').trim().slice(0, 500);
    throw new Error(detail || 'Hermes Gateway attach JSON পাওয়া যায়নি।');
  }
  if (result.status !== 0) {
    throw new Error(info.message || 'Hermes Gateway চালু নেই বা attach করা যাচ্ছে না।');
  }
  if (!info.url || !Array.isArray(info.protocols) || !info.endpoint?.profile_id || !info.endpoint?.instance_id) {
    throw new Error(info.message || 'Gateway attach response অসম্পূর্ণ।');
  }
  return info;
}

function connectGateway(info) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(info.url, info.protocols);
    const timer = setTimeout(() => {
      socket.close();
      reject(new Error('Gateway connection timeout'));
    }, 15000);

    socket.addEventListener('open', () => {
      clearTimeout(timer);
      if (socket.protocol !== GATEWAY_PROTOCOL) {
        socket.close();
        reject(new Error('Hermes Gateway WebSocket protocol mismatch'));
        return;
      }
      resolve(socket);
    }, { once: true });

    socket.addEventListener('error', () => {
      clearTimeout(timer);
      reject(new Error('Hermes Gateway WebSocket connection failed'));
    }, { once: true });
  });
}

async function rpc(socket, method, params = {}, timeoutMs = 30000) {
  const id = String(++requestCounter);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.removeEventListener('message', listener);
      reject(new Error(`Gateway RPC timeout: ${method}`));
    }, timeoutMs);

    const listener = (event) => {
      let frame;
      try { frame = JSON.parse(String(event.data)); } catch { return; }
      if (String(frame.id) !== id) return;
      clearTimeout(timer);
      socket.removeEventListener('message', listener);
      if (frame.error) {
        reject(new Error(frame.error.message || `Gateway RPC error: ${method}`));
      } else {
        resolve(frame.result || {});
      }
    };

    socket.addEventListener('message', listener);
    socket.send(JSON.stringify({ jsonrpc: '2.0', id, method, params }));
  });
}

function waitForCompletion(socket, sessionId, timeoutMs = 180000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.removeEventListener('message', listener);
      reject(new Error('AI উত্তর দিতে বেশি সময় নিচ্ছে। আবার চেষ্টা করুন।'));
    }, timeoutMs);

    const listener = (event) => {
      let frame;
      try { frame = JSON.parse(String(event.data)); } catch { return; }
      const params = frame.params || {};
      if (params.session_id !== sessionId) return;

      if (frame.method === 'message.complete' || params.type === 'message.complete') {
        clearTimeout(timer);
        socket.removeEventListener('message', listener);
        const payload = params.payload || {};
        if (payload.status === 'error') {
          reject(new Error(payload.error || payload.text || 'Hermes agent error'));
          return;
        }
        resolve(payload.text || payload.content || params.text || 'উত্তর সম্পন্ন হয়েছে, কিন্তু টেক্সট পাওয়া যায়নি।');
      } else if (frame.method === 'error' || params.type === 'error' || params.type === 'message.error') {
        clearTimeout(timer);
        socket.removeEventListener('message', listener);
        reject(new Error(params.payload?.message || params.message || 'Hermes agent error'));
      }
    };

    socket.addEventListener('message', listener);
  });
}

async function askHermes(message, existingSessionId) {
  const attach = getAttachInfo();
  const socket = await connectGateway(attach);

  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        socket.removeEventListener('message', onMessage);
        reject(new Error('Gateway ready event পাওয়া যায়নি।'));
      }, 15000);

      const onMessage = (event) => {
        try {
          const frame = JSON.parse(String(event.data));
          if (frame.method === 'gateway.ready' || frame.params?.type === 'gateway.ready') {
            clearTimeout(timer);
            socket.removeEventListener('message', onMessage);
            resolve();
          }
        } catch {}
      };

      socket.addEventListener('message', onMessage);
    });

    // Current Hermes shared-gateway clients describe capabilities before creating a session.
    await rpc(socket, 'runtime.describe', {}, 30000);

    let sessionId = existingSessionId;
    if (sessionId) {
      await rpc(socket, 'session.resume', { session_id: sessionId });
    } else {
      const created = await rpc(socket, 'session.create', { source: 'tui' });
      sessionId = created.session_id || created.session?.session_id || created.id;
      if (!sessionId) throw new Error('Hermes session তৈরি হয়নি।');
    }

    const completion = waitForCompletion(socket, sessionId);
    await rpc(socket, 'prompt.submit', {
      session_id: sessionId,
      text: message,
      submission_id: randomUUID(),
    });
    const reply = await completion;
    return { sessionId, reply };
  } finally {
    socket.close();
  }
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > MAX_BODY) throw new Error('Request too large');
  }
  return JSON.parse(body || '{}');
}

const server = createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    return json(res, 200, { ok: true, backend: 'ready', hermes: 'checked-on-send' });
  }

  if (req.method === 'POST' && req.url === '/api/chat') {
    try {
      const body = await readBody(req);
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const sessionId = typeof body.sessionId === 'string' ? body.sessionId : null;
      if (!message) return json(res, 400, { error: 'একটি মেসেজ লিখুন।' });
      if (message.length > 12000) return json(res, 413, { error: 'মেসেজটি অনেক বড়।' });
      const result = await askHermes(message, sessionId);
      return json(res, 200, { ...result });
    } catch (error) {
      return json(res, 502, { error: error instanceof Error ? error.message : 'Backend error' });
    }
  }

  return json(res, 404, { error: 'Not found' });
});

server.listen(PORT, HOST, () => {
  process.stdout.write(`Goal backend listening on http://${HOST}:${PORT}\\n`);
});
