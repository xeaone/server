import assert from 'node:assert/strict';
import test from 'node:test';

import { Server } from '../src/index.ts';
import { port } from './tools.ts';

test('server can be created and started', async () => {
    const server = Server({ port });
    await server.start();
    await server.stop();
});

test('server handles basic GET request', async () => {
    const server = Server({ port });

    server.add('GET', '/', (context) => {
        context.body = 'Hello World';
        return context.end();
    });

    await server.start();

    // Test that it responds to a simple request
    try {
        const response = await fetch(`http://127.0.0.1:${port}/`);
        assert.equal(response.status, 200);
        const text = await response.text();
        assert.equal(text, 'Hello World');
    } finally {
        await server.stop();
    }
});

test('server handles multiple routes', async () => {
    const server = Server({ port });

    server.add('GET', '/users', (context) => {
        return context.end(200, { message: 'All users' });
    });

    server.add('GET', '/users/:id', (context) => {
        return context.end(200, { id: context.url.pathname.split('/').pop() });
    });

    await server.start();

    try {
        // Test first route
        const response1 = await fetch(`http://127.0.0.1:${port}/users`);
        assert.equal(response1.status, 200);
        const data1 = await response1.json();
        assert.deepEqual(data1, { message: 'All users' });

        // Test parameterized route
        const response2 = await fetch(`http://127.0.0.1:${port}/users/123`);
        assert.equal(response2.status, 200);
        const data2 = await response2.json();
        assert.deepEqual(data2, { id: '123' });
    } finally {
        await server.stop();
    }
});

test('server handles different HTTP methods', async () => {
    const server = Server({ port });

    server.add('GET', '/test', (context) => {
        context.body = 'GET response';
        return context.end();
    });

    server.add('POST', '/test', (context) => {
        context.body = 'POST response';
        return context.end();
    });

    server.add('PUT', '/test', (context) => {
        context.body = 'PUT response';
        return context.end();
    });

    await server.start();

    try {
        // Test GET
        const getResponse = await fetch(`http://127.0.0.1:${port}/test`);
        assert.equal(getResponse.status, 200);
        assert.equal(await getResponse.text(), 'GET response');

        // Test POST
        const postResponse = await fetch(`http://127.0.0.1:${port}/test`, {
            method: 'POST',
        });
        assert.equal(postResponse.status, 200);
        assert.equal(await postResponse.text(), 'POST response');

        // Test PUT
        const putResponse = await fetch(`http://127.0.0.1:${port}/test`, {
            method: 'PUT',
        });
        assert.equal(putResponse.status, 200);
        assert.equal(await putResponse.text(), 'PUT response');
    } finally {
        await server.stop();
    }
});

test('server handles context methods correctly', async () => {
    const server = Server({ port });

    server.add('GET', '/context-test', (context) => {
        // Test status setter
        context.status = 201;

        // Test headers setter
        context.headers = { 'x-test': 'value' };

        // Test body setter
        context.body = 'test body';

        return context.end();
    });

    await server.start();

    try {
        const response = await fetch(`http://127.0.0.1:${port}/context-test`);
        assert.equal(response.status, 201);
    } finally {
        await server.stop();
    }
});

test('server handles error responses', async () => {
    const server = Server({ port });

    server.add('GET', '/error', (context) => {
        context.status = 404;
        context.body = null;
        return context.end();
    });

    await server.start();

    try {
        const response = await fetch(`http://127.0.0.1:${port}/error`);
        assert.equal(response.status, 404);
        const text = await response.text();
        assert.ok(text.includes('Not Found'));
    } finally {
        await server.stop();
    }
});

test('server handles headers correctly', async () => {
    const server = Server({ port });

    server.add('GET', '/headers', (context) => {
        context.headers = {
            'content-type': 'application/json',
            'x-custom-header': 'custom-value',
        };
        context.body = { message: 'headers test' };
        return context.end();
    });

    await server.start();

    try {
        const response = await fetch(`http://127.0.0.1:${port}/headers`);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('content-type'), 'application/json');
        assert.equal(response.headers.get('x-custom-header'), 'custom-value');

        const data = await response.json();
        assert.deepEqual(data, { message: 'headers test' });
    } finally {
        await server.stop();
    }
});

test('handler can be used with middleware pattern', async () => {
    const server = Server({ port });

    // Middleware that adds a header
    server.use((context) => {
        context.headers = { ...context.headers, 'x-middleware': 'added' } as any;
    });

    server.add('GET', '/middleware', (context) => {
        context.body = 'middleware test';
        return context.end();
    });

    await server.start();

    try {
        const response = await fetch(`http://127.0.0.1:${port}/middleware`);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('x-middleware'), 'added');
    } finally {
        await server.stop();
    }
});
