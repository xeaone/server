import { arrayBuffer, blob, json, text } from 'node:stream/consumers';

import type { Context, Method } from '../types.ts';

type Options = {
    methods?: Method;
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'urlencoded';
};

type Payload = any;


/**
 * Creates middleware that parses request bodies and exposes the result as `context.payload`.
 * By default, it selects the parser from the request's Content-Type header.
 */
export default (options?: Options) => {
    const parse = options?.parse ?? 'auto';
    const methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];

    return async (context: Context): Promise<void> => {
        let payload: Payload;

        const contentLength = context.request.headers.get('content-length');
        const transferEncoding = context.request.headers.get('transfer-encoding');
        const hasBody = transferEncoding || Number(contentLength) > 0;

        if (!hasBody) return;

        const contentType = context.request.headers.get('content-type') || '';

        if (methods.includes(context.method)) {
            if (parse === 'auto') {
                if (contentType.includes('text/plain')) {
                    payload = await context.request.text();
                } else if (contentType.includes('application/json')) {
                    payload = await context.request.json();
                } else if (contentType.includes('application/x-www-form-urlencoded')) {
                    // const body = await context.request.text();
                    // payload = Object.fromEntries(new URLSearchParams(body));
                }
            } else if (parse === 'json') {
                payload = await context.request.json();
            } else if (parse === 'text') {
                payload = await context.request.text();
            } else if (parse === 'blob') {
                payload = await context.request.blob();
            } else if (parse === 'arrayBuffer') {
                payload = await context.request.arrayBuffer();
            } else if (parse === 'urlencoded') {
                const body = await context.request.text();
                payload = Object.fromEntries(new URLSearchParams(body));
            }
        }

        return payload;
    };
};
