// import { arrayBuffer, blob, json, text } from 'node:stream/consumers';
import type { Context } from '../types.ts';

type PayloadOptions = {
    methods?: string[];
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'urlencoded';
    limit?: number; // Maximum body size in bytes (default: 1MB)
};

interface PayloadState {
    data: any;
    ran: boolean;
    buffer: Uint8Array<ArrayBuffer> | null;
    // buffer: Buffer | null;
    options: PayloadOptions;
}

const mb1 = 1024 * 1024;
const decoder = new TextDecoder();

const combine = (chunks: Array<Uint8Array<ArrayBuffer>>, size: number) => {
    // 2. Allocate a single Uint8Array of the exact size
    const result = new Uint8Array(size);

    let offset = 0;
    for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.byteLength;
    }

    return result;
};

export const payloadSymbol = Symbol('payload');

export const payloadData = <R = any>(context: Context): R => {
    const state = context.state.get(payloadSymbol) as undefined | PayloadState;
    if (!state) throw new Error('Payload - not initialized');

    if (state.ran) return state.data;
    else state.ran = true;

    if (!state.buffer) {
        state.data = null;
        return null as R;
    }

    const contentType = context.request.headers.get('content-type') || '';

    if (state.options.methods?.includes(context.method)) {
        if (state.options.parse === 'auto') {
            if (contentType.includes('text/plain')) {
                state.data = decoder.decode(state.buffer);
            } else if (contentType.includes('application/json')) {
                const text = decoder.decode(state.buffer);
                state.data = JSON.parse(text);
            } else if (contentType.includes('application/x-www-form-urlencoded')) {
                const text = decoder.decode(state.buffer);
                state.data = Object.fromEntries(new URLSearchParams(text));
            }
        } else if (state.options.parse === 'json') {
            const text = decoder.decode(state.buffer);
            state.data = JSON.parse(text);
        } else if (state.options.parse === 'text') {
            state.data = decoder.decode(state.buffer);
        } else if (state.options.parse === 'blob') {
            state.data = new Blob([state.buffer]);
        } else if (state.options.parse === 'arrayBuffer') {
            state.data = state.buffer;
        } else if (state.options.parse === 'urlencoded') {
            const text = decoder.decode(state.buffer);
            state.data = Object.fromEntries(new URLSearchParams(text));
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

    const limit = (options.limit = options?.limit ?? mb1); // Default 1MB

    return async (context: Context): Promise<Response | void> => {
        if (context.state.has(payloadSymbol)) return;

        const state: PayloadState = {
            options,
            data: null,
            ran: false,
            buffer: null,
        };

        context.state.set(payloadSymbol, state);

        //         const contentLength = context.request.headers.get('content-length');
        //         const transferEncoding = context.request.headers.get('transfer-encoding');
        //
        //         if (!transferEncoding) return;
        //         if (!contentLength || Number(contentLength) > limit) return;

        if (state.buffer) return;
        if (!context.request.body) return;

        let size = 0;
        const chunks: Array<Uint8Array<ArrayBuffer>> = [];
        for await (const chunk of context.request.body) {
            size += chunk.length;
            if (size > limit) {
                return context.contentTooLarge();
            }
            chunks.push(chunk);
        }

        state.buffer = combine(chunks, size);
    };
}
