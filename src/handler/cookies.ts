import type{ Context } from '../types.ts';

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
export const defaultCookieOptions: CookieOptions = {
    path: '/',
    secure: true,
    httpOnly: true,
    sameSite: 'strict',
    priority: 'high',
};

export const getRequestCookie = (context: Context) => {};
export const getResponseCookie = (context: Context) => {};
export const setResponseCookie = (context: Context) => {};

export const getCookies = (cookies: string): Cookies => {
    const parts = cookies.split(/\s*;\s*/);

    const results: Cookies = {};

    let cookie: Cookie = { value: '' };
    for (const part of parts) {
        if (!part) continue;
        const [name, value] = part.split(/\s*=\s*/);
        const key = name.toLowerCase();

        if (key === 'max-age') {
            cookie.maxAge = Number(value);
        } else if (key === 'expires') {
            cookie.expires = new Date(value);
        } else if (key === 'domain') {
            cookie.domain = value;
        } else if (key === 'path') {
            cookie.path = value;
        } else if (key === 'httponly') {
            cookie.httpOnly = true;
        } else if (key === 'secure') {
            cookie.secure = true;
        } else if (key === 'partitioned') {
            cookie.partitioned = true;
        } else if (key === 'priority') {
            const priority = value.toLowerCase();
            if (priority === 'low' || priority === 'medium' || priority === 'high') {
                cookie.priority = priority;
            }
        } else if (key === 'samesite') {
            const sameSite = value.toLowerCase();
            if (sameSite === 'lax' || sameSite === 'strict' || sameSite === 'none') {
                cookie.sameSite = sameSite;
            }
        } else {
            cookie = { value };
            results[name] = cookie;
        }
    }

    return results;
};

export const setCookies = (cookies: Cookies): string => {
    let result = '';

    for (const name in cookies) {
        const cookie = cookies[name];
        result += result ? '; ' : '';
        result += `${name}=${cookie.value ?? ''}`;

        if (cookie.path) result += `; Path=${cookie.path}`;
        if (cookie.domain) result += `; Domain=${cookie.domain}`;
        if (cookie.expires) result += `; Expires=${cookie.expires.toUTCString()}`;
        if (cookie.maxAge !== undefined) result += `; Max-Age=${cookie.maxAge}`;

        if (cookie.sameSite) {
            result += `; SameSite=${cookie.sameSite[0].toUpperCase()}${cookie.sameSite.slice(1)}`;
        }

        if (cookie.priority) {
            result += `; Priority=${cookie.priority[0].toUpperCase()}${cookie.priority.slice(1)}`;
        }

        if (cookie.secure) result += '; Secure';
        if (cookie.httpOnly) result += '; HttpOnly';
        if (cookie.partitioned) result += '; Partitioned';
    }

    return result;
};
