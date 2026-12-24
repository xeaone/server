import { noContent } from '../tool/response.ts';
import type { Context } from '../types.ts';
import { Status } from '../tool/status.ts';

export default function Cors({
    age,
    origin,
    expose,
    headers,
    methods,
    credentials,
}: {
    age?: string;
    origin?: string;
    expose?: string;
    headers?: string;
    methods?: string;
    credentials?: string;
} = {}) {
    age = age || '';
    expose = expose || '';
    headers = headers || '';
    methods = methods || '';
    credentials = credentials || '';

    return (context: Context) => {
        origin = origin || context.url.origin;

        if (expose) context.headers.set('access-control-expose-headers', expose);
        if (credentials) context.headers.set('access-control-allow-credentials', credentials);

        context.headers.set('access-control-max-age', age);
        context.headers.set('access-control-allow-origin', origin);
        context.headers.set('access-control-allow-methods', methods);
        context.headers.set('access-control-allow-headers', headers);

        if (context.method === 'OPTIONS') {
            // context.status = Status.Continue;
            // return context.response();
            return noContent(context.headers);
            // return new Response(null, { status: 204, headers: context.headers });
        }
    };
}
