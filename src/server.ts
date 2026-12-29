import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import type { Handle, NodeServerOptions, NodeRequest, NodeResponse } from './types.ts';

import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createSecureServer as createHttps2Server, createServer as createHttp2Server } from 'node:http2';

import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import { toWebRequest } from './node/tool.ts';
import { entryFolder } from './node/tool.ts';

import { Context } from './context.ts';

const entry = entryFolder();

interface Options {
    key?: string;
    cert?: string;
    port?: number;
    version?: 1 | 2;
    hostname?: string;
}

export const Server = ({
    key = '',
    cert = '',
    port = 0,
    version = 1,
    hostname = '0.0.0.0',
    ...options
}: Options & NodeServerOptions = {}) => {
    const serverHandles: Array<Handle> = [];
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

    const listener = async (request: Request): Promise<Response | void> => {
        const context = Context(request);
        for (const handle of serverHandles) {
            const result = await handle(context);
            if (result instanceof Response) return result;
        }
    };

    instance.on('request', async (request: NodeRequest, response: NodeResponse) => {
        try {
            const webRequest = toWebRequest(request);
            const webResponse = await listener(webRequest);

            if (webResponse) {
                response.statusCode = webResponse.status;

                if (webResponse.statusText) {
                    response.statusMessage = webResponse.statusText;
                }

                webResponse.headers.forEach((value, key) => {
                    if (key.toLowerCase() !== 'set-cookie') {
                        response.setHeader(key, value);
                    }
                });

                const cookies = webResponse.headers.getSetCookie();
                if (cookies.length > 0) {
                    response.setHeader('Set-Cookie', cookies);
                }

                if (webResponse.body) {
                    const nodeStream = Readable.fromWeb(webResponse.body as WebReadableStream);
                    try {
                        await pipeline(nodeStream, response);
                    } catch (error) {
                        const code = (error as any)?.code ?? '';
                        if (code !== 'ERR_STREAM_PREMATURE_CLOSE' && code !== 'ECONNRESET') {
                            throw error;
                        }
                    }
                } else {
                    response.end();
                }
            } else {
                if (!response.headersSent && !response.writableEnded) {
                    response.statusCode = 404;
                    response.setHeader('content-type', 'application/json');
                    response.end(`{ "message": "Not Found" }`);
                } else if (!response.writableEnded) {
                    response.end();
                }
            }
        } catch (e) {
            const error = e instanceof Error ? e : new Error(String(e));
            const code = 'code' in error && typeof error.code === 'number' ? error.code : 500;
            const message = 'message' in error ? error.message : 'Internal Server Error';

            console.error(`${request.method} ${request.url}`);
            console.error(error);

            if (!response.headersSent) {
                response.statusCode = code;
                response.setHeader('content-type', 'application/json');
            }

            if (!response.writableEnded) {
                response.end(`{ "message": "${message}" }`);
            }
        }
    });

    const start = () =>
        new Promise<void>((resolve, reject) => {
            instance.on('error', (error) => reject(error));
            instance.listen(port, hostname, () => resolve());
        });

    const stop = () =>
        new Promise<void>((resolve, reject) => {
            instance.on('error', (error) => reject(error));
            instance.close(() => resolve());
        });

    const use = (handle: Handle) => {
        serverHandles.push(handle);
        return self;
    };

    const add = (methods: string | string[], paths: string | string[], ...handles: Array<Handle>) => {
        methods = typeof methods === 'string' ? [methods] : methods;
        paths = typeof paths === 'string' ? [paths] : paths;

        const methodPatterns = methods.map((method) => method.toUpperCase());
        const pathPatterns = paths.map((path) => new URLPattern({ pathname: path }, { ignoreCase: true }));

        const handle: Handle = async (context: ReturnType<typeof Context>) => {
            if (
                (methodPatterns.includes('ANY') || methodPatterns.includes(context.method)) &&
                pathPatterns.some((pattern) => pattern.test(context.url))
            ) {
                for (const handle of handles) {
                    const result = await handle(context);
                    if (result instanceof Response) return result;
                }
            }
        };

        serverHandles.push(handle);

        return self;
    };

    const self = {
        start,
        stop,
        use,
        add,
    };

    return self;
};
