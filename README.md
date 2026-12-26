[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)
[![CodeQL](https://github.com/xeaone/server/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/xeaone/server/actions/workflows/codeql-analysis.yml)
![GitHub](https://img.shields.io/github/license/xeaone/server)

# X-Server

Node.js HTTP/1 & HTTP/2 server library with built-in middleware and no runtime dependencies.

- HTTP/1 by default, HTTP/2 opt-in
- Web-standard `Request` / `Response` / `Headers` context
- Session: stateless, HMAC-SHA256 signed session cookies
- Routing built into the server. Paths are matched with `URLPattern`
- Fully typed with TypeScript

## Installation

```sh
npm install @xeaone/server
```

## Quick Start

```ts
import { Server } from '@xeaone/server';

const server = Server();

server.add('GET', '/*', (context) => {
    return context.ok({ message: 'Hello World' });
});

await server.start();
```

See [certificate.md](./certificate.md) for example certificate commands.

## Server

`Server(options?)` creates a Node.js HTTP or HTTP/2 server and returns a router instance.

Options include:

- `key`: TLS private key path (relative to the entry file).
- `cert`: TLS certificate path (relative to the entry file).
- `port`: Listening port; defaults to `0` (OS-assigned ephemeral port).
- `hostname`: Listening hostname; defaults to `0.0.0.0`.
- `version`: Protocol version, `1` (default) or `2`.
- Standard Node `ServerOptions` / `SecureServerOptions` fields are also accepted.

The returned instance exposes `start()`, `stop()`, `use(handle)`, and `add(...)`:

```ts
const server = Server({
    port: 8080,
    version: 2,
    key: './key.pem',
    cert: './cert.pem',
});

server.use(Normalize(), Payload({ parse: 'json' }));

server.add('GET', '/users', handler);
server.add('POST', '/users', handler);
server.add('PUT', ['/users/:id'], handler);
server.add('DELETE', '/users/:id', handler);
server.add(['GET', 'HEAD'], '/health', handler);
server.add('ANY', '/health', handler); // matches every method

await server.start();
await server.stop();
```

### Routing

Routes are registered with `server.add(methods, paths, ...handlers)`.

- `methods` accepts a single method string or an array of methods. Use `ANY` (or `any`) to match every method.
- `paths` accepts a single path or an array of paths, matched as `URLPattern` pathnames (case-insensitive), so globs such as `/*` and `/users/:id` work.
- One or more handlers run in order for the first matching route.

### Context

Every handler and middleware receives a frozen `Context` object:

```ts
server.add('GET', '/search', (context) => {
    const query = context.url.searchParams.get('q');
    return context.ok({ query, method: context.method });
});
```

Context properties include:

- `url`: The request `URL`.
- `method`: The request method (upper-case).
- `request`: The web `Request` object.
- `headers`: The web `Headers` object used to build the response.
- `state`: A `Map` for sharing values between handlers and middleware.

Response helpers include `status(code?)`, `head(init?)`, `body(body?)`, `end()`, and `response()` for assembling a response manually, plus a method for every HTTP status code. Each status method returns a `Response` and accepts an optional body and headers:

```ts
server.add('POST', '/users', (context) => {
    return context.created({ id: 123 }, { 'x-request-id': 'abc' });
});

server.add('GET', '/missing', (context) => {
    // no body provided -> `{ "message": "Not Found" }`
    return context.notFound();
});
```

## Middleware

Middleware is a function that receives `Context` and may return a `Response`. Return a `Response` to short-circuit the remaining handlers; return nothing to continue. Register global middleware with `server.use()`, or pass it as a handler to a route with `server.add()`.

```ts
import { Cors, Normalize, Forwarded } from '@xeaone/server';

server.use(Normalize(), Forwarded());

server.add('GET', '/example', Cors({ allowOrigin: 'https://example.com' }), (context) => {
    return context.ok({ ok: true });
});
```

### Normalize

Normalizes URL paths and, with options, rewrites `www` hosts and plain-HTTP URLs. Returns a `301 Moved Permanently` with a `Location` header when the request should be redirected.

```ts
import { Normalize } from '@xeaone/server';

server.use(
    Normalize({
        www: true,
        https: true,
    }),
);
```

Normalization strips trailing slashes, `.html` and `/index.html` suffixes, and collapses duplicate slashes.

### CORS

Adds `Access-Control-Allow-Origin` (and optional preflight headers) to the response and returns `204 No Content` for `OPTIONS` requests.

```ts
import { Cors } from '@xeaone/server';

server.use(
    Cors({
        allowOrigin: 'https://example.com',
        allowMethods: 'GET, POST',
        allowHeaders: 'Content-Type',
        maxAge: '600',
    }),
);
```

Options are `allowOrigin` (defaults to the request origin), `allowHeaders`, `allowMethods`, `allowCredentials`, `exposeHeaders`, and `maxAge`.

### Payload

Initializes payload parsing so request bodies can be read with `payloadData(context)`. The body is parsed lazily on first read, based on the `Content-Type` header.

```ts
import { Payload } from '@xeaone/server';
import { payloadData } from '@xeaone/server/handler/payload';

server.use(Payload({ parse: 'json' }));

server.add('POST', '/sign-up', async (context) => {
    const { username, password } = await payloadData(context);
    if (!username) return context.badRequest('username required');
    return context.ok('signed up');
});
```

`payloadData` is a helper exported from the `payload` handler module.

Options are `parse` (`auto`, `json`, `text`, `blob`, `arrayBuffer`, or `urlencoded`, default `auto`) and `methods` (default `POST`, `PUT`, `PATCH`, `QUERY`). With `parse: 'auto'`, `text/plain` bodies are read as text and `application/json` bodies are parsed as JSON.

### Session

Creates stateless session cookies using HMAC-SHA256 signatures over timestamped JSON data. Register it as global middleware, then use the `sessionCreate`, `sessionRemove`, and `sessionData` helpers inside your routes.

```ts
import { randomBytes } from 'node:crypto';
import { Session } from '@xeaone/server';
import { sessionCreate, sessionRemove, sessionData } from '@xeaone/server/handler/session';

const session = Session({
    secret: randomBytes(64).toString('base64url'),
    exclude: [
        ['GET', '/*'],
        ['POST', '/sign-in', '/sign-up'],
    ],
});

server.use(session);

server.add('POST', '/sign-in', (context) => {
    sessionCreate(context, { id: 'user-123' });
    return context.ok('signed in');
});

server.add('POST', '/sign-out', (context) => {
    sessionRemove(context);
    return context.ok('signed out');
});

server.add('GET', '/profile', (context) => {
    return context.ok(sessionData(context));
});
```

Session options:

- `secret`: Required HMAC secret.
- `name`: Cookie name; defaults to `session`.
- `exclude`: Method/path tuples that skip the session check, for example `['POST', '/sign-in', '/sign-up']`; use `ANY` for every HTTP method.
- `expiration`: Cookie lifetime in milliseconds; defaults to one day.
- `domain`, `secure`, `httpOnly`, and `sameSite`: Cookie attributes (defaults `secure`, `httpOnly`, `Strict`).
- `validate`, `forbidden`, and `unauthorized`: Optional callbacks.

Requests that are not excluded and have no valid session are answered with `401 Unauthorized` by default.

### Forwarded

Parses the RFC 7239 `Forwarded` header into `by`, `for`, `host`, and `proto` arrays.

```ts
import { Forwarded } from '@xeaone/server';

server.use(Forwarded());
```

### File

Serves static files with SPA fallback to `index.html`. `path` is required and must contain an `index.html` file. Range requests and last-modified / conditional requests are supported.

```ts
import { File } from '@xeaone/server';

server.add('GET', '/*', File({ path: './public', spa: true }));
```

When `spa` is enabled, unmatched routes serve the root `index.html`; otherwise they return `404`.

### Defenders

Adds security-oriented response headers such as CSP, HSTS, referrer policy, frame options, and cross-origin policies.

```ts
import { Defenders } from '@xeaone/server';

server.use(Defenders());
```

## Cache

Adds a `Cache-Control` header.

```ts
import { Cache } from '@xeaone/server';

server.use(
    Cache({
        public: true,
        maxAge: 3600,
        mustRevalidate: true,
    }),
);
```

Options include `maxAge`, `public`, `private`, `noStore`, `noCache`, and `mustRevalidate`.
