import assert from 'node:assert/strict';
import { connect } from 'node:http2';
import { get } from 'node:http';
import test from 'node:test';

import { Cors, Forwarded, Normalize, Payload, Server } from '../src/index.ts';
import media from '../src/tool/media.ts';

const port = 3000;

const request = async (
    method: string,
    path = '/',
    body?: string,
    headers: Record<string, string> = {},
): Promise<{
    status: number | undefined;
    text: string;
    headers: Record<string, string | string[] | undefined>;
}> => {
    const client = connect(`http://127.0.0.1:${port}`);
    const requestHeaders: Record<string, string> = { ...headers };

    if (body !== undefined) {
        requestHeaders['content-length'] = `${Buffer.byteLength(body)}`;
    }

    const stream = client.request({ ':method': method, ':path': path, ...requestHeaders });
    const chunks: Buffer[] = [];
    const response = new Promise<{
        status: number | undefined;
        text: string;
        headers: Record<string, string | string[] | undefined>;
    }>((resolve, reject) => {
        stream.on('response', (responseHeaders) => {
            stream.on('data', (chunk: Buffer) => chunks.push(chunk));
            stream.on('end', () => {
                client.close();
                resolve({
                    status: responseHeaders[':status'] as number | undefined,
                    text: Buffer.concat(chunks).toString(),
                    headers: responseHeaders,
                });
            });
        });
        stream.on('error', reject);
    });
    stream.end(body);
    return response;
};

test('start server', async () => {
    const server = Server({ port });
    await server.start();
    await server.stop();
});

test('get', async () => {
    const server = Server({ port });

    server.get('/', (context) => context.ok());

    await server.start();
    const result = await request('GET', '/', undefined, {});
    await server.stop();

    assert(result.status === 200);
});

test('http1 protocol', async () => {
    const server = Server({ port, version: 1 });
    server.get('/', (context) => context.ok('http1'));

    await server.start();
    const result = await new Promise<{ status: number | undefined; text: string }>((resolve, reject) => {
        get(`http://127.0.0.1:${port}/`, (response) => {
            const chunks: Buffer[] = [];
            response.on('data', (chunk: Buffer) => chunks.push(chunk));
            response.on('end', () =>
                resolve({ status: response.statusCode, text: Buffer.concat(chunks).toString() }),
            );
        }).on('error', reject);
    });
    await server.stop();

    assert(result.status === 200);
    assert(result.text === 'http1');
});

test('post', async () => {
    const body = JSON.stringify({ hello: 'world' });

    const payload = Payload({ parse: 'json' });
    const server = Server({ port });

    server.use(payload);
    server.post('/', (context) => context.ok(context.payload));

    await server.start();
    const result = await request('POST', '/', body, {});
    await server.stop();

    assert(result.status === 200);
    assert(result.text === body);
});

test('media type for known extension', () => {
    assert(media('index.html') === 'text/html');
    assert(media('styles.CSS') === 'text/css');
    assert(media('  archive.7z  ') === 'application/x-7z-compressed');
});

test('media type fallback', () => {
    assert(media('unknown.extension') === 'application/octet-stream');
    assert(media('README') === 'application/octet-stream');
    assert(media('file.constructor') === 'application/octet-stream');
    assert(media('file.toString') === 'application/octet-stream');
});

test('status codes and custom headers', async () => {
    const server = Server({ port });

    server.get('/created', (context) =>
        context.created(
            { created: true },
            {
                'x-test-header': 'present',
            },
        ),
    );

    await server.start();
    const result = await request('GET', '/created', undefined, {});
    await server.stop();

    assert(result.status === 201);
    assert(result.headers['content-type'] === 'application/json', JSON.stringify(result.headers));
    assert(result.headers['x-test-header'] === 'present');
    assert(result.text === '{"created":true}');
});

test('plain text payload', async () => {
    const server = Server({ port });

    server.use(Payload({ parse: 'text' }));
    server.post('/text', (context) => context.ok(context.payload));

    await server.start();
    const result = await request('POST', '/text', 'hello text', {
        'content-type': 'text/plain',
    });
    await server.stop();

    assert(result.status === 200);
    assert(result.text === 'hello text');
});

