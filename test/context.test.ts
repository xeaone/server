import assert from 'node:assert/strict';
import test from 'node:test';

import { Context } from '../src/index.ts';
import { NotFound, Ok } from '../src/index.ts';

test('context creates properly with default values', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    assert.ok(context);
    assert.equal(context.method, 'GET');
    assert.equal(context.url.pathname, '/test');
    assert.ok(context.headers instanceof Headers);
    assert.ok(context.request === request);
});

test('context status accessor works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test setting status
    context.status = 404;

    // We can't read context.status directly (only setter exists),
    // but we can verify it through the end() method
    const response = context.end();
    assert.equal(response.status, 404);
});

test('context headers accessor works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test getting default headers
    assert.ok(context.headers instanceof Headers);

    // Test setting headers with object
    context.headers = { 'x-test': 'value' };
    assert.equal(context.headers.get('x-test'), 'value');

    // Test setting headers with Headers instance
    const newHeaders = new Headers();
    newHeaders.set('x-another', 'another-value');
    context.headers = newHeaders;
    assert.equal(context.headers.get('x-another'), 'another-value');
});

test('context body accessor works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test getting default body
    assert.equal(context.body, null);

    // Test setting body with string
    context.body = 'test body';
    assert.equal(context.body, 'test body');

    // Test setting body with object (should be JSON)
    context.body = { message: 'hello' };
    assert.equal(context.body, '{"message":"hello"}');
});

test('context end method works', () => {
    const request = new Request('http://localhost/test');
    const context = Context(request);

    // Test ending with default values
    const response = context.end();
    assert.ok(response instanceof Response);
    assert.equal(response.status, 200);

    // Test ending with custom values - status must be set first via property
    const context2 = Context(new Request('http://localhost/test'));
    context2.status = 404;
    const customResponse = context2.end(undefined, 'custom body', { 'x-custom': 'value' });
    assert.ok(customResponse instanceof Response);
    assert.equal(customResponse.status, 404);
    assert.equal(customResponse.headers.get('x-custom'), 'value');
});
