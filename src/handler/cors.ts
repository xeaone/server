import type { Context } from '../types.ts';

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

        if (expose) context.response.headers.set('access-control-expose-headers', expose);
        if (credentials) context.response.headers.set('access-control-allow-credentials', credentials);

        context.response.headers.set('access-control-max-age', age);
        context.response.headers.set('access-control-allow-origin', origin);
        context.response.headers.set('access-control-allow-methods', methods);
        context.response.headers.set('access-control-allow-headers', headers);

        if (context.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: context.response.headers });
        }
    };
}
