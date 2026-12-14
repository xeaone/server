import Context from './context.ts';
import { createServer } from 'node:http2';
import type { AddressInfo } from 'node:net';
import { Handle, Handler, Methods } from './types.ts';

// async function nodeRequest(request: Http2ServerRequest): Promise<Request> {
//     const protocol = request.headers[':scheme'] ?? 'http';
//     const host = request.headers[':authority'] ?? request.headers.host ?? 'localhost';
//     const url = `${protocol}://${host}${request.url ?? '/'}`;
//     const method = request.method ?? 'GET';
//     const headers = new Headers();
//     for (const [name, value] of Object.entries(request.headers)) {
//         if (name.startsWith(':')) continue;
//         if (Array.isArray(value)) for (const item of value) headers.append(name, item);
//         else if (value !== undefined) headers.set(name, value);
//     }
//     if (!headers.has('host')) headers.set('host', host);
//     const chunks: Buffer[] = [];
//     for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
//     const body = method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks);
//     return new Request(url, { method, headers, body: body ? new Uint8Array(body) : undefined });
// }

// async function sendResponse(response: Http2ServerResponse, result: Response): Promise<void> {
//     response.statusCode = result.status;
//     result.headers.forEach((value, name) => response.setHeader(name, value));
//     const cookies =
//         typeof (result.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie === 'function'
//             ? (result.headers as Headers & { getSetCookie: () => string[] }).getSetCookie()
//             : [];
//     if (cookies.length) response.setHeader('set-cookie', cookies);
//     if (result.body) {
//         const bytes = new Uint8Array(await result.arrayBuffer());
//         response.end(bytes);
//     } else {
//         response.end();
//     }
// }

const Server = (options?: { port?: number; hostname?: string }) => {
    const handlers: Handler[] = [];
    const port = options?.port ?? 0;
    const hostname = options?.hostname ?? '0.0.0.0';

    const instance = createServer(async (request, response) => {
        try {
            const context = new Context(request, response, instance);

            for (const handler of handlers) {
                if (response.writableEnded) {
                    break;
                } else {
                    if (handler.method !== '*' && handler.method.toUpperCase() !== context.method) continue;
                    if (!handler.pattern.test(context.url)) continue;
                    await handler.handle(context);
                }
            }

            if (!response.writableEnded) {
                return context.end();
            }
        } catch (error) {
            const serverError = error instanceof Error ? error : new Error(String(error));

            const code =
                'code' in serverError && typeof serverError.code === 'number' ? serverError.code : 500;

            const message =
                'message' in serverError && typeof serverError.message === 'string'
                    ? serverError.message
                    : 'Internal Server Error';

            console.error(`${request.method} ${request.url}`);
            console.error(serverError);

            response.statusCode = code;
            response.setHeader('Content-Type', 'application/json');
            response.end(`{ message: ${message} }`);
        }
    });

    return {
        instance,
        add(method: Methods, pattern: URLPatternInput, handle: Handle): void {
            handlers.push({
                handle,
                method: method || '*',
                pattern: new URLPattern(pattern, { ignoreCase: true })
            });
        },
        /** handle for any method or any url pattern  */
        use(handle: Handle): void {
            this.add('*', '*', handle);
        },
        /** http method based handlers */
        get(pattern: URLPatternInput, handle: Handle) {
            this.add('get', pattern, handle);
            return this;
        },
        post(pattern: URLPatternInput, handle: Handle) {
            this.add('post', pattern, handle);
            return this;
        },
        put(pattern: URLPatternInput, handle: Handle) {
            this.add('put', pattern, handle);
            return this;
        },
        connect(pattern: URLPatternInput, handle: Handle) {
            this.add('connect', pattern, handle);
            return this;
        },
        delete(pattern: URLPatternInput, handle: Handle) {
            this.add('delete', pattern, handle);
            return this;
        },
        head(pattern: URLPatternInput, handle: Handle) {
            this.add('head', pattern, handle);
            return this;
        },
        options(pattern: URLPatternInput, handle: Handle) {
            this.add('options', pattern, handle);
            return this;
        },
        patch(pattern: URLPatternInput, handle: Handle) {
            this.add('patch', pattern, handle);
            return this;
        },
        trace(pattern: URLPatternInput, handle: Handle) {
            this.add('trace', pattern, handle);
            return this;
        },
        any(pattern: URLPatternInput, handle: Handle) {
            this.add('*', pattern, handle);
            return this;
        },
        /** server controls */
        start() {
            return new Promise<void>((resolve, reject) => {
                instance.once('error', () => {
                    reject();
                });
                instance.listen(port, hostname, () => {
                    const address = instance.address() as AddressInfo;
                    console.log(address);
                    resolve();
                });
            });
        },
        stop() {
            return new Promise<void>((resolve, reject) => {
                instance.once('error', () => reject());
                instance.close(() => resolve());
            });
        }
    };
};

export default Server;
