// Smoke test: start the stdio server, run initialize → tools/list → one tools/call against the live API.
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const p = spawn(process.execPath, [new URL('./index.js', import.meta.url).pathname], { stdio: ['pipe', 'pipe', 'inherit'] });
const waiting = new Map(); let buf = '';
p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); waiting.get(m.id)?.(m); } });
const ask = (id, method, params) => new Promise((res) => { waiting.set(id, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
const init = await ask(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
assert.equal(init.result.serverInfo.name, 'warnpoint');
p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
const list = await ask(2, 'tools/list', {});
assert.ok(list.result.tools.length >= 5, 'tools listed');
const call = await ask(3, 'tools/call', { name: 'get_threat_index', arguments: {} });
assert.ok(call.result.content[0].text.length > 20, 'threat index returned');
const bad = await ask(4, 'tools/call', { name: 'nope', arguments: {} });
assert.equal(bad.error.code, -32602);
console.log(`ok · ${list.result.tools.length} tools · ${call.result.content[0].text.slice(0, 80).replace(/\n/g, ' ')}…`);
p.kill();
