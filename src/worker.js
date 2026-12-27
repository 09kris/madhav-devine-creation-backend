import { httpServerHandler } from 'cloudflare:node';

// iconv-lite uses process.versions.node to enable Node streams. Workers does
// not support that stream-loading path, so disable it before Express imports.
if (typeof process !== 'undefined' && process.versions) {
  Object.defineProperty(process.versions, 'node', {
    value: undefined,
    configurable: true
  });
}

const { default: app } = await import('../server.js');

app.listen(3000);

const httpHandler = httpServerHandler({ port: 3000 });

export default {
  async fetch(request, env, ctx) {
    process.env.DATABASE_URL = env.HYPERDRIVE.connectionString;
    return httpHandler.fetch(request, env, ctx);
  }
};
