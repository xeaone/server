import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createSecureServer, createServer as createHttp2Server } from 'node:http2';

import { resolve } from 'node:path';

import type {
    Handle,
    Handler,
    Methods,
    NodeRequest,
    NodeResponse,
    NodeServer,
    NodeServerOptions
} from './types.ts';
import Context from './context.ts';

const Server = (
    options: {
        port?: number;
        hostname?: string;
        key?: string;
        cert?: string;
        protocol?: 'http1' | 'https1' | 'http2' | 'https2';
    } & NodeServerOptions = {}
) => {
    const handlers: Handler[] = [];
    const port = options?.port ?? 0;
    const hostname = options?.hostname ?? '0.0.0.0';

    const protocol = options.protocol ?? (options.key || options.cert ? 'https2' : 'http2');
    const secure = protocol === 'https1' || protocol === 'https2';
    const hasCredentials = Boolean(options.key || options.cert);

    if (Boolean(options.key) !== Boolean(options.cert)) throw new Error('Server - key requires cert');
    if (secure && !hasCredentials) throw new Error('Server - HTTPS protocol requires key and cert');
    if (!secure && hasCredentials) throw new Error('Server - key and cert require HTTPS protocol');

    if (options.key) {
        options.key = readFileSync(resolve(import.meta.dirname, options.key), 'utf8');
    }

    if (options.cert) {
        options.cert = readFileSync(resolve(import.meta.dirname, options.cert), 'utf8');
    }

    let instance: NodeServer;
    switch (protocol) {
        case 'http1':
            instance = createHttpServer(options);
            break;
        case 'https1':
            instance = createHttpsServer(options);
            break;
        case 'http2':
            instance = createHttp2Server(options);
            break;
        case 'https2':
            instance = createSecureServer(options);
            break;
    }

    instance.on('request', async (request: NodeRequest, response: NodeResponse) => {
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

            if (!response.headersSent) {
                response.writeHead(code, { 'Content-Type': 'application/json' });
            }

            if (!response.writableEnded) {
                response.end(`{ message: ${message} }`);
            }
        }
    });

    return {
        instance,
        add(method: Methods, path: string, handles: Handle[]): void {
            const pattern = new URLPattern({ pathname: path }, { ignoreCase: true });
            handles.forEach((handle) => handlers.push({ handle, method, pattern }));
        },
        /** handle for any method or any url pattern  */
        use(...handles: Handle[]): void {
            this.add('*', '*', handles);
        },
        /** http method based handlers */
        get(path: string, ...handles: Handle[]) {
            this.add('get', path, handles);
            return this;
        },
        query(path: string, ...handles: Handle[]) {
            this.add('query', path, handles);
            return this;
        },
        head(path: string, ...handles: Handle[]) {
            this.add('head', path, handles);
            return this;
        },
        post(path: string, ...handles: Handle[]) {
            this.add('post', path, handles);
            return this;
        },
        put(path: string, ...handles: Handle[]) {
            this.add('put', path, handles);
            return this;
        },
        connect(path: string, ...handles: Handle[]) {
            this.add('connect', path, handles);
            return this;
        },
        delete(path: string, ...handles: Handle[]) {
            this.add('delete', path, handles);
            return this;
        },

        options(path: string, ...handles: Handle[]) {
            this.add('options', path, handles);
            return this;
        },
        patch(path: string, ...handles: Handle[]) {
            this.add('patch', path, handles);
            return this;
        },
        trace(path: string, ...handles: Handle[]) {
            this.add('trace', path, handles);
            return this;
        },
        any(path: string, ...handles: Handle[]) {
            this.add('*', path, handles);
            return this;
        },
        /** server controls */
        start() {
            return new Promise((resolve, reject) => {
                instance.once('error', (error) => reject(error));
                instance.listen(port, hostname, () => {
                    // const address = instance.address();
                    // console.log(address);
                    resolve({ port, hostname });
                });
            });
        },
        stop() {
            return new Promise<void>((resolve, reject) => {
                instance.once('error', (error) => reject(error));
                instance.close(() => resolve());
            });
        }
    };
};

export default Server;
