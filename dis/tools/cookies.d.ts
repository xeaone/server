import type { Context } from '../context.ts';
interface CookiesOptions {
    path?: string;
    expires?: Date;
    maxAge?: number;
    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    partitioned?: boolean;
    priority?: 'low' | 'medium' | 'high';
    sameSite?: 'lax' | 'strict' | 'none';
}
interface Cookie {
    value: string;
    path?: string;
    expires?: Date;
    maxAge?: number;
    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    partitioned?: boolean;
    priority?: 'low' | 'medium' | 'high';
    sameSite?: 'lax' | 'strict' | 'none';
}
interface Cookies {
    [key: string]: Cookie;
}
/**
 * Gets the request cookie value
 */
export declare const getCookie: (context: Context, name: string) => string;
/**
 * Adds a new or overwrites a previous response cookie.
 */
export declare const setCookie: (context: Context, name: string, value: string, options?: CookiesOptions) => void;
export declare const parseCookies: (cookies: string) => Cookies;
export declare const stringifyCookies: (cookies: Cookies) => string;
export declare const cookiesSymbol: unique symbol;
/**
 * Path=/ restricts the cookie to the site origin
 * Secure prevents sending the cookie over plain text http
 * HttpOnly blocks script access via document.cookie
 * SameSite=Strict prevents cross-site sending
 * Priority=High reduces cookie-jar pressure
 */
export declare const Cookies: (options?: CookiesOptions) => (context: Context) => void;
export {};
//# sourceMappingURL=cookies.d.ts.map