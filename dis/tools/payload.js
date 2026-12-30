import { ContentTooLarge } from '../status.js';
const mb1 = 1024 * 1024;
const decoder = new TextDecoder();
const combine = (chunks, size) => {
    const result = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return result;
};
export const payloadSymbol = Symbol('payload');
export const payloadData = (context, parse) => {
    const state = context.state.get(payloadSymbol);
    if (!state)
        throw new Error('Payload - not initialized');
    const mode = parse ?? state.options.parse;
    if (!state.bytes)
        return state.data;
    if (mode === 'auto') {
        const contentType = context.request.headers.get('content-type') || '';
        if (contentType.includes('text/plain')) {
            state.data = decoder.decode(state.bytes);
        }
        else if (contentType.includes('application/json')) {
            const text = decoder.decode(state.bytes);
            state.data = JSON.parse(text);
        }
        else if (contentType.includes('application/octet-stream')) {
            state.data = state.bytes;
        }
        else if (contentType.includes('application/x-www-form-urlencoded')) {
            const text = decoder.decode(state.bytes);
            state.data = Object.fromEntries(new URLSearchParams(text));
        }
        else {
            state.data = state.bytes;
        }
        // contentType.includes('multipart/form-data')
    }
    else if (mode === 'json') {
        const text = decoder.decode(state.bytes);
        state.data = JSON.parse(text);
    }
    else if (mode === 'text') {
        state.data = decoder.decode(state.bytes);
    }
    else if (mode === 'blob') {
        state.data = new Blob([state.bytes]);
    }
    else if (mode === 'bytes') {
        state.data = state.bytes;
    }
    else if (mode === 'urlencoded') {
        const text = decoder.decode(state.bytes);
        state.data = Object.fromEntries(new URLSearchParams(text));
    }
    else {
        state.data = state.bytes;
    }
    return state.data;
};
/**
 * Creates middleware that parses request bodies and exposes the result as .
 * By default, it selects the parser from the request's Content-Type header.
 */
export const Payload = (options = {}) => {
    options.parse = options?.parse ?? 'auto';
    options.methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];
    const limit = (options.limit = options?.limit ?? mb1); // Default 1MB
    return async (context) => {
        if (context.state.has(payloadSymbol))
            return;
        const state = { options, data: null, bytes: null };
        context.state.set(payloadSymbol, state);
        if (state.bytes)
            return;
        if (!context.request.body)
            return;
        if (!state.options.methods?.includes(context.method))
            return;
        let size = 0;
        const chunks = [];
        for await (const chunk of context.request.body) {
            size += chunk.length;
            if (size > limit) {
                return context.end(ContentTooLarge);
            }
            chunks.push(chunk);
        }
        state.bytes = combine(chunks, size);
    };
};
//# sourceMappingURL=payload.js.map