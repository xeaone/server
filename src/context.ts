import type { Context, Body } from './types.ts';

export default (request: Request): Context => {
    const method = request.method;
    const url = new URL(request.url);
    const headers = new Headers();

    let status: number = 200;
    let body: Body;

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

        get status() {
            return status;
        },

        set status(data: number) {
            status = data;
        },

        get body() {
            return body;
        },

        set body(data: Body) {
            body = data;
        },
    };
};
