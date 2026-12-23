import type { NodeServerOptions, Options, NodeRequest, NodeResponse, Listener } from '../types.ts';

import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { createSecureServer as createHttps2Server, createServer as createHttp2Server } from 'node:http2';

import { toWebRequest } from './tool.ts';
import { entryFolder } from './tool.ts';

const entry = entryFolder();

export default (
    {
        key = '',
        cert = '',
        port = 0,
        version = 1,
        hostname = '0.0.0.0',
        ...options
    }: Options & NodeServerOptions,
    listener: Listener,
) => {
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

    instance.on('request', async (request: NodeRequest, response: NodeResponse) => {
        try {
            if (listener) {
                const webRequest = toWebRequest(request);
                const result = await listener(webRequest);
                // handle web response
            }

            if (!response.headersSent && !response.writableEnded) {
                response.writeHead(404, { 'content-type': 'application/json' });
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
                response.writeHead(code, { 'content-type': 'application/json' });
            }

            if (!response.writableEnded) {
                response.end(`{ "message": "${message}" }`);
            }
        }
    });

    return {
        start: () => {
            return new Promise<void>((resolve, reject) => {
                instance.on('error', (error) => reject(error));
                instance.listen(port, hostname, () => resolve());
            });
        },
        stop: () => {
            return new Promise<void>((resolve, reject) => {
                instance.on('error', (error) => reject(error));
                instance.close(() => resolve());
            });
        },
    };
};
