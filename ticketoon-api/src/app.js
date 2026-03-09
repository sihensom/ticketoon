const express = require('express');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');
const monitor = require('./utils/monitor');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const filmRoutes = require('./modules/film/film.routes');
const studioRoutes = require('./modules/studio/studio.routes');
const showtimeRoutes = require('./modules/showtime/showtime.routes');
const seatRoutes = require('./modules/seat/seat.routes');
const foodRoutes = require('./modules/food/food.routes');
const orderRoutes = require('./modules/order/order.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const employeeRoutes = require('./modules/employee/employee.routes');
const settingsRoutes = require('./modules/settings/settings.routes');

const app = express();

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser with 10MB limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ─── ADVANCED API MONITOR MIDDLEWARE ───
app.use((req, res, next) => {
    const start = Date.now();
    const trace = monitor.traceId();
    req._traceId = trace;

    // Track active connections
    monitor.recordConnection(1);

    // Capture original end to get response details
    const originalEnd = res.end;
    let responseBody = '';

    res.end = function (chunk, encoding) {
        res.end = originalEnd;
        if (chunk) responseBody = chunk;

        const latency = Date.now() - start;
        const statusCode = res.statusCode;

        // Extract short user-agent
        const rawUA = req.headers['user-agent'] || '';
        let userAgent = 'Unknown';
        if (rawUA.includes('Dart')) userAgent = 'Flutter/Dart';
        else if (rawUA.includes('Chrome')) userAgent = 'Chrome';
        else if (rawUA.includes('Firefox')) userAgent = 'Firefox';
        else if (rawUA.includes('Safari')) userAgent = 'Safari';
        else if (rawUA.includes('curl')) userAgent = 'curl';
        else if (rawUA.includes('Postman')) userAgent = 'Postman';
        else if (rawUA.includes('axios')) userAgent = 'Axios';

        // Get authenticated user if available
        const userId = req.user ? `${req.user.name} (${req.user.role})` : null;

        // Get error message from response body if status >= 400
        let errorMsg = null;
        if (statusCode >= 400 && responseBody) {
            try {
                const parsed = JSON.parse(responseBody.toString());
                errorMsg = parsed.message || parsed.error || null;
            } catch { }
        }

        monitor.recordRequest({
            method: req.method,
            path: req.originalUrl || req.path,
            statusCode,
            latency,
            ip: req.ip?.replace('::ffff:', '') || req.socket?.remoteAddress || 'unknown',
            userAgent,
            contentLength: parseInt(res.getHeader('content-length') || '0', 10),
            traceId: trace,
            userId,
            error: errorMsg,
        });

        monitor.recordConnection(-1);

        res.end.call(this, chunk, encoding);
    };

    next();
});

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/films', filmRoutes);
app.use('/api/studios', studioRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/settings', settingsRoutes);

// Root
app.get('/', (req, res) => {
    res.send('Ticketoon API is running 🚀');
});

// Error Handler
app.use(errorHandler);

module.exports = app;
