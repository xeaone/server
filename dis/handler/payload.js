const mb1 = 1024 * 1024;
const decoder = new TextDecoder();
const combine = (chunks, size) => {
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
export const payloadData = (context) => {
    const state = context.state.get(payloadSymbol);
    if (!state)
        throw new Error('Payload - not initialized');
    if (state.ran)
        return state.data;
    else
        state.ran = true;
    if (!state.buffer) {
        state.data = null;
        return null;
    }
    const contentType = context.request.headers.get('content-type') || '';
    if (state.options.methods?.includes(context.method)) {
        if (state.options.parse === 'auto') {
            if (contentType.includes('text/plain')) {
                state.data = decoder.decode(state.buffer);
            }
            else if (contentType.includes('application/json')) {
                const text = decoder.decode(state.buffer);
                state.data = JSON.parse(text);
            }
            else if (contentType.includes('application/x-www-form-urlencoded')) {
                const text = decoder.decode(state.buffer);
                state.data = Object.fromEntries(new URLSearchParams(text));
            }
        }
        else if (state.options.parse === 'json') {
            const text = decoder.decode(state.buffer);
            state.data = JSON.parse(text);
        }
        else if (state.options.parse === 'text') {
            state.data = decoder.decode(state.buffer);
        }
        else if (state.options.parse === 'blob') {
            state.data = new Blob([state.buffer]);
        }
        else if (state.options.parse === 'arrayBuffer') {
            state.data = state.buffer;
        }
        else if (state.options.parse === 'urlencoded') {
            const text = decoder.decode(state.buffer);
            state.data = Object.fromEntries(new URLSearchParams(text));
        }
    }
    return state.data;
};
/**
 * Creates middleware that parses request bodies and exposes the result as `context.payload`.
 * By default, it selects the parser from the request's Content-Type header.
 */
export default function Payload(options = {}) {
    options.parse = options?.parse ?? 'auto';
    options.methods = options?.methods ?? ['POST', 'PUT', 'PATCH', 'QUERY'];
    const limit = (options.limit = options?.limit ?? mb1); // Default 1MB
    return async (context) => {
        if (context.state.has(payloadSymbol))
            return;
        const state = {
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
        if (state.buffer)
            return;
        if (!context.request.body)
            return;
        let size = 0;
        const chunks = [];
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
//# sourceMappingURL=payload.js.map