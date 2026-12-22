import type { CookieOptions } from '../types.js';
export interface Cookie extends CookieOptions {
    value: any;
}
export interface Cookies {
    [key: string]: Cookie;
}
export declare const getCookies: (cookies: string) => Cookies;
export declare const setCookies: (cookies: Cookies) => string[];
//# sourceMappingURL=cookies.d.ts.map
