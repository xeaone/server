import type Context from './context.ts';

/**
 * ## Normalize URL
 * Strips ending `index.html`, `.html`, `/` and replaces duplicate `//`
 * options
 * - redirect `www = false`
 * - redirect `https = false`
 */

interface Options {
    www?: boolean;
    https?: boolean;
}

export default function Normalize(options?: Options) {
    const www = options?.www ?? false;
    const https = options?.https ?? false;

    return (context: Context): void | Promise<void> => {
        let redirect = false;

        const { url } = context;

        let path = url.pathname.toLowerCase();

        if (path.endsWith('/index.html')) {
            path = path.slice(0, -11);
        }

        if (path.endsWith('.html')) {
            path = path.slice(0, -5);
        }

        if (path.includes('//')) {
            path = path.replace(/\/+/g, '/');
        }

        if (path.startsWith('/')) {
            path = path.slice(1);
        }

        if (path.endsWith('/')) {
            path = path.slice(0, -1);
        }

        path = '/' + path;

        if (https && url.protocol === 'http:') {
            redirect = true;
            url.protocol = 'https';
        }

        if (www && url.hostname.startsWith('www.')) {
            redirect = true;
            url.hostname = url.hostname.slice(4);
        }

        if (path !== url.pathname) {
            redirect = true;
            url.pathname = path;
        }

        if (redirect) {
            context.response.writeHead(301, { Location: url.href });
            context.response.end();
        }
    };
}
