import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createSecureServer as createHttps2Server, createServer as createHttp2Server } from 'node:http2';

import type { NodeRequest, NodeResponse, NodeServerOptions } from '../src/types.ts';
import { entry } from '../src/variables.ts';

import type { Context } from './context.ts';
import context from './context.ts';

type Handle = (context: Context) => Promise<Response | void> | Response | void;

const Server = ({
    key = '',
    cert = '',
    port = 0,
    version = 1,
    hostname = '0.0.0.0',
    ...options
}: {
    key?: string;
    cert?: string;
    port?: number;
    version?: 2 | 1;
    hostname?: string;
} & NodeServerOptions = {}) => {
    const handles: Array<Handle> = [];
    const secure = !!key && !!cert;

    if (key) {
        key = readFileSync(resolve(entry, key), 'utf8');
    }

    if (cert) {
        cert = readFileSync(resolve(entry, cert), 'utf8');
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

    const listener = async (request: NodeRequest, response: NodeResponse) => {
        try {
            const ctx = context(request, response);
            for (const handle of handles) {
                const result = await handle(ctx);
                if (result instanceof Response) {
                    // todo end response
                    break;
                }
            }

            if (!response.headersSent && !response.writableEnded) {
                response.writeHead(404);
                response.end(`{ "message": "Not Found" }`);
            } else if (!response.writableEnded) {
                response.end();
            }
        } catch (e) {
            const error = e instanceof Error ? e : new Error(String(e));
            const code = 'code' in error && typeof error.code === 'number' ? error.code : 500;
            const message = 'message' in error ? error.message : 'Internal Server Error';

            console.error(`${request.method} ${request.url}`);
            console.error(error);

            if (!response.headersSent) {
                response.writeHead(code, { 'Content-Type': 'application/json' });
            }

            if (!response.writableEnded) {
                response.end(`{ "message": "${message}" }`);
            }
        }
    };

    instance.on('request', listener);

    return {
        instance,
        add(handle: Handle) {
            handles.push(handle);
            return this;
        },
        // add(method: Methods, pathname: string, handles: Handle[]): void {
        //     const pattern = new URLPattern({ pathname }, { ignoreCase: true });
        //     handles.forEach((handle) => handlers.push({ handle, method, pattern }));
        // },
        // /** handle for any method or any path  */
        // use(...handles: Handle[]): void {
        //     this.add('any', '/*', handles);
        // },
        // /** http method based handlers */
        // get(path: string, ...handles: Handle[]) {
        //     this.add('get', path, handles);
        //     return this;
        // },
        // query(path: string, ...handles: Handle[]) {
        //     this.add('query', path, handles);
        //     return this;
        // },
        // head(path: string, ...handles: Handle[]) {
        //     this.add('head', path, handles);
        //     return this;
        // },
        // post(path: string, ...handles: Handle[]) {
        //     this.add('post', path, handles);
        //     return this;
        // },
        // put(path: string, ...handles: Handle[]) {
        //     this.add('put', path, handles);
        //     return this;
        // },
        // connect(path: string, ...handles: Handle[]) {
        //     this.add('connect', path, handles);
        //     return this;
        // },
        // delete(path: string, ...handles: Handle[]) {
        //     this.add('delete', path, handles);
        //     return this;
        // },
        // options(path: string, ...handles: Handle[]) {
        //     this.add('options', path, handles);
        //     return this;
        // },
        // patch(path: string, ...handles: Handle[]) {
        //     this.add('patch', path, handles);
        //     return this;
        // },
        // trace(path: string, ...handles: Handle[]) {
        //     this.add('trace', path, handles);
        //     return this;
        // },
        // any(path: string, ...handles: Handle[]) {
        //     this.add('any', path, handles);
        //     return this;
        // },
        /** server controls */
        start() {
            return new Promise<void>((resolve, reject) => {
                instance.on('error', (error) => reject(error));
                instance.listen(port, hostname, () => resolve());
            });
        },
        stop() {
            return new Promise<void>((resolve, reject) => {
                instance.on('error', (error) => reject(error));
                instance.close(() => resolve());
            });
        },
    };
};

export default Server;
