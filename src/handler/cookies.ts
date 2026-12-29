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

interface CookiesState {
    options: CookiesOptions;
}

export const getRequestCookies = (context: Context) => {
    const cookieHeader = context.headers.get('cookie') ?? '';
    return parseCookies(cookieHeader);
};

export const getResponseCookies = (context: Context) => {
    const cookieHeader = context.headers.get('set-cookie') ?? '';
    return parseCookies(cookieHeader);
};

export const setResponseCookies = (context: Context, cookies: CookieItems) => {
    const state = context.state.get(cookiesSymbol) as CookiesState | undefined;
    if (!state) throw new Error('Cookies - not registered');

    const { options } = state;

    const currentCookies = context.headers.get('set-cookie') ?? '';
    const parsedCookies = parseCookies(currentCookies);
    const mergedCookies = Object.assign(parsedCookies, cookies);

    for (const name in cookies) {
        const cookie = mergedCookies[name];
        cookie.path = cookie.path ?? options.path;
        cookie.domain = cookie.domain ?? options.domain;
        cookie.secure = cookie.secure ?? options.secure;
        cookie.maxAge = cookie.maxAge ?? options.maxAge;
        cookie.expires = cookie.expires ?? options.expires;
        cookie.httpOnly = cookie.httpOnly ?? options.httpOnly;
        cookie.sameSite = cookie.sameSite ?? options.sameSite;
        cookie.priority = cookie.priority ?? options.priority;
        cookie.partitioned = cookie.partitioned ?? options.partitioned;
    }

    const newCookies = stringifyCookies(mergedCookies);
    context.setHeader('set-cookie', newCookies);
};

export const parseCookies = (cookies: string): CookieItems => {
    const parts = cookies.split(/\s*;\s*/);

    const results: CookieItems = {};

    let cookie: CookieItem = { value: '' };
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

export const stringifyCookies = (cookies: CookieItems): string => {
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

export const cookiesSymbol = Symbol('cookies');

/**
 * Path=/ restricts the cookie to the site origin
 * Secure prevents sending the cookie over plain text http
 * HttpOnly blocks script access via document.cookie
 * SameSite=Strict prevents cross-site sending
 * Priority=High reduces cookie-jar pressure
 */
export const Cookies = (options: CookiesOptions) => {
    options.path = options.path ?? '/';
    options.secure = options.secure ?? true;
    options.httpOnly = options.httpOnly ?? true;
    options.priority = options.priority ?? 'high';
    options.sameSite = options.sameSite ?? 'strict';

    return (context: Context) => {
        context.state.set(cookiesSymbol, { options });
    };
};
