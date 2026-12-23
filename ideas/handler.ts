import type { Context } from './context.ts';

export type Handle = (context: Context) => Promise<Response | void> | Response | void;
/**
 *
 */
export default (methods: string | string[], paths: string | string[], ...handles: Array<Handle>): Handle => {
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
        }
    };
};
