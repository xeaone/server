import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createSecureServer, createServer } from 'node:http2';
import Context from './context.js';
const Server = (options = {}) => {
    const handlers = [];
    const port = options?.port ?? 0;
    const hostname = options?.hostname ?? '0.0.0.0';
    if (options.key) {
        if (!options.cert)
            throw new Error('Server - key requires cert');
        options.key = readFileSync(resolve(import.meta.dirname, options.key), 'utf8');
    }
    if (options.cert) {
        if (!options.key)
            throw new Error('Server - cert requires key');
        options.cert = readFileSync(resolve(import.meta.dirname, options.cert), 'utf8');
    }
    const secure = options.key && options.cert;
    const instance = secure
        ? createSecureServer(options)
        : createServer(options);
    instance.on('request', async (request, response) => {
        try {
            const context = new Context(request, response, instance);
            for (const handler of handlers) {
                if (response.writableEnded) {
                    break;
                }
                else {
                    if (handler.method !== '*' && handler.method.toUpperCase() !== context.method)
                        continue;
                    if (!handler.pattern.test(context.url))
                        continue;
                    await handler.handle(context);
                }
            }
            if (!response.writableEnded) {
                return context.end();
            }
        }
        catch (error) {
            const serverError = error instanceof Error ? error : new Error(String(error));
            const code = 'code' in serverError && typeof serverError.code === 'number' ? serverError.code : 500;
            const message = 'message' in serverError && typeof serverError.message === 'string'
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
        add(method, path, handles) {
            const pattern = new URLPattern({ pathname: path }, { ignoreCase: true });
            handles.forEach((handle) => handlers.push({ handle, method, pattern }));
        },
        /** handle for any method or any url pattern  */
        use(...handles) {
            this.add('*', '*', handles);
        },
        /** http method based handlers */
        get(path, ...handles) {
            this.add('get', path, handles);
            return this;
        },
        query(path, ...handles) {
            this.add('query', path, handles);
            return this;
        },
        head(path, ...handles) {
            this.add('head', path, handles);
            return this;
        },
        post(path, ...handles) {
            this.add('post', path, handles);
            return this;
        },
        put(path, ...handles) {
            this.add('put', path, handles);
            return this;
        },
        connect(path, ...handles) {
            this.add('connect', path, handles);
            return this;
        },
        delete(path, ...handles) {
            this.add('delete', path, handles);
            return this;
        },
        options(path, ...handles) {
            this.add('options', path, handles);
            return this;
        },
        patch(path, ...handles) {
            this.add('patch', path, handles);
            return this;
        },
        trace(path, ...handles) {
            this.add('trace', path, handles);
            return this;
        },
        any(path, ...handles) {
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
            return new Promise((resolve, reject) => {
                instance.once('error', (error) => reject(error));
                instance.close(() => resolve());
            });
        }
    };
};
export default Server;
//# sourceMappingURL=server.js.map