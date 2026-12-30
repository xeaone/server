import test from 'node:test';
import assert from 'node:assert/strict';

import { Context } from '../src/context.ts';
import {
    Cookies,
    cookiesSymbol,
    getCookie,
    parseCookies,
    setCookie,
    stringifyCookies,
} from '../src/tools/cookies.ts';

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

test('getCookie reads values from the request cookie header', () => {
    const request = new Request('http://localhost/', { headers: { cookie: 'theme=dark; session=foobar' } });
    const context = Context(request);

    assert.equal(getCookie(context, 'theme'), 'dark');
    assert.equal(getCookie(context, 'session'), 'foobar');
});

test('getCookie returns an empty string for missing cookies', () => {
    const context = Context(new Request('http://localhost/'));
    assert.equal(getCookie(context, 'missing'), '');
});

test('setCookie throws when the cookies middleware is not registered', () => {
    const context = Context(new Request('http://localhost/'));
    assert.throws(() => setCookie(context, 'a', '1'), /not registered/);
});

test('Cookies middleware registers cookie state on the context', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies({ maxAge: 60 })(context);
    assert.ok(context.state.get(cookiesSymbol));
});

test('setCookie applies middleware defaults to new cookies', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies({ secure: false, httpOnly: false, sameSite: 'lax', priority: 'low', maxAge: 120 })(context);

    setCookie(context, 'theme', 'dark');

    const header = context.headers.get('set-cookie') ?? '';
    assert.ok(header.includes('theme=dark'));
    assert.ok(header.includes('Max-Age=120'));
    assert.ok(header.includes('SameSite=Lax'));
    assert.ok(header.includes('Priority=Low'));
    assert.ok(header.includes('Path=/'));
    assert.ok(!header.includes('Secure'));
    assert.ok(!header.includes('HttpOnly'));
});

test('setCookie lets per-cookie options override middleware defaults', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies({ maxAge: 60 })(context);

    setCookie(context, 'a', '1');
    setCookie(context, 'b', '2', { maxAge: 999, secure: false, httpOnly: false });

    const header = context.headers.get('set-cookie') ?? '';
    assert.ok(header.includes('a=1'));
    assert.ok(header.includes('b=2'));

    const [, bPart] = header.split('a=1; ');
    const bCookies = parseCookies(bPart);
    assert.equal(bCookies.b.maxAge, 999);
    assert.equal(bCookies.b.secure, undefined);
    assert.equal(bCookies.b.httpOnly, undefined);
});

test('setCookie overwrites a previous cookie with the same name', () => {
    const context = Context(new Request('http://localhost/'));
    Cookies()(context);

    setCookie(context, 'session', 'first');
    setCookie(context, 'session', 'second');

    const header = context.headers.get('set-cookie') ?? '';
    assert.equal(header.includes('session=first'), false);
    assert.equal(header.includes('session=second'), true);
});
