import test from 'node:test';
import assert from 'node:assert/strict';

import { type Cookies, getCookies, setCookies } from '../src/handler/cookies.ts';

// const date = 'Thu, 31 Dec 2026 23:59:59 GMT';
// const expires = new Date(date);
const header = `theme=dark; session=foobar`;

const expectedCookies: Cookies = {
    theme: { value: 'dark' },
    session: { value: 'foobar' },
};

test('get cookies', () => {
    const cookies = getCookies(header);
    console.log(cookies);
    assert.deepStrictEqual(cookies, expectedCookies);
});

test('set cookies', () => {
    const cookies = setCookies(expectedCookies);
    console.log(cookies);
    assert.deepStrictEqual(cookies, header);
});
