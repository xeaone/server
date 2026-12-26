import crypto from 'node:crypto';

import type { Context } from '../types.ts';
import { Forbidden, Unauthorized } from '../status.ts';

const second = 1000;
const minute = second * 60;
const hour = minute * 60;
const day = hour * 24;

type Callback = (context: Context) => Promise<void> | void;
type Exclude = [method: string, path: string, ...paths: string[]];

type SessionData = Record<string, any>;

interface SessionOptions {
    secret: string;

    name?: string;
    exclude?: Exclude[];
    expiration?: number;

    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    partitioned?: boolean;
    sameSite?: 'Strict' | 'Lax' | 'None';

    validate?: Callback;
    forbidden?: Callback;
    unauthorized?: Callback;
}

interface SessionState {
    data: SessionData;
    options: SessionOptions;
}

const excluded = (method: string, path: string, excludes?: Exclude[]) => {
    return excludes
        ? excludes.some(
              ([excludeMethod, ...excludePaths]) =>
                  (excludeMethod.toLowerCase() === 'any' || excludeMethod.toUpperCase() === method) &&
                  excludePaths.some((excludePath) => new URLPattern({ pathname: excludePath }).test(path)),
          )
        : false;
};

const extract = (options: SessionOptions, cookie: string): SessionData | null => {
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

export const sessionSymbol = Symbol('session');

export const sessionCreate = (context: Context, data: SessionData) => {
    const state = context.state.get(sessionSymbol) as undefined | SessionState;
    if (!state) throw new Error('Session - not initialized');

    const { secret, name, secure, httpOnly, sameSite, partitioned, domain, expiration } = state.options;

    if (!secret) throw new Error('Session - secret required');
    if (!expiration) throw new Error('Session - expiration required');

    const time = Date.now();
    const content = JSON.stringify(data);
    const decoded = `${content}.${time}`;
    const encoded = Buffer.from(decoded).toString('base64url');
    const signature = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
    const value = `${encoded}.${signature}`;

    let cookie = `${name}=${value}`;

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (domain) cookie += `;Domain=${domain}`;
    if (partitioned) cookie += ';Partitioned';
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie += `;Max-Age=${expiration / 1000}`;

    if (cookie.length > 4090) throw new Error('Session - cookie size invalid');

    context.headers.set('set-cookie', cookie);
};

export const sessionRemove = (context: Context) => {
    const state = context.state.get(sessionSymbol) as undefined | SessionState;
    if (!state) throw new Error('Session - not initialized');

    const { name, secure, httpOnly, partitioned, sameSite } = state.options;

    let cookie = '';

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (partitioned) cookie += ';Partitioned';
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie = `${name}=${cookie};Max-Age=0`;

    context.headers.set('set-cookie', cookie);
};

export const sessionData = (context: Context): SessionData => {
    const state = context.state.get(sessionSymbol) as undefined | SessionState;
    if (!state) throw new Error('Session - not initialized');
    return state.data;
};

export default function Session(options: SessionOptions) {
    if (!options) throw new Error('Session - options required');
    if (!options.secret) throw new Error('Session - secret required');

    options.exclude = options.exclude ?? [];
    options.name = options.name ?? 'session';
    options.expiration = options.expiration ?? day;

    options.domain = options.domain ?? '';
    options.secure = options.secure ?? true;
    options.httpOnly = options.httpOnly ?? true;
    options.sameSite = options.sameSite ?? 'Strict';
    options.partitioned = options.partitioned ?? false;

    const forbidden = options.forbidden ?? ((context: Context) => context.forbidden(null));
    const unauthorized = options.unauthorized ?? ((context: Context) => context.unauthorized(null));

    // if (typeof forbidden !== 'function') throw new Error('Session - forbidden required');
    // if (typeof unauthorized !== 'function') throw new Error('Session - unauthorized required');
    // if (!validate || typeof validate !== 'function') throw new Error('Session - validate required');

    /** get cookie value by name */
    const pattern = new RegExp(`(^|; )(${options.name}=(.*?))(;|$)`);

    return async (context: Context): Promise<Response | void> => {
        // return async (context: Context): Promise<Response | symbol | void> => {
        context.state.set(sessionSymbol, { options, data: null });

        // if path and method excluded then skip auth check
        if (excluded(context.method, context.url.pathname, options.exclude)) {
            return;
        }

        const cookie = (context.request.headers.get('cookie') ?? '').match(pattern)?.[3] ?? '';
        if (!cookie) return unauthorized(context);

        const data = extract(options, cookie);
        if (!data) return unauthorized(context);

        context.state.set(sessionSymbol, { options, data });

        if (options.validate) {
            await options.validate(context);
        }
    };
}
