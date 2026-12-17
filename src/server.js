import { createServer } from 'node:http';
import { HttpError, sendJson } from './http.js';
import { route } from './router.js';

const port = Number(process.env.PORT || 3000);

const server = createServer(async (req, res) => {
  const started = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - started;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });

  try {
    await route(req, res);
  } catch (error) {
    if (error instanceof HttpError) {
      const { status, message, details } = error;
      sendJson(res, status, { error: { status, message, details } });
      return;
    }

    sendJson(res, 500, { error: { status: 500, message: 'Internal server error' } });
  }
});

server.listen(port, () => {
  console.log(`Listening on http://localhost:${server.address().port}`);
});