test('form payload parsing', async () => {
    const server = Server({ port });

    server.use(Payload({ parse: 'auto' }));
    server.post('/form', (context) => context.ok(context.payload));

    await server.start();
    const result = await request('POST', '/form', 'name=Alice&role=admin', {
        'content-type': 'application/x-www-form-urlencoded',
    });
    await server.stop();

    assert(result.status === 200);
    assert(JSON.parse(result.text).name === 'Alice');
    assert(JSON.parse(result.text).role === 'admin');
});

test('query parameters are available from context url', async () => {
    const server = Server({ port });

    server.get('/search', (context) =>
        context.ok({
            query: context.url.searchParams.get('q'),
        }),
    );

    await server.start();
    const result = await request('GET', '/search?q=test', undefined, {});
    await server.stop();

    assert(result.status === 200);
    assert(result.text === '{"query":"test"}');
});

test('cors and forwarded middleware', async () => {
    const server = Server({ port });
    const cors = Cors({ origin: 'https://example.com' });
    const forwarded = Forwarded();

    server.use(cors);
    server.use(forwarded);

    server.get('/middleware', (context) => {
        const [client] = (context as typeof context & { forwarded: { for: string[] } }).forwarded.for;
        context.ok({ client });
    });

    await server.start();
    const result = await request('GET', '/middleware', undefined, {
        forwarded: 'for=192.0.2.60;proto=https;host=example.com',
    });
    await server.stop();

    assert(result.status === 200);
    assert(result.headers['access-control-allow-origin'] === 'https://example.com');
    assert(result.text === '{"client":"192.0.2.60"}');
});

test('normalize redirects index and duplicate slash paths', async () => {
    const server = Server({ port });
    server.use(Normalize());

    await server.start();
    const result = await request('GET', '/docs//index.html', undefined, {});
    await server.stop();

    assert(result.status === 301);
    assert(result.headers.location === `https://127.0.0.1:${port}/docs`);
});

test('method routing does not invoke a different method route', async () => {
    const server = Server({ port });

    server.get('/method', (context) => context.ok('get'));
    server.post('/method', (context) => context.ok('post'));

    await server.start();
    const getResult = await request('GET', '/method', undefined, {});
    const postResult = await request('POST', '/method', undefined, {});
    await server.stop();

    assert(getResult.text === 'get');
    assert(postResult.text === 'post');
});

test('not found', async () => {
    const server = Server({ port });

    await server.start();
    const result = await request('GET', '/missing', undefined, {});
    await server.stop();

    assert(result.status === 404);
    assert(result.text === '{ "message": "Not Found" }');
});

test('context setCookie and getCookie', async () => {
    const server = Server({ port });

    server.get('/cookie', (context) => {
        const value = context.getCookie('session');
        context.setCookie('session', value || 'new-session', { httpOnly: true });
        context.setCookie('session2', value || 'new-session2', { httpOnly: false });
        console.log(context.response.getHeader('set-cookie'));
        context.ok({ session: context.getCookie('session') });
    });

    await server.start();
    const withoutCookie = await request('GET', '/cookie', undefined, {});
    const withCookie = await request('GET', '/cookie', undefined, { cookie: 'session=existing' });
    await server.stop();

    assert(withoutCookie.status === 200);
    assert(withoutCookie.text === '{"session":""}');

    const setCookie = withoutCookie.headers['set-cookie'];
    assert(Array.isArray(setCookie));
    assert(setCookie[0].startsWith('session=new-session; '));
    assert(setCookie[0].includes('Path=/'));
    assert(setCookie[0].includes('Secure'));
    assert(setCookie[0].includes('HttpOnly'));
    assert(setCookie[0].includes('SameSite=Strict'));
    assert(setCookie[0].includes('Priority=High'));

    assert(withCookie.status === 200);
    assert(withCookie.text === '{"session":"existing"}');
});

test('media lookup covers documents, images, and archives', () => {
    assert(media('document.PDF') === 'application/pdf');
    assert(media('photo.PNG') === 'image/png');
    assert(media('data.ZIP') === 'application/zip');
    assert(media('music.mp3') === 'audio/mpeg');
    assert(media('video.mp4') === 'video/mp4');
});
