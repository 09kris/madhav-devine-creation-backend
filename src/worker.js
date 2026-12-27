import { httpServerHandler } from 'cloudflare:node';

// iconv-lite uses process.versions.node to enable Node streams. Workers does
// not support that stream-loading path, so disable it before Express imports.
if (typeof process !== 'undefined' && process.versions) {
  Object.defineProperty(process.versions, 'node', {
    value: undefined,
    configurable: true
  });
}

const httpHandler = httpServerHandler({ port: 3000 });
let appPromise;

async function ensureApp() {
  if (!appPromise) {
    appPromise = import('../server.js').then(({ default: app }) => {
      app.listen(3000);
      return app;
    });
  }
  return appPromise;
}

export default {
  async fetch(request, env, ctx) {
    process.env.DATABASE_URL = env.HYPERDRIVE.connectionString;
    await ensureApp();
    return httpHandler.fetch(request, env, ctx);
  }
};
