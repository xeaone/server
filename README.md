[![Node.js](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)
[![CodeQL](https://github.com/xeaone/server/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/xeaone/server/actions/workflows/codeql-analysis.yml)
![GitHub](https://img.shields.io/github/license/xeaone/server)

# X-Server

Node.js HTTP/2 server library with routing and built-in middleware.

## Installation

```sh
npm install @xeaone/server
```

## Quick Start

```ts
import { Normalize, Server } from '@xeaone/server';

const server = Server({ port: 8080 });

server.use(Normalize());

server.get('/', (context) => {
    context.ok({ message: 'Hello World' });
});

await server.start();
```

The server uses HTTP/2 cleartext (`h2c`) by default. Use `key` and `cert` options for a TLS HTTP/2 server:

```ts
const server = Server({
    port: 8443,
    key: './cert/key.pem',
    cert: './cert/cert.pem'
});
```

## Server

`Server(options?)` creates a Node HTTP/2 server and returns a router instance.

Options include:

- `port`: Listening port; defaults to `0`.
- `hostname`: Listening hostname; defaults to `0.0.0.0`.
- `key`: TLS private key path.
- `cert`: TLS certificate path.
- Standard Node `ServerOptions` and `SecureServerOptions` fields are also accepted.

```ts
const server = Server({ port: 8080 });

server.use(...middleware);
server.get('/users', handler);
server.post('/users', handler);
server.put('/users/:id', handler);
server.delete('/users/:id', handler);
server.any('/health', handler);

await server.start();
await server.stop();
```

Supported route methods are `get`, `query`, `head`, `post`, `put`, `connect`, `delete`, `options`, `patch`, `trace`, and `any`. Routes use `URLPattern` path syntax.

### Context

Route handlers receive a `Context` object:

```ts
server.get('/search', (context) => {
    const query = context.url.searchParams.get('q');
    context.ok({ query, method: context.method });
});
```

Context properties include:

- `url`: Frozen `URL` built from the request.
- `method`: The request method.
- `request`: Node HTTP/2 request.
- `response`: Node HTTP/2 response.
- `instance`: The underlying HTTP/2 server.
- `define(name, value)`: Adds a middleware value to the context.

Response methods include `ok`, `created`, `badRequest`, `unauthorized`, `forbidden`, `notFound`, `noContent`, redirects, and methods for other HTTP status codes. They accept an optional body and headers:

```ts
context.created({ id: 123 }, { 'x-request-id': 'abc' });
```

## Middleware

Middleware is a function that receives `Context`. Register it with `server.use()` or attach it to a route.

```ts
server.use(Normalize(), Cors('*'), Forwarded());

server.get('/example', Cors('*'), (context) => {
    context.ok({ ok: true });
});
```

### Normalize

Normalizes URL paths and optionally redirects `www` hosts and HTTP URLs.

```ts
import { Normalize } from '@xeaone/server';

server.use(
    Normalize({
        www: true,
        https: true
    })
);
```

Normalization removes trailing slashes, `.html` and `/index.html` suffixes, and duplicate slashes.

### CORS

Adds `Access-Control-Allow-Origin` to the response.

```ts
import { Cors } from '@xeaone/server';

server.use(Cors('https://example.com'));
```

### Payload

Parses request bodies and adds `context.payload`.

```ts
import { Payload } from '@xeaone/server';

server.use(
    Payload({
        parse: 'json',
        methods: ['POST', 'PUT', 'PATCH']
    })
);

server.post('/submit', (context) => {
    context.ok(context.payload);
});
```

With `parse: 'auto'`, JSON and form-urlencoded payloads are parsed automatically. Other options are `text`, `blob`, and `arrayBuffer`.

### Forwarded

Parses the RFC 7239 `Forwarded` header and adds `context.forwarded`.

```ts
import { Forwarded } from '@xeaone/server';

server.use(Forwarded());

server.get('/client', (context) => {
    const [client] = context.forwarded.for;
    context.ok({ client });
});
```

`context.forwarded` contains `by`, `for`, `host`, and `proto` arrays.

### File

Serves static files and supports SPA fallback to `index.html`.

```ts
import { File } from '@xeaone/server';

server.get(
    '*',
    File({
        path: './public',
        spa: true
    })
);
```

`path` is required. Range requests, ETags, and modified response headers are supported. When `spa` is enabled, unmatched routes serve the root `index.html`.

### Session

Creates signed session cookies using HMAC-SHA256 signatures and timestamped JSON data.

```ts
import { randomBytes } from 'node:crypto';
import { Session } from '@xeaone/server';

const session = Session({
    secret: randomBytes(64).toString('base64url'),
    exclude: ['/sign-in', '/sign-up'],
    secure: true,
    httpOnly: true,
    sameSite: 'Strict'
});

server.use(session);

server.post('/sign-in', (context) => {
    context.session.create({
        id: 'user-123',
        expires: Date.now() + 3_600_000
    });
    context.ok('signed in');
});

server.post('/sign-out', (context) => {
    context.session.remove();
    context.ok('signed out');
});

server.get('/profile', (context) => {
    context.ok(context.session.data);
});
```

Session options:

- `secret`: Required HMAC secret.
- `name`: Cookie name; defaults to `session`.
- `exclude`: Paths that do not require an existing session.
- `expiration`: Cookie lifetime in milliseconds; defaults to one day.
- `domain`, `secure`, `httpOnly`, and `sameSite`: Cookie attributes.
- `validate`, `forbidden`, and `unauthorized`: Optional callbacks.

The cookie is removed with `context.session.remove()` and decoded data is available as `context.session.data`.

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
        mustRevalidate: true
    })
);
```

Options include `maxAge`, `public`, `private`, `noStore`, `noCache`, and `mustRevalidate`.

## Codes and Messages

Status code and message constants are exported:

```ts
import { Codes, Messages } from '@xeaone/server';

console.log(Codes.OK); // 200
console.log(Messages[Codes.OK]); // OK
```

## Bash create cert and key

```sh
openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 365 \
  -keyout key.pem \
  -out cert.pem \
  -subj "//CN=localhost" \
  -addext "subjectAltName = DNS:localhost,IP:127.0.0.1"
```

## Windows add/remove cert from OS

```powershell

# Add
Import-Certificate -FilePath .\cert.pem -CertStoreLocation Cert:\CurrentUser\Root

# Remove
Get-ChildItem -Path Cert:\LocalMachine\Root | Where-Object { $_.Subject -like "*localhost*" } | Format-List Subject, Thumbprint

```
