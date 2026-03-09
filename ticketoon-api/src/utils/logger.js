const winston = require('winston');

// ─── ANSI color helpers (pure Node.js, no chalk dependency) ───
const c = {
    red: (s) => `\x1b[31m${s}\x1b[0m`,
    green: (s) => `\x1b[32m${s}\x1b[0m`,
    yellow: (s) => `\x1b[33m${s}\x1b[0m`,
    blue: (s) => `\x1b[34m${s}\x1b[0m`,
    magenta: (s) => `\x1b[35m${s}\x1b[0m`,
    cyan: (s) => `\x1b[36m${s}\x1b[0m`,
    gray: (s) => `\x1b[90m${s}\x1b[0m`,
    white: (s) => `\x1b[37m${s}\x1b[0m`,
    bold: (s) => `\x1b[1m${s}\x1b[0m`,
    dim: (s) => `\x1b[2m${s}\x1b[0m`,
    bgRed: (s) => `\x1b[41m\x1b[97m${s}\x1b[0m`,
    bgGreen: (s) => `\x1b[42m\x1b[30m${s}\x1b[0m`,
    bgYellow: (s) => `\x1b[43m\x1b[30m${s}\x1b[0m`,
    bgBlue: (s) => `\x1b[44m\x1b[97m${s}\x1b[0m`,
    bgMagenta: (s) => `\x1b[45m\x1b[97m${s}\x1b[0m`,
    bgCyan: (s) => `\x1b[46m\x1b[30m${s}\x1b[0m`,
};

// ─── Time formatter ───
const timestamp = () => {
    const d = new Date();
    return c.gray(`${d.toLocaleTimeString('en-GB')}.${String(d.getMilliseconds()).padStart(3, '0')}`);
};

// ─── HTTP Method color badge ───
const methodBadge = (method) => {
    const m = (method || 'GET').toUpperCase().padEnd(6);
    switch (m.trim()) {
        case 'GET': return c.bgGreen(` GET    `);
        case 'POST': return c.bgBlue(` POST   `);
        case 'PUT': return c.bgYellow(` PUT    `);
        case 'PATCH': return c.bgYellow(` PATCH  `);
        case 'DELETE': return c.bgRed(` DELETE `);
        default: return c.bgMagenta(` ${m} `);
    }
};

// ─── HTTP Status color ───
const statusBadge = (code) => {
    if (!code) return c.gray('[???]');
    if (code < 300) return c.green(c.bold(`[${code}]`));
    if (code < 400) return c.cyan(`[${code}]`);
    if (code < 500) return c.yellow(c.bold(`[${code}]`));
    return c.red(c.bold(`[${code}]`));
};

// ─── Custom console format ───
const prettyConsole = winston.format.printf(({ level, message, ...meta }) => {
    const ts = timestamp();
    const lvl = level.toUpperCase();

    let levelBadge;
    switch (lvl) {
        case 'ERROR': levelBadge = c.bgRed(' ERROR '); break;
        case 'WARN': levelBadge = c.bgYellow(' WARN  '); break;
        case 'INFO': levelBadge = c.bgGreen(' INFO  '); break;
        case 'DEBUG': levelBadge = c.bgBlue(' DEBUG '); break;
        default: levelBadge = c.bgCyan(` ${lvl}  `);
    }

    // ─── API Request ───
    if (meta.type === 'api_request') {
        const badge = methodBadge(meta.method);
        const path = c.white(c.bold(meta.path || ''));
        const ip = c.dim(meta.ip ? `  ◾ ${meta.ip}` : '');
        return `${ts}  ${badge}  ${path}${ip}`;
    }

    // ─── API Response ───
    if (meta.type === 'api_response') {
        const badge = methodBadge(meta.method);
        const path = c.white(meta.path || '');
        const status = statusBadge(meta.statusCode);
        const duration = meta.duration ? c.dim(`  ⏱ ${meta.duration}ms`) : '';
        return `${ts}  ${badge}  ${path}  ${status}${duration}`;
    }

    // ─── Database ───
    if (meta.type === 'db_query') {
        const model = c.magenta(c.bold(meta.model || 'DB'));
        const action = c.cyan(meta.action || 'query');
        const dur = meta.duration ? c.dim(` (${meta.duration}ms)`) : '';
        return `${ts}  ${c.bgMagenta(' DB    ')}  ${action} ${model}${dur}  ${c.dim(message)}`;
    }

    // ─── Auth ───
    if (meta.type === 'auth') {
        const icon = meta.action === 'login' ? '🔓' : meta.action === 'logout' ? '🔒' : '🔑';
        const user = c.cyan(c.bold(meta.user || meta.email || ''));
        const act = c.bold((meta.action || '').toUpperCase());
        return `${ts}  ${levelBadge}  ${icon}  ${act}  ${user}  ${c.dim(message)}`;
    }

    // ─── Order ───
    if (meta.type === 'order') {
        const code = c.yellow(c.bold(`#${meta.orderCode || ''}`));
        const amt = meta.amount ? c.green(`Rp ${Number(meta.amount).toLocaleString()}`) : '';
        return `${ts}  ${levelBadge}  🎫  ORDER ${code}  ${amt}  ${c.dim(message)}`;
    }

    // ─── Socket ───
    if (meta.type === 'socket') {
        const event = c.cyan(c.bold(meta.event || ''));
        return `${ts}  ${levelBadge}  ⚡  SOCKET ${event}  ${c.dim(message)}`;
    }

    // ─── Startup ───
    if (meta.type === 'startup') {
        return `\n  ${c.bold(c.green('✦  TICKETOON API'))}  ${c.dim('────────────────────────────────────')}\n${ts}  ${levelBadge}  ${c.green(c.bold(message))}\n`;
    }

    // ─── Default ───
    return `${ts}  ${levelBadge}  ${message}`;
});

// ─── Create logger ───
const logger = winston.createLogger({
    level: 'debug',
    transports: [
        new winston.transports.Console({
            format: winston.format.combine(prettyConsole),
        }),
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            ),
        }),
        new winston.transports.File({
            filename: 'logs/combined.log',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            ),
        }),
    ],
});

logger.orderCreated = (orderCode, userId, amount) => {
    logger.info(`Order created`, { type: 'order', orderCode, userId, amount });
};

logger.orderPaid = (orderCode, paymentMethod) => {
    logger.info(`Order paid via ${paymentMethod}`, { type: 'order', orderCode, paymentMethod });
};

logger.orderPaymentProofUploaded = (orderCode, userId) => {
    logger.info(`Payment proof uploaded`, { type: 'order', orderCode, userId });
};

logger.orderPaymentVerified = (orderCode, verifiedBy) => {
    logger.info(`Payment verified by ${verifiedBy}`, { type: 'order', orderCode, verifiedBy });
};

logger.orderPaymentRejected = (orderCode, rejectedBy) => {
    logger.warn(`Payment rejected by ${rejectedBy}`, { type: 'order', orderCode, rejectedBy });
};

module.exports = logger;
