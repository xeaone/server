import { arrayBuffer, blob, json, text } from 'node:stream/consumers';

import type Context from '../context.ts';
import type { Method } from '../types.ts';

type Options = {
    methods?: Method;
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'urlencoded';
};

type Payload = any;

declare module '../context.ts' {
    export default interface Context {
        payload: Payload;
    }
}

/**
 * Creates middleware that parses request bodies and exposes the result as `context.payload`.
 * By default, it selects the parser from the request's Content-Type header.
 */
export default function Payload(options?: Options) {
    const parse = options?.parse ?? 'auto';
    const methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];

    return async (context: Context): Promise<void> => {
        let payload: Payload;

        const contentLength = context.request.headers['content-length'];
        const transferEncoding = context.request.headers['transfer-encoding'];
        const hasBody = transferEncoding || Number(contentLength) > 0;

        if (!hasBody) return;

        const contentType = context.request.headers['content-type'] || '';

        if (methods.includes(context.method)) {
            if (parse === 'auto') {
                if (contentType.includes('text/plain')) {
                    payload = await text(context.request);
                } else if (contentType.includes('application/json')) {
                    payload = await json(context.request);
                } else if (contentType.includes('application/x-www-form-urlencoded')) {
                    const body = await text(context.request);
                    payload = Object.fromEntries(new URLSearchParams(body));
                }
            } else if (parse === 'json') {
                payload = await json(context.request);
            } else if (parse === 'text') {
                payload = await text(context.request);
            } else if (parse === 'blob') {
                payload = await blob(context.request);
            } else if (parse === 'arrayBuffer') {
                payload = await arrayBuffer(context.request);
            } else if (parse === 'urlencoded') {
                const body = await text(context.request);
                payload = Object.fromEntries(new URLSearchParams(body));
            }
        }

        context.define('payload', payload);
    };
}
