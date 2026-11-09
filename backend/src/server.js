import 'dotenv/config';
import app from './app.js';

const port = Number(process.env.PORT || 5000);
const server = app.listen(port, () => console.log(`API server listening on http://localhost:${port}`));

async function shutdown(signal) {
  console.log(`${signal} received; shutting down...`);
  server.close(() => process.exit(0));
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
