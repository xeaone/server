export interface Cookie {
    name: string;
    value: string;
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

export const getCookies = (cookies: string): Cookie[] => {
    const parts = cookies.split(/\s*;\s*/);

    const results: Cookie[] = [];

    for (const part of parts) {
        const [name, value] = part.split(/\s*=\s*/);
        const key = name.toLowerCase();
        const cookie = results.at(-1);

        if (key === 'max-age' && cookie) {
            cookie.maxAge = Number(value);
        } else if (key === 'expires' && cookie) {
            cookie.expires = new Date(value);
        } else if (key === 'domain' && cookie) {
            cookie.domain = value;
        } else if (key === 'path' && cookie) {
            cookie.path = value;
        } else if (key === 'httponly' && cookie) {
            cookie.httpOnly = true;
        } else if (key === 'secure' && cookie) {
            cookie.secure = true;
        } else if (key === 'partitioned' && cookie) {
            cookie.partitioned = true;
        } else if (key === 'priority' && cookie) {
            const priority = value.toLowerCase();
            if (priority === 'low' || priority === 'medium' || priority === 'high') {
                cookie.priority = priority;
            }
        } else if (key === 'samesite' && cookie) {
            const sameSite = value.toLowerCase();
            if (!sameSite) {
                cookie.sameSite = true;
            } else if (sameSite === 'lax' || sameSite === 'strict' || sameSite === 'none') {
                cookie.sameSite = sameSite;
            }
        } else {
            results.push({ name, value });
        }
    }

    return results;
};

// export const getCookies = (cookies: string[]): Cookie[] => {
//     const results: Cookie[] = [];

//     for (const item of cookies) {
//         const parts = item.split(/\s*;\s*/);

//         for (const part of parts) {
//             const [name, value] = part.split(/\s*=\s*/);
//             const key = name.toLowerCase();
//             const cookie = results.at(-1);

//             if (key === 'max-age' && cookie) {
//                 cookie.maxAge = Number(value || '0');
//             } else if (key === 'expires' && cookie) {
//                 cookie.expires = new Date(value);
//             } else if (key === 'domain' && cookie) {
//                 cookie.domain = value;
//             } else if (key === 'path' && cookie) {
//                 cookie.path = value;
//             } else if (key === 'httponly' && cookie) {
//                 cookie.httpOnly = true;
//             } else if (key === 'secure' && cookie) {
//                 cookie.secure = true;
//             } else if (key === 'partitioned' && cookie) {
//                 cookie.partitioned = true;
//             } else if (key === 'priority' && cookie) {
//                 const priority = value.toLowerCase();
//                 if (priority === 'low' || priority === 'medium' || priority === 'high') {
//                     cookie.priority = priority;
//                 }
//             } else if (key === 'samesite' && cookie) {
//                 const sameSite = value.toLowerCase();
//                 if (!sameSite) {
//                     cookie.sameSite = true;
//                 } else if (sameSite === 'lax' || sameSite === 'strict' || sameSite === 'none') {
//                     cookie.sameSite = sameSite;
//                 }
//             } else {
//                 results.push({ name, value });
//             }
//         }
//     }

//     return results;
// };

export const setCookies = (cookies: Cookie[]): string[] => {
    return cookies.map((cookie) => {
        const parts = [`${cookie.name}=${cookie.value}`];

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

        return parts.join('; ');
    });
};
