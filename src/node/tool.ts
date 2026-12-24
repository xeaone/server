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

import { pipeline } from 'node:stream/promises';
import type { ReadableStream as NodeWebReadableStream } from 'node:stream/web';

export const toNodeResponse = (webResponse: Response, nodeResponse: NodeResponse): NodeResponse => {
    // 1. Copy status code and message
    nodeResponse.statusCode = webResponse.status;
    if (webResponse.statusText) {
        nodeResponse.statusMessage = webResponse.statusText;
    }

    // 2. Copy headers (handling multiple Set-Cookie headers properly)
    webResponse.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'set-cookie') {
            nodeResponse.setHeader(key, value);
        }
    });

    const cookies = webResponse.headers.getSetCookie();
    if (cookies.length > 0) {
        nodeResponse.setHeader('Set-Cookie', cookies);
    }

    // // 3. Stream the body or end the response if empty
    // if (webResponse.body) {
    //     // Cast bridges the subtle type mismatch between global DOM ReadableStream and node:stream/web
    //     const nodeStream = Readable.fromWeb(webResponse.body as unknown as NodeWebReadableStream);
    //     await pipeline(nodeStream, nodeResponse);
    // } else {
    //     nodeResponse.end();
    // }
    return nodeResponse;
};
