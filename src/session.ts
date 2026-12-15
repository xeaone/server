import { decodeBase64Url, encodeBase64Url } from './deps.ts';
import type Context from './context.ts';

/*
    Base64 URL: https://www.ietf.org/rfc/rfc4648.txt
    Secure Session Cookies: https://tools.ietf.org/html/rfc6896
*/

type SameSite = 'Strict' | 'Lax' | 'None';
type Forbidden = (context: Context) => Promise<void> | void;
type Unauthorized = (context: Context) => Promise<void> | void;
type Validate = (context: Context, data: any) => Promise<void> | void;

const second = 1000;
const minute = second * 60;
const hour = minute * 60;
const day = hour * 24;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

declare module './context.ts' {
    interface Tools {
        session: {
            data: any;
        };
    }
}

interface Options {
    secret: string;
    signature: string;
    validate: Validate;

    name?: string;
    expiration?: number;

    domain?: string;
    secure?: boolean;
    httpOnly?: boolean;
    sameSite?: SameSite;

    key?: number;
    salt?: number;
    vector?: number;
    iterations?: number;

    forbidden?: Forbidden;
    unauthorized?: Unauthorized;
}

const encrypt = async (
    data: string,
    secret: string,
    saltLength: number,
    vectorLength: number,
    iterations: number
): Promise<string> => {
    if (!data) throw new Error('Session - data required');
    if (!secret) throw new Error('Session - secret required');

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

const decrypt = async (
    encrypted: string,
    secret: string,
    saltLength: number,
    vectorLength: number,
    iterations: number
): Promise<string> => {
    if (!encrypted) throw new Error('Session - encrypted required');
    if (!secret) throw new Error('Session - secret required');

    const decoded = decodeBase64Url(encrypted);

    const vector = decoded.slice(saltLength, saltLength + vectorLength);
    const salt = decoded.slice(0, saltLength);
    const data = decoded.slice(saltLength + vectorLength);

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
        await crypto.subtle.decrypt({ name: 'AES-CBC', iv: vector }, key, data)
        // await crypto.subtle.decrypt({ name: 'AES-CBC', iv: vector }, key, new Uint8Array(data))
    );

    const [content, parse] = decrypted.split('|');

    return parse === 't' ? JSON.parse(content) : content;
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

const create = async (
    data: string | Record<string, unknown>,
    name: string,
    secure: boolean,
    httpOnly: boolean,
    sameSite: SameSite,
    domain: string,
    expiration: number,
    secret: string,
    signature: string,
    saltLength: number,
    vectorLength: number,
    iterations: number
): Promise<string> => {
    if (!data) throw new Error('Session - data required');

    const time = Date.now();
    const isString = typeof data === 'string';
    const parsed = isString ? data : JSON.stringify(data);
    const encrypted = await encrypt(
        `${parsed}|${isString ? 'f' : 't'}`,
        secret,
        saltLength,
        vectorLength,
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

const destroy = (name: string, secure: boolean, httpOnly: boolean, sameSite: SameSite): string => {
    let cookie = '';

    if (secure) cookie += ';Secure';
    if (httpOnly) cookie += ';HttpOnly';
    if (sameSite) cookie += `;SameSite=${sameSite}`;

    cookie = `${name}=${cookie};Max-Age=0`;

    return cookie;
};

export default function Session(options: Options) {
    if (!options) throw new Error('Session - options required');

    const {
        validate,
        secret,
        signature,

        name = 'session',
        expiration = day,

        domain = '',
        secure = true,
        httpOnly = true,
        sameSite = 'Strict',

        salt = 16,
        vector = 16,
        iterations = 10000,

        forbidden: onForbidden,
        unauthorized: onUnauthorized
    } = options;

    /** find cookie */
    const pattern = new RegExp(`(^|; )(${name}=(.*?))(;|$)`);

    const forbidden = onForbidden ?? ((context: Context) => context.forbidden());
    const unauthorized = onUnauthorized ?? ((context: Context) => context.unauthorized());

    if (!secret || typeof secret !== 'string') throw new Error('Session - secret required');
    if (!signature || typeof signature !== 'string') throw new Error('Session - signature required');
    if (!validate || typeof validate !== 'function') throw new Error('Session - validate required');

    if (typeof forbidden !== 'function') throw new Error('Session - forbidden required');
    if (typeof unauthorized !== 'function') throw new Error('Session - unauthorized required');

    return Object.assign(
        async (context: Context): Promise<void> => {
            // context.set('session', {});
            context.tool.session = { data: null };

            const cookie = (context.request.headers['cookie'] ?? '').match(pattern)?.[3] ?? '';
            if (!cookie) return unauthorized(context);

            const [encrypted, stamped, signed] = cookie.split('|');
            if (!encrypted || !stamped || !signed) return unauthorized(context);

            const unsigned = await unsign(encrypted, stamped, signed, signature);
            if (!unsigned) return unauthorized(context);

            const unstamped = unstamp(stamped);
            if (!unstamped) return unauthorized(context);

            const decrypted = await decrypt(encrypted, secret, salt, vector, iterations);
            if (!decrypted) return unauthorized(context);

            context.tool.session.data = decrypted;

            await validate(context, decrypted);
        },
        {
            create: async (context: Context, data: string | Record<string, unknown>) => {
                const cookie = await create(
                    data,
                    name,
                    secure,
                    httpOnly,
                    sameSite,
                    domain,
                    expiration,
                    secret,
                    signature,
                    salt,
                    vector,
                    iterations
                );

                context.response.setHeader('set-cookie', cookie);
            },
            destroy: (context: Context) => {
                const cookie = destroy(name, secure, httpOnly, sameSite);
                context.response.setHeader('set-cookie', cookie);
            },
            read: (context: Context) => {
                return context.tool.session.data;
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
