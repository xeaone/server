import { NoContent } from '../status.ts';
import type { Context } from '../types.ts';

export default function Cors({
    maxAge,
    exposeHeaders,
    allowOrigin,
    allowHeaders,
    allowMethods,
    allowCredentials,
}: {
    maxAge?: string;
    allowOrigin?: string;
    exposeHeaders?: string;
    allowHeaders?: string;
    allowMethods?: string;
    allowCredentials?: string;
} = {}) {
    maxAge = maxAge || '';
    exposeHeaders = exposeHeaders || '';
    allowOrigin = allowOrigin || '';
    allowHeaders = allowHeaders || '';
    allowMethods = allowMethods || '';
    allowCredentials = allowCredentials || '';

    return (context: Context) => {
        allowOrigin = allowOrigin || context.url.origin;

        if (exposeHeaders) context.headers.set('access-control-expose-headers', exposeHeaders);
        if (allowCredentials) context.headers.set('access-control-allow-credentials', allowCredentials);

        context.headers.set('access-control-max-age', maxAge);
        context.headers.set('access-control-allow-origin', allowOrigin);
        context.headers.set('access-control-allow-methods', allowMethods);
        context.headers.set('access-control-allow-headers', allowHeaders);

        if (context.method === 'OPTIONS') {
            context.status = NoContent;
            return context.response;
        }
    };
}
