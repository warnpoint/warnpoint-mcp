#!/usr/bin/env node
// WARNPOINT MCP server, stdio edition.
// Runs locally for MCP clients that start servers as a process (Claude Desktop, Cursor, Glama, Docker...).
// It speaks MCP over stdin/stdout and answers every tool call with live data from WARNPOINT's public,
// read-only API at https://warnpoint.com/mcp. No API key, no dependencies, Node 18+.
//
//   npx -y github:warnpoint/warnpoint-mcp
//
// Env: WARNPOINT_URL (default https://warnpoint.com/mcp), WARNPOINT_TIMEOUT_MS (default 20000).

import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';

const REMOTE = process.env.WARNPOINT_URL || 'https://warnpoint.com/mcp';
const TIMEOUT = Number(process.env.WARNPOINT_TIMEOUT_MS) || 20000;
const PKG = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];

const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');
const log = (...a) => process.stderr.write('[warnpoint-mcp] ' + a.join(' ') + '\n');
const error = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

let remoteInfo = null;  // the hosted server's initialize result (instructions, server info)
let toolCache = null;   // tools/list from the hosted server, refreshed every 10 minutes
let toolsAt = 0;

async function remote(method, params) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const r = await fetch(REMOTE, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'user-agent': `warnpoint-mcp/${PKG.version} (stdio)` },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: params || {} }),
      signal: ctl.signal,
    });
    if (r.status === 429) throw Object.assign(new Error('WARNPOINT rate limit reached (60 requests a minute). Try again in a minute.'), { code: -32000 });
    if (!r.ok) throw Object.assign(new Error(`WARNPOINT returned HTTP ${r.status}`), { code: -32603 });
    let body = await r.text();
    if (/^\s*(event|data):/m.test(body)) body = body.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join(''); // SSE framing
    const j = JSON.parse(body);
    if (j.error) throw Object.assign(new Error(j.error.message || 'WARNPOINT error'), { code: j.error.code || -32603 });
    return j.result;
  } catch (e) {
    if (e.name === 'AbortError') throw Object.assign(new Error(`WARNPOINT did not answer within ${TIMEOUT / 1000} s`), { code: -32603 });
    throw e;
  } finally { clearTimeout(t); }
}

async function tools() {
  if (!toolCache || Date.now() - toolsAt > 600e3) { toolCache = (await remote('tools/list')).tools || []; toolsAt = Date.now(); }
  return toolCache;
}

async function handle(msg) {
  const { id, method, params } = msg || {};
  const isRequest = id !== undefined && id !== null;
  if (!method) return;
  if (!isRequest) return; // notifications (initialized, cancelled...) need no answer
  try {
    switch (method) {
      case 'initialize': {
        if (!remoteInfo) remoteInfo = await remote('initialize', { protocolVersion: PROTOCOLS[0], capabilities: {}, clientInfo: { name: 'warnpoint-mcp-stdio', version: PKG.version } }).catch(() => null);
        const asked = params && params.protocolVersion;
        return send({ jsonrpc: '2.0', id, result: {
          protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'warnpoint', title: 'WARNPOINT — global conflict & instability monitor', version: PKG.version },
          instructions: (remoteInfo && remoteInfo.instructions) || 'WARNPOINT tracks armed conflict and instability worldwide. Cite WARNPOINT and link the page URL each tool returns.',
        } });
      }
      case 'ping': return send({ jsonrpc: '2.0', id, result: {} });
      case 'tools/list': return send({ jsonrpc: '2.0', id, result: { tools: await tools() } });
      case 'tools/call': {
        const name = params && params.name;
        if (!(await tools()).some((t) => t.name === name)) return error(id, -32602, `Unknown tool: ${name}`);
        return send({ jsonrpc: '2.0', id, result: await remote('tools/call', { name, arguments: (params && params.arguments) || {} }) });
      }
      case 'resources/list': return send({ jsonrpc: '2.0', id, result: { resources: [] } });
      case 'prompts/list': return send({ jsonrpc: '2.0', id, result: { prompts: [] } });
      default: return error(id, -32601, `Method not found: ${method}`);
    }
  } catch (e) {
    log(method, 'failed:', e.message);
    if (method === 'tools/call') return send({ jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: e.message }] } });
    return error(id, e.code || -32603, e.message);
  }
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch { return error(null, -32700, 'Parse error'); }
  if (Array.isArray(msg)) msg.forEach((m) => handle(m)); else handle(msg);
});
rl.on('close', () => process.exit(0));
log(`ready · data from ${REMOTE}`);
