import Context from './context.ts';
import { createServer } from 'node:http2';
import type { AddressInfo } from 'node:net';
import { Handle, Handler, Methods } from './types.ts';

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
        add(method: Methods, pattern: URLPatternInput, handles: Handle[]): void {
            for (const handle of handles) {
                handlers.push({
                    handle,
                    method: method,
                    pattern: new URLPattern(pattern, { ignoreCase: true })
                });
            }
        },
        /** handle for any method or any url pattern  */
        use(...handles: Handle[]): void {
            this.add('*', '*', handles);
        },
        /** http method based handlers */
        get(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('get', pattern, handles);
            return this;
        },
        query(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('query', pattern, handles);
            return this;
        },
        head(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('head', pattern, handles);
            return this;
        },
        post(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('post', pattern, handles);
            return this;
        },
        put(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('put', pattern, handles);
            return this;
        },
        connect(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('connect', pattern, handles);
            return this;
        },
        delete(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('delete', pattern, handles);
            return this;
        },

        options(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('options', pattern, handles);
            return this;
        },
        patch(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('patch', pattern, handles);
            return this;
        },
        trace(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('trace', pattern, handles);
            return this;
        },
        any(pattern: URLPatternInput, ...handles: Handle[]) {
            this.add('*', pattern, handles);
            return this;
        },
        /** server controls */
        start() {
            return new Promise((resolve, reject) => {
                instance.once('error', (error) => reject(error));
                instance.listen(port, hostname, () => {
                    console.log(port, hostname);
                    const address = instance.address() as AddressInfo;
                    console.log(address);
                    resolve({ port, address });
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
