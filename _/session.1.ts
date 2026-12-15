import { decodeBase64Url, encodeBase64Url } from './tools.ts';
import type Context from './context.ts';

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

const salts = 16;
const vectors = 16;
const iterations = 10000;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

declare module './context.ts' {
    export default interface Context {
        session: {
            data: Record<string, string>;
            // create: (data: Record<string, unknown>) => Promise<void>;
            // destroy: () => void;
        };
    }
}

interface Options {
    secret: string;
    signature: string;

    name?: string;
    expiration?: number;

    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: SameSite;

    validate?: Callback;
    forbidden?: Callback;
    unauthorized?: Callback;
}

const encrypt = async (
    data: string,
    secret: string,
    saltLength: number,
    vectorLength: number,
    iterations: number
): Promise<string> => {
    if (!secret) throw new Error('Session - secret required');
    if (!data) throw new Error('Session - decrypted data required');

    const salt = crypto.getRandomValues(new Uint8Array(saltLength));
    const vector = crypto.getRandomValues(new Uint8Array(vectorLength));

    const material = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'PBKDF2' }, false, [
        'deriveBits',
        'deriveKey'
    ]);

    const key = await crypto.subtle.deriveKey(
        { salt, name: 'PBKDF2', hash: 'SHA-256', iterations },
        material,
        { name: 'AES-CBC', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );

    const encrypted = await crypto.subtle.encrypt({ name: 'AES-CBC', iv: vector }, key, encoder.encode(data));

    return encodeBase64Url(new Uint8Array([...salt, ...vector, ...new Uint8Array(encrypted)]));
};

const decrypt = async (data: string, secret: string): Promise<string> => {
    if (!secret) throw new Error('Session - secret required');
    if (!data) throw new Error('Session - encrypted data required');

    const decoded = decodeBase64Url(data);

    const vector = decoded.slice(salts, salts + vectors);
    const salt = decoded.slice(0, salts);
    const payload = decoded.slice(salts + vectors);

    const material = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'PBKDF2' }, false, [
        'deriveBits',
        'deriveKey'
    ]);

    const key = await crypto.subtle.deriveKey(
        { salt, name: 'PBKDF2', hash: 'SHA-256', iterations },
        material,
        { name: 'AES-CBC', length: 256 },
        true,
        ['encrypt', 'decrypt']
    );

    const decrypted = decoder.decode(
        await crypto.subtle.decrypt({ name: 'AES-CBC', iv: vector }, key, payload)
        // await crypto.subtle.decrypt({ name: 'AES-CBC', iv: vector }, key, new Uint8Array(payload))
    );

    return decrypted;
    // const [content, parse] = decrypted.split('|');
    // return parse === 't' ? JSON.parse(content) : content;
};

const sign = async (encrypted: string, stamped: string, signature: string): Promise<string> => {
    if (!encrypted) throw new Error('Session - encrypted required');
    if (!signature) throw new Error('Session - signature required');
    if (!stamped) throw new Error('Session - stamped required');

    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(signature),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    );

    const signed = await crypto.subtle.sign('HMAC', key, encoder.encode(`${encrypted}|${stamped}`));

    return encodeBase64Url(new Uint8Array(signed));
};

const unsign = async (
    encrypted: string,
    stamped: string,
    signed: string,
    signature: string
): Promise<boolean> => {
    if (!encrypted) throw new Error('Session - encrypted required');
    if (!signature) throw new Error('Session - signature required');
    if (!stamped) throw new Error('Session - stamped required');
    if (!signed) throw new Error('Session - signed required');

    const decoded = decodeBase64Url(signed);

    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(signature),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify']
    );

    const computed = new Uint8Array(
        await crypto.subtle.sign('HMAC', key, encoder.encode(`${encrypted}|${stamped}`))
    );

    if (computed.byteLength !== decoded.byteLength) return false;

    return decoder.decode(computed) === decoder.decode(decoded);
};

const stamp = (time: number, expiration: number): string => {
    if (!time) throw new Error('Session - time required');
    return encodeBase64Url(`${time + expiration}`);
};

const unstamp = (time: string): boolean => {
    if (!time) throw new Error('Session - time required');
    const decoded = decoder.decode(decodeBase64Url(time));
    const expiresAt = Number(decoded);
    return Boolean(expiresAt) && Date.now() < expiresAt;
};

