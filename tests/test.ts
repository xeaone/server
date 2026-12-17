import { strict as assert } from 'node:assert';
import { get as httpGet } from 'node:http';
import { connect } from 'node:http2';
import test from 'node:test';

import { Codes, Cors, Forwarded, Messages, Normalize, Payload, Server } from '../src/index.ts';
import media from '../src/media.ts';

const options = { port: 0 };

const request = async (
    method: string,
    path = '/',
    body?: string,
    headers: Record<string, string> = {},
    port = 8080
): Promise<{
    status: number | undefined;
    text: string;
    headers: Record<string, string | string[] | undefined>;
}> => {
    const client = connect(`http://127.0.0.1:${port}`);
    const stream = client.request({ ':method': method, ':path': path, ...headers });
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
                    headers: responseHeaders
                });
            });
        });
        stream.on('error', reject);
    });
    stream.end(body);
    return response;
};

const getPort = (server: ReturnType<typeof Server>): number => {
    const address = server.instance.address();
    if (!address || typeof address === 'string') throw new Error('Server did not bind to a TCP port');
    return address.port;
};

test('start server', async () => {
    const server = Server(options);
    await server.start();
    await server.stop();
});

test('get', async () => {
    const server = Server(options);

    server.get('/', (context) => context.ok());

    await server.start();
    const result = await request('GET', '/', undefined, {}, getPort(server));
    await server.stop();

    assert(result.status === 200);
});

test('middleware excludes multiple paths', async () => {
    const server = Server(options);

    server.use((context) => context.response.setHeader('x-middleware', 'ran'), [['GET', '/one', '/two']]);
    server.get('/one', (context) => context.ok('one'));
    server.get('/two', (context) => context.ok('two'));
    server.get('/other', (context) => context.ok('other'));

    await server.start();
    const one = await request('GET', '/one', undefined, {}, getPort(server));
    const two = await request('GET', '/two', undefined, {}, getPort(server));
    const other = await request('GET', '/other', undefined, {}, getPort(server));
    await server.stop();

    assert.equal(one.headers['x-middleware'], undefined);
    assert.equal(two.headers['x-middleware'], undefined);
    assert.equal(other.headers['x-middleware'], 'ran');
});

test('http1 protocol', async () => {
    const server = Server({ ...options, version: 1 });
    server.get('/', (context) => context.ok('http1'));

    await server.start();
    const result = await new Promise<{ status: number | undefined; text: string }>((resolve, reject) => {
        httpGet(`http://127.0.0.1:${getPort(server)}/`, (response) => {
            const chunks: Buffer[] = [];
            response.on('data', (chunk: Buffer) => chunks.push(chunk));
            response.on('end', () =>
                resolve({ status: response.statusCode, text: Buffer.concat(chunks).toString() })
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
    const server = Server(options);

    server.use(payload);
    server.post('/', (context) => context.ok(context.payload));

    await server.start();
    const result = await request('POST', '/', body, {}, getPort(server));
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
    const server = Server(options);

    server.get('/created', (context) =>
        context.created(
            { created: true },
            {
                'x-test-header': 'present'
            }
        )
    );

    await server.start();
    const result = await request('GET', '/created', undefined, {}, getPort(server));
    await server.stop();

    assert(result.status === 201);
    assert(result.headers['content-type'] === 'application/json', JSON.stringify(result.headers));
    assert(result.headers['x-test-header'] === 'present');
    assert(result.text === '{"created":true}');
});

test('plain text payload', async () => {
    const payload = Payload({ parse: 'text' });
    const server = Server(options);

    server.use(payload);
    server.post('/text', (context) => context.ok(context.payload));

    await server.start();
    const result = await request(
        'POST',
        '/text',
        'hello text',
        {
            'content-type': 'text/plain'
        },
        getPort(server)
    );
    await server.stop();

    assert(result.status === 200);
    assert(result.text === 'hello text');
});

test('form payload parsing', async () => {
    const payload = Payload({ parse: 'auto' });
    const server = Server(options);

    server.use(payload);
    server.post('/form', (context) => context.ok(context.payload));

    await server.start();
    const result = await request(
        'POST',
        '/form',
        'name=Alice&role=admin',
        {
            'content-type': 'application/x-www-form-urlencoded'
        },
        getPort(server)
    );
    await server.stop();

    assert(result.status === 200);
    assert(JSON.parse(result.text).name === 'Alice');
    assert(JSON.parse(result.text).role === 'admin');
});

test('query parameters are available from context url', async () => {
    const server = Server(options);

    server.get('/search', (context) =>
        context.ok({
            query: context.url.searchParams.get('q')
        })
    );

    await server.start();
    const result = await request('GET', '/search?q=test', undefined, {}, getPort(server));
    await server.stop();

    assert(result.status === 200);
    assert(result.text === '{"query":"test"}');
});

test('cors and forwarded middleware', async () => {
    const server = Server(options);
    const cors = Cors('https://example.com');
    const forwarded = Forwarded();

    server.use(cors);
    server.use(forwarded);

    server.get('/middleware', (context) => {
        const [client] = (context as typeof context & { forwarded: { for: string[] } }).forwarded.for;
        context.ok({ client });
    });

    await server.start();
    const result = await request(
        'GET',
        '/middleware',
        undefined,
        {
            forwarded: 'for=192.0.2.60;proto=https;host=example.com'
        },
        getPort(server)
    );
    await server.stop();

    assert(result.status === 200);
    assert(result.headers['access-control-allow-origin'] === 'https://example.com');
    assert(result.text === '{"client":"192.0.2.60"}');
});

test('normalize redirects index and duplicate slash paths', async () => {
    const server = Server(options);
    server.use(Normalize());

    await server.start();
    const boundPort = getPort(server);
    const result = await request('GET', '/docs//index.html', undefined, {}, boundPort);
    await server.stop();

    assert(result.status === 301);
    assert(result.headers.location === `http://127.0.0.1:${boundPort}/docs`);
});

test('method routing does not invoke a different method route', async () => {
    const server = Server(options);

    server.get('/method', (context) => context.ok('get'));
    server.post('/method', (context) => context.ok('post'));

    await server.start();
    const boundPort = getPort(server);
    const getResult = await request('GET', '/method', undefined, {}, boundPort);
    const postResult = await request('POST', '/method', undefined, {}, boundPort);
    await server.stop();

    assert(getResult.text === 'get');
    assert(postResult.text === 'post');
});

test('not found route leaves an empty successful response', async () => {
    const server = Server(options);

    await server.start();
    const result = await request('GET', '/missing', undefined, {}, getPort(server));
    await server.stop();

    assert(result.status === 200);
    assert(result.text === '');
});

test('codes and messages stay aligned', () => {
    assert(Codes.OK === 200);
    assert(Codes.NotFound === 404);
    assert(Codes.InternalServerError === 500);
    assert(Messages[200] === 'OK');
    assert(Messages[404] === 'Not Found');
    assert(Messages[500] === 'Internal Server Error');
});

test('media lookup covers documents, images, and archives', () => {
    assert(media('document.PDF') === 'application/pdf');
    assert(media('photo.PNG') === 'image/png');
    assert(media('data.ZIP') === 'application/zip');
    assert(media('music.mp3') === 'audio/mpeg');
    assert(media('video.mp4') === 'video/mp4');
});
