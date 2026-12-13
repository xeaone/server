import { strict as assert } from 'node:assert';
import test from 'node:test';
import { Handler, Payload, Router, Server } from './deps.ts';

const url = 'http://0.0.0.0:8000';

test('start server', async () => {
    const ac = new AbortController();

    const onError = () => {
        ac.abort();
        assert(false);
    };

    const onListen = () => {
        ac.abort();
        assert(true);
    };

    const handler = () => new Response('OK', { status: 200 });

    const server = Server({ signal: ac.signal, onError, onListen, handler });

    await server.finished;
});

test('MethodNotAllowed', async () => {
    const handler = new Handler();
    const response = await handler.handle(new Request(url, { method: 'BREW' }));

    assert(response.status === 405);
    assert(response.statusText === 'Method Not Allowed');
    assert(await response.text() === 'Method Not Allowed');
});

test('get', async () => {
    const router = new Router();
    const handler = new Handler();

    router.get('/', (context) => context.ok());
    handler.add(router);

    const server = Server((request) => handler.handle(request));

    const response = await fetch(url, { method: 'GET' });

    await server.shutdown();

    assert(response.status === 200);
    assert(response.statusText === 'OK');
    assert(await response.text() === 'OK');
});

test('post', async () => {
    const body = JSON.stringify({ hello: 'world' });

    const router = new Router();
    const payload = new Payload();
    const handler = new Handler();

    payload.any('/*', true);
    router.post('/', (context) => context.ok(context.tool.payload.data));

    handler.add(payload);
    handler.add(router);

    const server = Server((request) => handler.handle(request));
    const response = await fetch(url, { method: 'POST', body });
    await server.shutdown();

    const { status, statusText } = response;
    const text = await response.text();

    assert(status === 200);
    assert(statusText === 'OK');
    assert(text === body);
});

// test('get /', async () => {

//     const router = new Router();
//     const handler = new Handler();
//     const normalize = new Normalize();

//     normalize.any('/*', true);
//     router.get('/*', (context) => context.html`<h1>Hello World</h1>`);
//     router.post('/*', (context) => context.ok({ message: 'posted' }));

//     handler.add(normalize);
//     handler.add(router);

//     const server = Server((request) => handler.handle(request));

//     const response = await fetch(url, { method: 'GET' });

//     await server.shutdown();

//     assert(response.status === 200);
//     assert(response.statusText === 'OK');
//     assert(await response.text() === 'OK');
// });
