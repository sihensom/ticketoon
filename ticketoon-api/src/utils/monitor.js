/**
 * ╔══════════════════════════════════════════════════╗
 * ║  TICKETOON — ADVANCED API MONITOR v3.0          ║
 * ║  Scroll-based • Windows compatible • No flicker ║
 * ╚══════════════════════════════════════════════════╝
 *
 * Strategy: NO cursor positioning, NO screen clear.
 * - Print startup banner ONCE
 * - Each request → beautiful inline log line
 * - Every 30s → print stats summary block
 * - Errors → print detailed error block inline
 * - Auth → print auth event inline
 * Works perfectly on Windows PowerShell, CMD, and unix.
 */

const os = require('os');

// ─── ANSI HELPERS ───
const ESC = '\x1b';
const a = {
    reset: `${ESC}[0m`,
    bold: (s) => `${ESC}[1m${s}${ESC}[0m`,
    dim: (s) => `${ESC}[2m${s}${ESC}[0m`,
    red: (s) => `${ESC}[91m${s}${ESC}[0m`,
    green: (s) => `${ESC}[92m${s}${ESC}[0m`,
    yellow: (s) => `${ESC}[93m${s}${ESC}[0m`,
    blue: (s) => `${ESC}[94m${s}${ESC}[0m`,
    magenta: (s) => `${ESC}[95m${s}${ESC}[0m`,
    cyan: (s) => `${ESC}[96m${s}${ESC}[0m`,
    white: (s) => `${ESC}[97m${s}${ESC}[0m`,
    gray: (s) => `${ESC}[90m${s}${ESC}[0m`,
    bgRed: (s) => `${ESC}[41m${ESC}[97m ${s} ${ESC}[0m`,
    bgGreen: (s) => `${ESC}[42m${ESC}[97m ${s} ${ESC}[0m`,
    bgBlue: (s) => `${ESC}[44m${ESC}[97m ${s} ${ESC}[0m`,
    bgYellow: (s) => `${ESC}[43m${ESC}[30m ${s} ${ESC}[0m`,
    bgMagenta: (s) => `${ESC}[45m${ESC}[97m ${s} ${ESC}[0m`,
    bgCyan: (s) => `${ESC}[46m${ESC}[30m ${s} ${ESC}[0m`,
};

