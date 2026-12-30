import { MovedPermanently } from '../status.js';
export const Normalize = (options) => {
    const www = options?.www ?? false;
    const https = options?.https ?? false;
    return (context) => {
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
            context.headers.set('location', url.href);
            return context.end(MovedPermanently);
        }
    };
};
//# sourceMappingURL=normalize.js.map