const parse = (data: string) => {
    try {
        return JSON.parse(data);
    } catch {
        return null;
    }
};

const create = async (options: Options, data: Record<string, unknown>): Promise<string> => {
    if (!data) throw new Error('Session - data required');

    const { name, secure, httpOnly, sameSite, domain, secret, expiration, signature } = options;

    if (!expiration) throw new Error('Session - expiration required');

    const time = Date.now();
    // const isString = typeof data === 'string';
    // const parsed = isString ? data : JSON.stringify(data);
    const encrypted = await encrypt(
        JSON.stringify(data),
        // `${parsed}|${isString ? 'f' : 't'}`,
        secret,
        salts,
        vectors,
        iterations
    );

    const stamped = stamp(time, expiration);
    const signed = await sign(encrypted, stamped, signature);

    let cookie = `${name}=${encrypted}|${stamped}|${signed}`;

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (domain) cookie += `;Domain=${domain}`;
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie += `;Max-Age=${expiration / 1000}`;

    if (encoder.encode(cookie).length > 4090) throw new Error('Session - cookie size invalid');

    return cookie;
};

const destroy = (options: Options): string => {
    const { name, secure, httpOnly, sameSite } = options;

    let cookie = '';

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie = `${name}=${cookie};Max-Age=0`;

    return cookie;
};

export default function Session(options: Options) {
    if (!options) throw new Error('Session - options required');
    if (!options.secret) throw new Error('Session - secret required');
    if (!options.signature) throw new Error('Session - signature required');

    options.name = options.name ?? 'session';
    options.expiration = options.expiration ?? day;

    options.domain = options.domain ?? '';
    options.secure = options.secure ?? true;
    options.httpOnly = options.httpOnly ?? true;
    options.sameSite = options.sameSite ?? 'Strict';

    const forbidden = options.forbidden ?? ((context: Context) => context.forbidden());
    const unauthorized = options.unauthorized ?? ((context: Context) => context.unauthorized());

    if (typeof forbidden !== 'function') throw new Error('Session - forbidden required');
    if (typeof unauthorized !== 'function') throw new Error('Session - unauthorized required');
    // if (!validate || typeof validate !== 'function') throw new Error('Session - validate required');

    /** find cookie */
    const pattern = new RegExp(`(^|; )(${options.name}=(.*?))(;|$)`);

    return Object.assign(
        async (context: Context): Promise<void> => {
            let data: Record<string, string>;

            context.define('session', {
                get data() {
                    return data;
                },
                async create(data: Record<string, unknown>) {
                    const cookie = await create(options, data);
                    context.response.setHeader('set-cookie', cookie);
                },
                destroy() {
                    const cookie = destroy(options);
                    context.response.setHeader('set-cookie', cookie);
                }
            });

            const cookie = (context.request.headers['cookie'] ?? '').match(pattern)?.[3] ?? '';
            if (!cookie) return unauthorized(context);

            const [encrypted, stamped, signed] = cookie.split('|');
            if (!encrypted || !stamped || !signed) return unauthorized(context);

            const unsigned = await unsign(encrypted, stamped, signed, options.signature);
            if (!unsigned) return unauthorized(context);

            const unstamped = unstamp(stamped);
            if (!unstamped) return unauthorized(context);

            const decrypted = await decrypt(encrypted, options.secret);
            if (!decrypted) return unauthorized(context);

            const parsed = parse(decrypted);
            if (!parsed) return unauthorized(context);

            data = parsed;

            // await validate(context, decrypted);
        },
        {
            create: async (context: Context, data: Record<string, unknown>) => {
                const cookie = await create(options, data);
                context.response.setHeader('set-cookie', cookie);
            },
            destroy: (context: Context) => {
                const cookie = destroy(options);
                context.response.setHeader('set-cookie', cookie);
            },
            data: (context: Context) => {
                return context.session.data;
            }
        }
    );
}

// const secret = 'secret';
// const signature = 'signature';
// const session = Session({ secret, signature });

// const e = await session.encrypt('hello world');
// console.log(e);

// const d = await session.decrypt(e);
// console.log(d);

// const now = Date.now();

// const s = await session.sign(e, `${now}`);
// console.log(s);

// const u = await session.unsign(e, `${now}`, s);
// console.log(u);