// ─── BOX CHARS ───
const B = { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║', ml: '╠', mr: '╣' };
const W = 78;

function hLine(l = B.ml, r = B.mr) { return `${l}${B.h.repeat(W)}${r}`; }
function strip(s) { return s.replace(/\x1b\[[0-9;]*m/g, ''); }
function padR(s, n) { const c = strip(String(s)).length; return String(s) + ' '.repeat(Math.max(0, n - c)); }
function row(left, right = '') {
    const lc = strip(left).length, rc = strip(right).length;
    const gap = Math.max(1, W - 2 - lc - rc);
    return `${B.v} ${left}${' '.repeat(gap)}${right} ${B.v}`;
}

// ─── STATE ───
const state = {
    startTime: Date.now(),
    totalRequests: 0,
    totalErrors: 0,
    activeConnections: 0,
    requestsPerSecond: 0,
    latencies: [],
    socketConnections: 0,
    lastError: null,
    authEvents: [],
};

const LATENCY_WINDOW = 500;
let _rpsInterval = null;

function startRPS() {
    let prev = state.totalRequests;
    _rpsInterval = setInterval(() => {
        state.requestsPerSecond = state.totalRequests - prev;
        prev = state.totalRequests;
    }, 1000);
}

// ─── MATH ───
function percentile(arr, p) {
    if (!arr.length) return 0;
    const sorted = [...arr].sort((x, y) => x - y);
    return sorted[Math.max(0, Math.ceil(p / 100 * sorted.length) - 1)];
}
function avgLat() {
    if (!state.latencies.length) return 0;
    return Math.round(state.latencies.reduce((s, v) => s + v, 0) / state.latencies.length);
}

// ─── DISPLAY HELPERS ───
function timeStr(d) {
    const x = d || new Date();
    return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}:${String(x.getSeconds()).padStart(2, '0')}`;
}

function uptime() {
    const s = Math.floor((Date.now() - state.startTime) / 1000);
    return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function methodIcon(m) {
    return { GET: '🟢', POST: '🔵', PUT: '🟡', PATCH: '🟠', DELETE: '🔴' }[(m || '').toUpperCase()] || '⚪';
}

function methodBadge(m) {
    const p = padR((m || 'GET').toUpperCase(), 7);
    const fn = { GET: a.bgGreen, POST: a.bgBlue, PUT: a.bgYellow, PATCH: a.bgYellow, DELETE: a.bgRed };
    return (fn[(m || '').toUpperCase()] || a.bgMagenta)(p);
}

function statusText(c) {
    if (!c) return a.gray('???');
    if (c < 300) return a.green(a.bold(`${c} OK`));
    if (c === 304) return a.cyan('304');
    if (c === 401) return a.yellow(a.bold('401 UNAUTH'));
    if (c === 403) return a.yellow(a.bold('403 FORBID'));
    if (c === 404) return a.yellow('404 NOT FOUND');
    if (c < 500) return a.yellow(`${c}`);
    return a.red(a.bold(`${c} ERROR`));
}

function latencyColor(ms) {
    if (ms <= 30) return a.green(ms + 'ms');
    if (ms <= 100) return a.cyan(ms + 'ms');
    if (ms <= 300) return a.yellow(ms + 'ms');
    return a.red(a.bold(ms + 'ms'));
}

function bar(val, max, w = 20) {
    const f = Math.round((val / Math.max(max, 1)) * w);
    const e = w - f;
    const color = val / max > 0.8 ? a.red : val / max > 0.5 ? a.yellow : a.green;
    return color('█'.repeat(f)) + a.gray('░'.repeat(e));
}

function formatBytes(b) {
    if (!b || b < 1024) return `${b || 0} B`;
    if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / 1048576).toFixed(1)} MB`;
}

// ─── PRINT STARTUP BANNER ───
function printBanner(port) {
    const mem = Math.round(process.memoryUsage().rss / 1024 / 1024);
    const lines = [
        '',
        hLine(B.tl, B.tr),
        row(a.bold(a.red('⚡ TICKETOON REALTIME API MONITOR')), a.dim('v3.0')),
        hLine(),
        row(
            `${a.gray('Server')}      : ${a.bold(a.white('ticketoon-api'))}`,
            `${a.gray('Environment')} : ${a.green('development')}`
        ),
        row(
            `${a.gray('Port')}        : ${a.bold(a.cyan(String(port || 3000)))}`,
            `${a.gray('PID')}         : ${a.dim(String(process.pid))}`
        ),
        row(
            `${a.gray('Memory')}      : ${a.white(mem + ' MB')}`,
            `${a.gray('Node')}        : ${a.dim(process.version)}`
        ),
        row(
            `${a.gray('Started')}     : ${a.white(new Date().toLocaleString('id-ID'))}`,
        ),
        hLine(B.bl, B.br),
        '',
        `  ${a.dim('Listening for requests...')}`,
        '',
    ];
    console.log(lines.join('\n'));
}

// ─── LOG EACH REQUEST (inline, scroll-based) ───
function logRequest(data) {
    const ts = a.gray(timeStr());
    const icon = methodIcon(data.method);
    const method = methodBadge(data.method);
    const path = a.white(padR(data.path || '/', 32));
    const status = padR(statusText(data.statusCode), 18);
    const lat = latencyColor(data.latency);
    const ip = a.dim(data.ip || '');
    const user = data.userId ? a.cyan(` [${data.userId}]`) : '';

    console.log(`  ${ts}  ${icon} ${method}  ${path}  ${status}  ${lat}  ${ip}${user}`);

    // If error (5xx), print detailed error block
    if (data.statusCode >= 500) {
        printErrorBlock(data);
    }
}

// ─── ERROR BLOCK (inline) ───
function printErrorBlock(data) {
    const lines = [
        '',
        `  ${a.bgRed('ERROR')}  ${a.bold(a.red('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'))}`,
        `  ${a.gray('Time')}      : ${a.white(timeStr())}`,
        `  ${a.gray('Method')}    : ${methodBadge(data.method)}`,
        `  ${a.gray('Endpoint')}  : ${a.bold(a.white(data.path || '/'))}`,
        `  ${a.gray('Status')}    : ${a.bold(a.red(String(data.statusCode)))}`,
        `  ${a.gray('Latency')}   : ${latencyColor(data.latency)}`,
        `  ${a.gray('IP')}        : ${a.dim(data.ip || 'unknown')}`,
        `  ${a.gray('User Agent')}: ${a.dim(data.userAgent || 'unknown')}`,
        `  ${a.gray('Trace ID')}  : ${a.dim(data.traceId || 'N/A')}`,
    ];
    if (data.error) {
        lines.push(`  ${a.gray('Error')}     : ${a.red(a.bold(String(data.error)))}`);
    }
    lines.push(`  ${a.red('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')}`);
    lines.push('');
    console.log(lines.join('\n'));
}

// ─── STATS SUMMARY (printed every 30s) ───
function printStatsSummary() {
    if (state.totalRequests === 0) return; // don't print if no requests yet

    const mem = Math.round(process.memoryUsage().rss / 1024 / 1024);
    const cpu = cpuUsage();
    const avg = avgLat();
    const p95 = percentile(state.latencies, 95);
    const p99 = percentile(state.latencies, 99);
    const errRate = state.totalRequests > 0
        ? ((state.totalErrors / state.totalRequests) * 100).toFixed(1) : '0.0';

    const lines = [
        '',
        `  ${a.bgCyan('STATS')}  ${a.cyan('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')}`,
        `  ${a.gray('Time')}         : ${a.white(timeStr())}            ${a.gray('Uptime')}    : ${a.cyan(uptime())}`,
        `  ${a.gray('CPU')}          : ${bar(cpu, 100)} ${cpu}%`,
        `  ${a.gray('Memory')}       : ${a.white(mem + ' MB')}              ${a.gray('WebSocket')}: ${a.cyan(String(state.socketConnections))}`,
        `  ${a.gray('Total Req')}    : ${a.bold(a.white(state.totalRequests.toLocaleString()))}            ${a.gray('REQ/sec')}  : ${a.bold(a.green(String(state.requestsPerSecond)))}`,
        `  ${a.gray('Errors')}       : ${state.totalErrors > 0 ? a.bold(a.red(state.totalErrors + '')) : a.green('0')} ${a.dim('(' + errRate + '%)')}`,
        `  ${a.gray('Avg Latency')}  : ${latencyColor(avg)}          ${a.gray('P95')}: ${a.cyan(p95 + 'ms')}    ${a.gray('P99')}: ${a.magenta(p99 + 'ms')}`,
        `  ${a.cyan('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')}`,
        '',
    ];
    console.log(lines.join('\n'));
}

// ─── AUTH EVENT (inline) ───
function printAuthEvent(ev) {
    const icon = ev.success ? '🔓' : '🚫';
    const result = ev.success ? a.bgGreen('LOGIN OK') : a.bgRed('LOGIN FAILED');
    const email = a.cyan(a.bold(ev.email || 'unknown'));
    const reason = ev.reason ? a.dim(` → ${ev.reason}`) : '';
    const role = ev.role ? a.dim(` (${ev.role})`) : '';
    console.log(`\n  ${a.gray(timeStr())}  ${icon} ${result}  ${email}${role}${reason}\n`);
}

// ─── CPU USAGE (delta-based) ───
let _prevCpu = os.cpus().map(c => ({
    idle: c.times.idle,
    total: Object.values(c.times).reduce((a, b) => a + b)
}));

function cpuUsage() {
    const cpus = os.cpus();
    let idleDelta = 0, totalDelta = 0;
    cpus.forEach((cpu, i) => {
        const total = Object.values(cpu.times).reduce((a, b) => a + b);
        const prev = _prevCpu[i] || { idle: cpu.times.idle, total };
        idleDelta += cpu.times.idle - prev.idle;
        totalDelta += total - prev.total;
        _prevCpu[i] = { idle: cpu.times.idle, total };
    });
    if (totalDelta === 0) return 0;
    return Math.round(100 - (idleDelta / totalDelta * 100));
}

// ─── RECORDING FUNCTIONS ───
function recordRequest(data) {
    state.totalRequests++;
    state.latencies.push(data.latency);
    if (state.latencies.length > LATENCY_WINDOW) state.latencies.shift();
    if (data.statusCode >= 500) state.totalErrors++;
    if (data.statusCode >= 400) {
        state.lastError = { ts: new Date(), ...data };
    }

    // Print the request log line
    logRequest(data);
}

function recordConnection(d) {
    state.activeConnections = Math.max(0, state.activeConnections + d);
}

function recordSocket(d) {
    state.socketConnections = Math.max(0, state.socketConnections + d);
}

function recordAuth(ev) {
    state.authEvents.push({ ts: new Date(), ...ev });
    if (state.authEvents.length > 10) state.authEvents.shift();
    printAuthEvent(ev);
}

// ─── DASHBOARD LIFECYCLE ───
let _statsInterval = null;

function startDashboard(port) {
    startRPS();
    printBanner(port);

    // Print stats summary every 30 seconds
    _statsInterval = setInterval(printStatsSummary, 30000);
}

function stopDashboard() {
    if (_statsInterval) clearInterval(_statsInterval);
    if (_rpsInterval) clearInterval(_rpsInterval);
}

// ─── TRACE ID GENERATOR ───
function traceId() {
    return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 6);
}

module.exports = {
    state, recordRequest, recordConnection, recordSocket, recordAuth,
    startDashboard, stopDashboard, traceId, printStatsSummary, a,
};
