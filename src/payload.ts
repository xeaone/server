import type Context from './context.ts';
import { arrayBuffer, blob, json, text } from 'node:stream/consumers';
import type { Method } from './types.ts';

type Options = {
    methods?: Method;
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer';
};

// type Payload = undefined | null | string | Record<string, any> | Array<any> | Blob | ArrayBuffer;
type Payload = any;

declare module './context.ts' {
    export default interface Context {
        payload: Payload;
    }
}

export default function Payload(options?: Options) {
    const parse = options?.parse ?? 'auto';
    const methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];

    return async (context: Context): Promise<void> => {
        let payload: Payload;

        const hasBody = !context.request?.stream?.endAfterHeaders;
        if (!hasBody) return;

        const contentType = context.request.headers['content-type'] || '';

        if (methods.includes(context.request.method)) {
            if (parse === 'auto') {
                if (contentType.includes('application/json')) {
                    payload = await json(context.request);
                    console.log(payload);
                } else if (contentType.includes('application/x-www-form-urlencoded')) {
                    const body = await text(context.request);
                    payload = Object.fromEntries(new URLSearchParams(body));
                }
            } else if (parse === 'json') {
                console.log(context.url.href);
                payload = await json(context.request);
            } else if (parse === 'arrayBuffer') {
                payload = await arrayBuffer(context.request);
            } else if (parse === 'blob') {
                payload = await blob(context.request);
            } else if (parse === 'text') {
                payload = await text(context.request);
            }
        }

        context.define('payload', payload);
    };
}
