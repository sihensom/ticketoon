require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initSocket } = require('./config/socket');
const startOrderCron = require('./config/cron');
const monitor = require('./utils/monitor');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

// Initialize Socket.IO
initSocket(server);

// Start Cron Jobs
startOrderCron();

// ─── START SERVER & MONITOR ───
server.listen(PORT, () => {
    monitor.startDashboard(PORT);
});

// Graceful shutdown
process.on('SIGINT', () => {
    monitor.stopDashboard();
    monitor.printStatsSummary();
    console.log('\n🛑 Server shutting down...\n');
    server.close(() => process.exit(0));
});

process.on('SIGTERM', () => {
    monitor.stopDashboard();
    server.close(() => process.exit(0));
});
