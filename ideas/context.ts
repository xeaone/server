import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Http2ServerRequest, Http2ServerResponse } from 'node:http2';

type NodeRequest = Http2ServerRequest | IncomingMessage;
type NodeResponse = Http2ServerResponse | ServerResponse;

export interface Context {
    readonly url: URL;
    readonly method: string;
    readonly request: Request;
    readonly response: Response;
    readonly input: NodeRequest | Request;
    readonly output: NodeResponse | Response | undefined;
}

/** methods the fetch spec forbids a body on */
const bodyLess = new Set(['GET', 'HEAD']);

/**
 * should convert a node request to web request
 */
const convert = (request: NodeRequest): Request => {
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
/**
 *
 */
export default (request: NodeRequest | Request, response?: NodeResponse | Response): Context => {
    const preparedRequest = request instanceof Request ? request : convert(request);
    const preparedResponse = response instanceof Response ? response : new Response();
    const url = new URL(preparedRequest.url);

    return {
        get input() {
            return request;
        },
        get output() {
            return response;
        },
        get request() {
            return preparedRequest;
        },
        get response() {
            return preparedResponse;
        },
        get method() {
            return preparedRequest.method;
        },
        get url() {
            return url;
        },
    };
};
