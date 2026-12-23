import type { Context } from './types.ts';

export default (request: Request): Context => {
    const method = request.method;
    const url = new URL(request.url);
    const headers = new Headers();

    return {
        get method() {
            return method;
        },

        get url() {
            return url;
        },

        get request() {
            return request;
        },

        get headers() {
            return headers;
        },
    };
};
