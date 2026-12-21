import test from 'node:test';
import assert from 'node:assert/strict';

import { type Cookies, getCookies, setCookies } from '../src/handler/cookies.ts';

const date = 'Thu, 31 Dec 2026 23:59:59 GMT';
const expires = new Date(date);
const header = [
    'theme=dark',
    `session=foobar; Path=/; Domain=example.com; Expires=${date}; Max-Age=3600; Secure; HttpOnly; SameSite=Strict; Partitioned; Priority=High`,
];

const expectedCookies: Cookies = {
    theme: { value: 'dark' },
    session: {
        value: 'foobar',
        path: '/',
        domain: 'example.com',
        expires,
        maxAge: 3600,
        secure: true,
        httpOnly: true,
        sameSite: 'strict',
        partitioned: true,
        priority: 'high',
    },
};

test('get cookies', () => {
    const cookies = getCookies(header.join('; '));
    assert.deepStrictEqual(cookies, expectedCookies);
});

test('set cookies', () => {
    const cookies = setCookies(expectedCookies);
    assert.deepStrictEqual(cookies, header);
});
