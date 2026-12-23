import type { NodeRequest, NodeResponse } from '../types.ts';
import { Readable } from 'node:stream';
import { realpathSync } from 'node:fs';
import { dirname } from 'node:path';
/**
 * returns the entry path
 */
export const entryFolder = () => {
    return dirname(realpathSync(process.argv[1]));
};

/** methods the fetch spec forbids a body on */
const bodyLess = new Set(['GET', 'HEAD']);

/**
 * should convert a node request to web request
 */
export const toWebRequest = (request: NodeRequest): Request => {
    const headers = new Headers();
    const raw = request.headers;

    for (const [key, value] of Object.entries(raw)) {
        if (Array.isArray(value)) {
            value.forEach((v) => headers.append(key, v));
        } else {
            headers.set(key, value ?? '');
        }
    }

    const encrypted = 'encrypted' in request.socket && request.socket.encrypted;
    const authority = request.headers[':authority']?.toString().split(',').at(0) ?? '';
    const scheme = request.headers[':scheme']?.toString().split(',').at(0) ?? '';
    const host = request.headers.host ?? '';

    const port = request.socket.localPort;
    const address = request.socket.localAddress;

    // const forwardedFor = request.headers['x-forwarded-for'];
    // const forwardedProto = request.headers['x-forwarded-proto'];

    const url = new URL(request.url ?? '/', 'http://localhost');

    url.host = authority || host || `${address}:${port}`;
    url.protocol = scheme || encrypted ? 'https' : 'http';

    const method = (request.method ?? 'GET').toUpperCase();
    const init: RequestInit & { duplex?: 'half' } = { method, headers };

    // the fetch spec forbids bodies on GET/HEAD, and node always gives us a stream
    if (!bodyLess.has(method) && typeof (request as any).on === 'function') {
        init.body = Readable.toWeb(request as any) as unknown as ReadableStream;
        init.duplex = 'half';
    }

    return new Request(url, init);
};
