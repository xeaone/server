import { access } from 'node:fs';
import type Context from './context.ts';

export default function Cors({
    origin,
    age,
    credentials,
    expose,
    headers,
    methods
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

        if (expose) context.head({ 'access-control-expose-headers': expose });
        if (credentials) context.head({ 'access-control-allow-credentials': credentials });

        context.head({
            'access-control-max-age': age,
            'access-control-allow-origin': origin,
            'access-control-allow-methods': methods,
            'access-control-allow-headers': headers
        });

        if (context.method !== 'OPTIONS') return;

        // might need to check the following headers
        // Access-Control-Request-Method, Access-Control-Request-Headers, Origin

        context.noContent();
    };
}
