import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createSecureServer as createHttps2Server, createServer as createHttp2Server } from 'node:http2';

import { resolve } from 'node:path';

import type { Handle, Handler, Methods, NodeRequest, NodeResponse, NodeServerOptions } from './types.ts';
import type { AddressInfo } from 'node:net';

import Context from './context.ts';

const Server = ({
    key = '',
    cert = '',
    port = 0,
    version = 2,
    hostname = '0.0.0.0',
    ...options
}: {
    key?: string;
    cert?: string;
    port?: number;
    version?: 2 | 1;
    hostname?: string;
} & NodeServerOptions = {}) => {
    // const port = options?.port ?? 0;
    // const version = options?.version ?? 2;
    // const hostname = options?.hostname ?? '0.0.0.0';

    const handlers: Handler[] = [];
    const secure = !!key && !!cert;

    if (key) {
        key = readFileSync(resolve(import.meta.dirname, key), 'utf8');
    }

    if (cert) {
        cert = readFileSync(resolve(import.meta.dirname, cert), 'utf8');
    }

    const instance =
        secure && version === 2
            ? createHttps2Server({ key, cert, ...options })
            : secure && version === 1
              ? createHttpsServer({ key, cert, ...options })
              : version === 2
                ? createHttp2Server(options)
                : version === 1
                  ? createHttpServer(options)
                  : createHttps2Server(options);

    instance.on('request', async (request: NodeRequest, response: NodeResponse) => {
        try {
            const context = new Context(request, response, instance);

            for (const handler of handlers) {
                if (response.writableEnded) {
                    break;
                } else {
                    if (handler.method !== '*' && handler.method.toUpperCase() !== context.method) continue;
                    if (!handler.pattern.test(context.url)) continue;
                    if (handler.exclude) {
                    }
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

    type Exclude = [METHOD: string, PATH: string][];

    return {
        instance,
        add(method: Methods, path: string, handles: Handle[], exclude?: Exclude): void {
            const pattern = new URLPattern({ pathname: path }, { ignoreCase: true });
            const es =
                exclude?.map(([em, ep]) => [
                    em.toLowerCase(),
                    new URLPattern({ pathname: ep }, { ignoreCase: true })
                ]) ?? [];

            handles.forEach((handle) => handlers.push({ handle, method, pattern }));
        },
        /** handle for any method or any url pattern  */
        // exclude: [METHOD: string, PATH: string][]
        use(handle: Handle, exclude?: Exclude): void {
            this.add('*', '*', [handle]);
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
                    const address = instance.address() as AddressInfo;
                    resolve(address);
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
