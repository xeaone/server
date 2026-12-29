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
interface CookieItem {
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
interface CookieItems {
    [key: string]: CookieItem;
}
/**
 * the safest cookie defaults
 * Path=/ restricts the cookie to the site origin
 * Secure prevents sending the cookie over plain text http
 * HttpOnly blocks script access via document.cookie
 * SameSite=Strict prevents cross-site sending
 * Priority=High reduces cookie-jar pressure
 */
export declare const getRequestCookies: (context: Context) => CookieItems;
export declare const getResponseCookies: (context: Context) => CookieItems;
export declare const setResponseCookies: (context: Context, cookies: CookieItems) => void;
export declare const parseCookies: (cookies: string) => CookieItems;
export declare const stringifyCookies: (cookies: CookieItems) => string;
export declare const cookiesSymbol: unique symbol;
export declare const Cookies: (options: CookiesOptions) => (context: Context) => void;
export {};
//# sourceMappingURL=cookies.d.ts.map