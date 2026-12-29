import test from 'node:test';
import assert from 'node:assert/strict';

import { Context } from '../src/context.ts';
import {
    Cookies,
    cookiesSymbol,
    getRequestCookies,
    getResponseCookies,
    parseCookies,
    setResponseCookies,
    stringifyCookies,
} from '../src/handler/cookies.ts';

test('parseCookies parses simple name=value pairs', () => {
    const cookies = parseCookies('theme=dark; session=foobar');
    assert.deepStrictEqual(cookies, {
        theme: { value: 'dark' },
        session: { value: 'foobar' },
    });
});

test('parseCookies parses attribute segments', () => {
    const cookies = parseCookies('session=abc; Path=/api; Domain=example.com; Max-Age=60; Secure; HttpOnly');
    assert.deepStrictEqual(cookies, {
        session: {
            value: 'abc',
            path: '/api',
            domain: 'example.com',
            maxAge: 60,
            secure: true,
            httpOnly: true,
        },
    });
});

test('parseCookies parses SameSite and Priority attributes', () => {
    const cookies = parseCookies('token=xyz; SameSite=Strict; Priority=High');
    assert.deepStrictEqual(cookies, {
        token: { value: 'xyz', sameSite: 'strict', priority: 'high' },
    });
});

test('parseCookies parses Expires into a Date', () => {
    const cookies = parseCookies('sid=1; Expires=Thu, 31 Dec 2026 23:59:59 GMT');
    assert.ok(cookies.sid.expires instanceof Date);
    assert.equal(cookies.sid.expires.getTime(), Date.parse('Thu, 31 Dec 2026 23:59:59 GMT'));
});

test('parseCookies handles an empty header', () => {
    assert.deepStrictEqual(parseCookies(''), {});
});

test('parseCookies preserves case of cookie names but lowercases attributes', () => {
    const cookies = parseCookies('MyCookie=value');
    assert.ok('MyCookie' in cookies);
    assert.equal(cookies.MyCookie.value, 'value');
});

test('stringifyCookies produces name=value pairs joined by semicolons', () => {
    const header = stringifyCookies({ theme: { value: 'dark' }, session: { value: 'foobar' } });
    assert.equal(header, 'theme=dark; session=foobar');
});

test('stringifyCookies includes set attributes', () => {
    const header = stringifyCookies({
        session: {
            value: 'abc',
            path: '/api',
            domain: 'example.com',
            maxAge: 60,
            sameSite: 'strict',
            priority: 'high',
            secure: true,
            httpOnly: true,
            partitioned: true,
        },
    });

    for (const part of [
        'session=abc',
        'Path=/api',
        'Domain=example.com',
        'Max-Age=60',
        'SameSite=Strict',
        'Priority=High',
        'Secure',
        'HttpOnly',
        'Partitioned',
    ]) {
        assert.ok(header.includes(part), `expected header to include ${part}, got ${header}`);
    }
});

test('stringifyCookies round-trips through parseCookies', () => {
    const cookies = {
        theme: { value: 'dark' },
        session: { value: 'abc', maxAge: 3600, sameSite: 'lax' as const },
    };
    assert.deepStrictEqual(parseCookies(stringifyCookies(cookies)), cookies);
});

test('setResponseCookies throws when the cookies middleware is not registered', () => {
    const context = Context(new Request('http://localhost/'));
    assert.throws(() => setResponseCookies(context, { a: { value: '1' } }), /not registered/);
});

test('Cookies middleware registers cookie state on the context', () => {
    const context = Context(new Request('http://localhost/'));
    const middleware = Cookies({ maxAge: 60, secure: false });
    middleware(context);
    assert.ok(context.state.get(cookiesSymbol));
});

test('setResponseCookies applies middleware defaults to cookies', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies({ secure: false, httpOnly: false, sameSite: 'lax', priority: 'low', maxAge: 120 })(context);

    setResponseCookies(context, { theme: { value: 'dark' } });

    const cookies = getResponseCookies(context);
    assert.equal(cookies.theme.value, 'dark');
    assert.equal(cookies.theme.maxAge, 120);
    assert.equal(cookies.theme.sameSite, 'lax');
    assert.equal(cookies.theme.priority, 'low');
});

test('setResponseCookies lets per-cookie options override middleware defaults', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies({ secure: false, maxAge: 60 })(context);

    setResponseCookies(context, {
        a: { value: '1' },
        b: { value: '2', maxAge: 999, secure: true },
    });

    const cookies = getResponseCookies(context);
    assert.equal(cookies.a.maxAge, 60);
    assert.equal(cookies.b.maxAge, 999);
    assert.equal(cookies.b.secure, true);
});

test('setResponseCookies merges with previously set cookies', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies({ maxAge: 60 })(context);

    setResponseCookies(context, { a: { value: '1' } });
    setResponseCookies(context, { b: { value: '2' } });

    const cookies = getResponseCookies(context);
    assert.equal(cookies.a.value, '1');
    assert.equal(cookies.b.value, '2');
});

test('getRequestCookies reads the request cookie header', () => {
    const context = Context(new Request('http://localhost/'));
    context.setHeader('cookie', 'theme=dark; session=foobar');

    const cookies = getRequestCookies(context);
    assert.equal(cookies.theme.value, 'dark');
    assert.equal(cookies.session.value, 'foobar');
});

test('getRequestCookies returns an empty object without a cookie header', () => {
    const context = Context(new Request('http://localhost/'));
    assert.deepStrictEqual(getRequestCookies(context), {});
});
