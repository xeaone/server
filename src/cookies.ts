export interface Cookie {
    value: any;
    maxAge?: number;
    expires?: Date;
    domain?: string;
    path?: string;
    httpOnly?: boolean;
    secure?: boolean;
    partitioned?: boolean;
    priority?: 'low' | 'medium' | 'high';
    sameSite?: boolean | 'lax' | 'strict' | 'none';
}

export interface Cookies {
    [key: string]: Cookie;
}

export const getCookies = (cookies: string): Cookies => {
    const parts = cookies.split(/\s*;\s*/);

    const results: Cookies = {};

    let cookie: Cookie = { value: '' };
    for (const part of parts) {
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
            if (!sameSite) {
                cookie.sameSite = true;
            } else if (sameSite === 'lax' || sameSite === 'strict' || sameSite === 'none') {
                cookie.sameSite = sameSite;
            }
        } else {
            cookie = { value };
            results[name] = cookie;
        }
    }

    return results;
};

export const setCookies = (cookies: Cookies): string[] => {
    const result: string[] = [];
    for (const name in cookies) {
        const cookie = cookies[name];
        const parts = [`${name}=${cookie.value ?? ''}`];

        if (cookie.path) parts.push(`Path=${cookie.path}`);
        if (cookie.domain) parts.push(`Domain=${cookie.domain}`);
        if (cookie.expires) parts.push(`Expires=${cookie.expires.toUTCString()}`);
        if (cookie.maxAge !== undefined) parts.push(`Max-Age=${cookie.maxAge}`);
        if (cookie.secure) parts.push('Secure');
        if (cookie.httpOnly) parts.push('HttpOnly');

        if (cookie.sameSite) {
            parts.push(
                cookie.sameSite === true
                    ? 'SameSite'
                    : `SameSite=${cookie.sameSite[0].toUpperCase()}${cookie.sameSite.slice(1)}`,
            );
        }

        if (cookie.partitioned) parts.push('Partitioned');

        if (cookie.priority) {
            parts.push(`Priority=${cookie.priority[0].toUpperCase()}${cookie.priority.slice(1)}`);
        }

        result.push(parts.join('; '));
    }
    return result;
};
