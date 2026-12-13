import { STATUS_CODE, STATUS_TEXT } from './deps.ts';

import Forwarded from './forwarded.ts';
import Defenders from './defenders.ts';
import Normalize from './normalize.ts';
import Payload from './payload.ts';
import Context from './context.ts';
import Handler from './handler.ts';
import Session from './session.ts';
import Router from './router.ts';
import Cache from './cache.ts';
import Cors from './cors.ts';
import File from './file.ts';

import * as Handle from './handle.ts';
import * as Plugin from './plugin.ts';

const Codes = STATUS_CODE;
const Messages = STATUS_TEXT;

import { createServer, type Http2Server, type Http2ServerRequest, type Http2ServerResponse } from 'node:http2';
import type { AddressInfo } from 'node:net';

type NodeServeOptions = {
    port?: number;
    hostname?: string;
    signal?: AbortSignal;
    onListen?: (options: { port: number; hostname: string }) => void;
    onError?: (error: unknown) => unknown | Promise<unknown>;
    handler?: (request: Request) => Response | Promise<Response>;
};

async function nodeRequest(request: Http2ServerRequest): Promise<Request> {
    const protocol = request.headers[':scheme'] ?? 'http';
    const host = request.headers[':authority'] ?? request.headers.host ?? 'localhost';
    const url = `${protocol}://${host}${request.url ?? '/'}`;
    const method = request.method ?? 'GET';
    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) {
        if (name.startsWith(':')) continue;
        if (Array.isArray(value)) for (const item of value) headers.append(name, item);
        else if (value !== undefined) headers.set(name, value);
    }
    if (!headers.has('host')) headers.set('host', host);
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    const body = method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks);
    return new Request(url, { method, headers, body: body ? new Uint8Array(body) : undefined });
}

async function sendResponse(response: Http2ServerResponse, result: Response): Promise<void> {
    response.statusCode = result.status;
    result.headers.forEach((value, name) => response.setHeader(name, value));
    const cookies = typeof (result.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie === 'function'
        ? (result.headers as Headers & { getSetCookie: () => string[] }).getSetCookie()
        : [];
    if (cookies.length) response.setHeader('set-cookie', cookies);
    if (result.body) {
        const bytes = new Uint8Array(await result.arrayBuffer());
        response.end(bytes);
    } else {
        response.end();
    }
}

function Server(
    handlerOrOptions: ((request: Request) => Response | Promise<Response>) | NodeServeOptions,
    maybeOptions?: NodeServeOptions,
): { finished: Promise<void>; shutdown: () => Promise<void>; ref: () => Http2Server; unref: () => Http2Server } {
    const options = typeof handlerOrOptions === 'function'
        ? { ...maybeOptions, handler: handlerOrOptions }
        : handlerOrOptions;
    const handler = options.handler;
    if (!handler) throw new Error('Server - handler required');

    const httpServer = createServer(async (incoming, response) => {
        try {
            const request = await nodeRequest(incoming);
            await sendResponse(response, await handler(request));
        } catch (error) {
            const fallback = options.onError ? await options.onError(error) : undefined;
            if (fallback instanceof Response) await sendResponse(response, fallback);
            else {
                response.statusCode = 500;
                response.end('Internal Server Error');
            }
        }
    });

    const port = options.port ?? 8000;
    const hostname = options.hostname ?? '0.0.0.0';
    const finished = new Promise<void>((resolve, reject) => {
        httpServer.once('error', reject);
        httpServer.listen(port, hostname, () => {
            const address = httpServer.address() as AddressInfo;
            options.onListen?.({ port: address?.port ?? port, hostname });
            resolve();
        });
    });
    if (options.signal) {
        options.signal.addEventListener('abort', () => httpServer.close(), { once: true });
    }

    return {
        finished,
        shutdown: () => new Promise<void>((resolve, reject) => httpServer.close((error) => error ? reject(error) : resolve())),
        ref: () => httpServer,
        unref: () => (httpServer.unref(), httpServer),
    };
}

export {
    Handle,
    Handle as handle,

    Forwarded,
    Forwarded as forwarded,

    Defenders,
    Defenders as defenders,

    Normalize,
    Normalize as normalize,

    Payload,
    Payload as payload,

    Context,
    Context as context,

    Handler,
    Handler as handler,

    Plugin,
    Plugin as plugin,

    Router,
    Router as router,

    Server,
    Server as server,

    Session,
    Session as session,

    Cache,
    Cache as cache,

    File,
    File as file,

    Cors,
    Cors as cors,

    Codes,
    Codes as codes,

    Messages,
    Messages as messages,
};

export default {

    Forwarded,
    forwarded: Forwarded,

    Defenders,
    defenders: Defenders,

    Normalize,
    normalize: Normalize,

    Payload,
    payload: Payload,

    Context,
    context: Context,

    Handler,
    handler: Handler,

    Session,
    session: Session,

    Server,
    server: Server,

    Router,
    router: Router,

    Handle,
    handle: Handle,

    Plugin,
    plugin: Plugin,

    Cache,
    cache: Cache,

    File,
    file: File,

    Cors,
    cors: Cors,

    Codes,
    codes: Codes,

    Messages,
    messages: Messages,
} as const;
