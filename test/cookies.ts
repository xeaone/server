import test from 'node:test';
import assert from 'node:assert/strict';

import { getCookies, setCookies } from '../src/cookies.ts';

const date = 'Thu, 31 Dec 2026 23:59:59 GMT';
const expires = new Date();
const header = [
    'theme=dark',
    `session=foobar; Path=/; Domain=example.com; Expires=${date}; Max-Age=3600; Secure; HttpOnly; SameSite=Strict; Partitioned; Priority=High`,
];

test('get cookies', () => {
    console.log(header.join('; '));
    const cookies = getCookies(header.join('; '));

    assert.deepEqual(cookies, [
        { name: 'theme', value: 'dark' },
        {
            name: 'session',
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
    ]);
});

test('set cookies', () => {
    const cookies = setCookies([
        { name: 'theme', value: 'dark' },
        {
            name: 'session',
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
    ]);

    assert.deepEqual(cookies, header);
});
