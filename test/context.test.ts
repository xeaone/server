import assert from 'node:assert/strict';
import test from 'node:test';

import { Context } from '../src/index.ts';

test('context creates properly with default values', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    assert.ok(context);
    assert.equal(context.method, 'GET');
    assert.equal(context.url.pathname, '/test');
    assert.ok(context.headers instanceof Headers);
    assert.ok(context.request === request);
});

test('context status method works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test getting default status
    assert.equal(context.status(), 200);

    // Test setting status
    context.status(404);
    assert.equal(context.status(), 404);
});

test('context head method works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test getting default headers
    assert.ok(context.getHeaders() instanceof Headers);

    // Test setting headers with object
    context.head({ 'x-test': 'value' });
    assert.equal(context.getHeader('x-test'), 'value');

    // Test setting headers with Headers instance
    const newHeaders = new Headers();
    newHeaders.set('x-another', 'another-value');
    context.head(newHeaders);
    assert.equal(context.getHeader('x-another'), 'another-value');
});

test('context body method works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test getting default body
    assert.equal(context.getBody(), null);

    // Test setting body with string
    context.body('test body');
    assert.equal(context.getBody(), 'test body');

    // Test setting body with object (should be JSON)
    context.body({ message: 'hello' });
    assert.equal(context.getBody(), '{"message":"hello"}');
});

test('context response methods work', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test ok response
    const okResponse = context.ok('ok test');
    assert.ok(okResponse instanceof Response);
    assert.equal(okResponse.status, 200);

    // Test notFound response
    const notFoundResponse = context.notFound('not found');
    assert.ok(notFoundResponse instanceof Response);
    assert.equal(notFoundResponse.status, 404);
});

test('context end method works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test ending with default values
    const response = context.end();
    assert.ok(response instanceof Response);
    assert.equal(response.status, 200);

    // Test ending with custom values
    const customResponse = context.end(403, 'custom body', { 'x-custom': 'value' });
    assert.ok(customResponse instanceof Response);
    assert.equal(customResponse.status, 403);
    assert.equal(customResponse.headers.get('x-custom'), 'value');
});
