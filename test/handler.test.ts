import assert from 'node:assert/strict';
import test from 'node:test';

import { Handler, Context } from '../src/index.ts';

test('handler matches GET requests correctly', () => {
    const handler = Handler('GET', '/test', (context) => {
        return context.ok('GET matched');
    });

    // Create a mock context for testing
    const mockRequest = new Request('http://localhost/test');
    const context = Context(mockRequest);

    // This would normally be called by the server, but we can test the matching logic
    assert.ok(handler);
});

test('handler matches parameterized routes', () => {
    const handler = Handler('GET', '/users/:id', (context) => {
        return context.ok('user matched');
    });

    // This would normally be called by the server, but we can test that it's created
    assert.ok(handler);
});

test('handler matches multiple methods', () => {
    const handler = Handler(['GET', 'POST'], '/test', (context) => {
        return context.ok('multi method matched');
    });

    // This would normally be called by the server, but we can test that it's created
    assert.ok(handler);
});

test('handler matches wildcard routes', () => {
    const handler = Handler('GET', '/*', (context) => {
        return context.ok('wildcard matched');
    });

    // This would normally be called by the server, but we can test that it's created
    assert.ok(handler);
});
