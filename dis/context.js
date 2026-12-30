import { Readable } from 'node:stream';
import { mediaType } from './media.js';
import { statusMessage } from './status.js';
const { seal } = Object;
export const Context = (request) => seal({
    _: {
        request,
        status: 200,
        state: new Map(),
        headers: new Headers(),
        method: request.method,
        url: new URL(request.url),
        body: null,
    },
    get request() {
        return this._.request;
    },
    get method() {
        return this._.method;
    },
    get state() {
        return this._.state;
    },
    get url() {
        return this._.url;
    },
    set status(status) {
        this._.status = status;
    },
    get status() {
        return this._.status;
    },
    get headers() {
        return this._.headers;
    },
    set headers(head) {
        if (head === null || head === undefined) {
            this._.headers = new Headers();
        }
        else if (head.constructor === Headers) {
            this._.headers = head;
        }
        else if (head.constructor === Array) {
            head.forEach(([name, value]) => {
                if (value === null || value === undefined || value === '') {
                    this._.headers.delete(name);
                }
                else {
                    this._.headers.set(name, value.toString());
                }
            });
        }
        else if (head.constructor === Object) {
            Object.entries(head).forEach(([name, value]) => {
                if (value === null || value === undefined || value === '') {
                    this._.headers.delete(name);
                }
                else {
                    this._.headers.set(name, value.toString());
                }
            });
        }
        else {
            throw new Error('Context.headers - invalid type');
        }
    },
    get body() {
        return this._.body;
    },
    set body(body) {
        if (this.status === 101 ||
            this.status === 103 ||
            this.status === 204 ||
            this.status === 205 ||
            this.status === 304) {
            // status codes that require no body https://fetch.spec.whatwg.org/#statuses
            this._.body = null;
        }
        else if (body === null || body === undefined) {
            this.headers.set('content-type', mediaType('json'));
            this._.body = `{ "message": "${statusMessage(this.status)}" }`;
        }
        else if (body instanceof Blob) {
            this.headers.set('content-type', body.type);
            this._.body = body.stream();
        }
        else if (body instanceof Readable) {
            this._.body = Readable.toWeb(body);
        }
        else if (typeof body === 'number' || typeof body === 'string' || typeof body === 'boolean') {
            this._.body = body.toString();
        }
        else if (typeof body === 'object') {
            this.headers.set('content-type', mediaType('json'));
            this._.body = JSON.stringify(body);
        }
        else {
            throw new Error('Context.body - invalid type');
        }
    },
    end(status, body, head) {
        if (status !== undefined)
            this.status = status;
        if (head !== undefined)
            this.headers = head;
        if (body !== undefined)
            this.body = body;
        return new Response(this.body, { status: this.status, headers: this.headers });
    },
});
//# sourceMappingURL=context.js.map