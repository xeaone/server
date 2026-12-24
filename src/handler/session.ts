import crypto from 'node:crypto';
import excluded from '../tool/exclude.ts';

import type { Context, Exclude } from '../types.ts';
import { Forbidden, Unauthorized } from '../status.ts';

/*
    Base64 URL: https://www.ietf.org/rfc/rfc4648.txt
    Secure Session Cookies: https://tools.ietf.org/html/rfc6896
*/

type SameSite = 'Strict' | 'Lax' | 'None';
type Callback = (context: Context) => Promise<void> | void;

const second = 1000;
const minute = second * 60;
const hour = minute * 60;
const day = hour * 24;

type Data = Record<string, any>;

interface Options {
    secret: string;

    name?: string;
    exclude?: Exclude[];
    expiration?: number;

    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: SameSite;

    validate?: Callback;
    forbidden?: Callback;
    unauthorized?: Callback;
}

const extract = (options: Options, cookie: string): Data | null => {
    const { secret, expiration } = options;

    if (!cookie) return null;
    if (!secret) return null;
    if (!expiration) return null;

    const [encoded, signature] = cookie.split('.');
    if (!encoded || !signature) return null;

    const clientSignature = Buffer.from(signature);
    const serverSignature = Buffer.from(
        crypto.createHmac('sha256', secret).update(encoded).digest('base64url'),
    );

    if (clientSignature.length !== serverSignature.length) return null;
    if (!crypto.timingSafeEqual(clientSignature, serverSignature)) return null;

    try {
        const decoded = Buffer.from(encoded, 'base64url').toString('utf8');
        const [content, time] = decoded.split('.');

        const current = Date.now();
        const expires = Number(time) + expiration;
        if (current > expires) return null;

        return JSON.parse(content);
    } catch {
        return null;
    }
};

const create = (options: Options, data: Data): string => {
    const { secret } = options;

    if (!secret) throw new Error('Session - secret required');

    const time = Date.now();
    const content = JSON.stringify(data);
    const decoded = `${content}.${time}`;
    const encoded = Buffer.from(decoded).toString('base64url');
    const signature = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
    const value = `${encoded}.${signature}`;

    const { name, secure, httpOnly, sameSite, domain, expiration } = options;

    if (!expiration) throw new Error('Session - expiration required');

    let cookie = `${name}=${value}`;

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (domain) cookie += `;Domain=${domain}`;
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie += `;Max-Age=${expiration / 1000}`;

    if (cookie.length > 4090) throw new Error('Session - cookie size invalid');

    return cookie;
};

const remove = (options: Options): string => {
    const { name, secure, httpOnly, sameSite } = options;

    let cookie = '';

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie = `${name}=${cookie};Max-Age=0`;

    return cookie;
};

export default (options: Options) => {
    if (!options) throw new Error('Session - options required');
    if (!options.secret) throw new Error('Session - secret required');

    // options.exclude = options.exclude ?? [];
    options.name = options.name ?? 'session';
    options.expiration = options.expiration ?? day;

    options.domain = options.domain ?? '';
    options.secure = options.secure ?? true;
    options.httpOnly = options.httpOnly ?? true;
    options.sameSite = options.sameSite ?? 'Strict';

    const forbidden =
        options.forbidden ??
        ((context: Context) => {
            context.status = Forbidden;
            context.body = null;
            return context.response;
        });

    const unauthorized =
        options.unauthorized ??
        ((context: Context) => {
            context.status = Unauthorized;
            context.body = null;
            return context.response;
        });

    // if (typeof forbidden !== 'function') throw new Error('Session - forbidden required');
    // if (typeof unauthorized !== 'function') throw new Error('Session - unauthorized required');
    // if (!validate || typeof validate !== 'function') throw new Error('Session - validate required');

    /** get cookie value by name */
    const pattern = new RegExp(`(^|; )(${options.name}=(.*?))(;|$)`);

    return Object.assign(
        async (context: Context): Promise<Response | void> => {
            let data: Record<string, unknown>;

            // context.define('session', {
            //     get data() {
            //         return data;
            //     },
            //     create(data: Data) {
            //         const cookie = create(options, data);
            //         context.response.setHeader('set-cookie', cookie);
            //     },
            //     remove() {
            //         const cookie = remove(options);
            //         context.response.setHeader('set-cookie', cookie);
            //     },
            // });

            // if path and method excluded then skip auth check
            if (excluded(context.method, context.url.pathname, options.exclude)) {
                return;
            }

            const cookie = (context.request.headers.get('cookie') ?? '').match(pattern)?.[3] ?? '';
            if (!cookie) return unauthorized(context);

            const extracted = extract(options, cookie);
            if (!extracted) return unauthorized(context);

            data = extracted;

            if (options.validate) {
                await options.validate(context);
            }
        },
        {
            create: (context: Context, data: Data) => {
                const cookie = create(options, data);
                context.headers.set('set-cookie', cookie);
            },
            remove: (context: Context) => {
                const cookie = remove(options);
                context.headers.set('set-cookie', cookie);
            },
            data: (context: Context) => {
                // return data;
            },
        },
    );
};
