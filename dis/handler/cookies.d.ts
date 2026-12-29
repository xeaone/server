import type { Context } from '../types.ts';
export interface CookieOptions {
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
export interface Cookie extends CookieOptions {
    value: any;
}
export interface Cookies {
    [key: string]: Cookie;
}
/**
 * the safest cookie defaults
 * Path=/ restricts the cookie to the site origin
 * Secure prevents sending the cookie over plain text http
 * HttpOnly blocks script access via document.cookie
 * SameSite=Strict prevents cross-site sending
 * Priority=High reduces cookie-jar pressure
 */
export declare const defaultCookieOptions: CookieOptions;
export declare const getRequestCookie: (context: Context) => void;
export declare const getResponseCookie: (context: Context) => void;
export declare const setResponseCookie: (context: Context) => void;
export declare const getCookies: (cookies: string) => Cookies;
export declare const setCookies: (cookies: Cookies) => string;
//# sourceMappingURL=cookies.d.ts.map