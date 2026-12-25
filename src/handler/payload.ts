// import { arrayBuffer, blob, json, text } from 'node:stream/consumers';
import type { Context } from '../types.ts';

type PayloadOptions = {
    methods?: string[];
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'urlencoded';
};

interface PayloadState {
    data: any;
    ran: boolean;
    options: PayloadOptions;
}

export const payloadSymbol = Symbol('payload');

export const payloadData = async <R = any>(context: Context): Promise<R> => {
    const state = context.state.get(payloadSymbol) as undefined | PayloadState;
    if (!state) throw new Error('Payload - not initialized');

    const contentLength = context.request.headers.get('content-length');
    const transferEncoding = context.request.headers.get('transfer-encoding');
    const noBody = !(transferEncoding || Number(contentLength) > 0);

    if (noBody) return state.data;
    if (state.ran) return state.data;

    state.ran = true;

    const contentType = context.request.headers.get('content-type') || '';

    if (state.options.methods?.includes(context.method)) {
        if (state.options.parse === 'auto') {
            if (contentType.includes('text/plain')) {
                state.data = await context.request.text();
            } else if (contentType.includes('application/json')) {
                state.data = await context.request.json();
            } else if (contentType.includes('application/x-www-form-urlencoded')) {
                // const body = await context.request.text();
                // data = Object.fromEntries(new URLSearchParams(body));
            }
        } else if (state.options.parse === 'json') {
            state.data = await context.request.json();
        } else if (state.options.parse === 'text') {
            state.data = await context.request.text();
        } else if (state.options.parse === 'blob') {
            state.data = await context.request.blob();
        } else if (state.options.parse === 'arrayBuffer') {
            state.data = await context.request.arrayBuffer();
        } else if (state.options.parse === 'urlencoded') {
            const body = await context.request.text();
            state.data = Object.fromEntries(new URLSearchParams(body));
        }
    }

    return state.data as R;
};

/**
 * Creates middleware that parses request bodies and exposes the result as `context.payload`.
 * By default, it selects the parser from the request's Content-Type header.
 */
export default function Payload(options: PayloadOptions = {}) {
    options.parse = options?.parse ?? 'auto';
    options.methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];

    return (context: Context): void => {
        context.state.set(payloadSymbol, { options, data: null, ran: false });
    };
}
