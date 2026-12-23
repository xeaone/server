import type { Context } from './context.ts';
import Server from './server.ts';

const Handler = (
    methods: string | string[],
    paths: string | string[],
    ...handles: Array<(context: Context) => Promise<void | Response> | void | Response>
) => {
    methods = typeof methods === 'string' ? [methods] : methods;
    paths = typeof paths === 'string' ? [paths] : paths;

    const methodPatterns = methods.map((method) => method.toUpperCase());
    const pathPatterns = paths.map((path) => new URLPattern({ pathname: path }, { ignoreCase: true }));

    return async (context: Context) => {
        if (
            (methodPatterns.includes('ANY') || methodPatterns.includes(context.method)) &&
            pathPatterns.some((pattern) => pattern.test(context.url))
        ) {
            for (const handle of handles) {
                const result = await handle(context);
                if (result instanceof Response) {
                    return result;
                }
            }
            // handles.reduce(
            //     (promise, handle) =>
            //         promise.then(() => {
            //             handle(context);
            //         }),
            //     Promise.resolve(),
            // );
            // handles
            // handles.forEach(hand)
            // return handle(context);
        }
        // if (!handler.pattern.test(context.url)) continue;
        // if ([ context.method, 'any' ].includes(method) && pattern) {
        //     return handle(context);
        // }
    };
};

const handler = Handler('any', '/*', (c) => {});

const server = Server();

server.add(handler);

await server.start();
