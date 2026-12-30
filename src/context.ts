import type { Body, Head, State } from './types.ts';

import { Readable } from 'node:stream';

import { mediaType } from './media.ts';
import { statusMessage } from './status.ts';

const { seal } = Object;

export type Context = ReturnType<typeof Context>;

export const Context = (request: Request) =>
    seal({
        _: {
            request,
            status: 200,
            state: new Map(),
            headers: new Headers(),
            method: request.method,
            url: new URL(request.url),
            body: null as BodyInit | null,
        },

        get request(): Request {
            return this._.request;
        },

        get method(): string {
            return this._.method;
        },

        get state(): State {
            return this._.state;
        },

        get url(): URL {
            return this._.url;
        },

        set status(status: number) {
            this._.status = status;
        },

        get status(): number {
            return this._.status;
        },

        get headers(): Headers {
            return this._.headers;
        },

        set headers(head: Head) {
            if (head === null || head === undefined) {
                this._.headers = new Headers();
            } else if (head.constructor === Headers) {
                this._.headers = head;
            } else if (head.constructor === Array) {
                head.forEach(([name, value]) => {
                    if (value === null || value === undefined || value === '') {
                        this._.headers.delete(name);
                    } else {
                        this._.headers.set(name, value.toString());
                    }
                });
            } else if (head.constructor === Object) {
                Object.entries(head).forEach(([name, value]) => {
                    if (value === null || value === undefined || value === '') {
                        this._.headers.delete(name);
                    } else {
                        this._.headers.set(name, value.toString());
                    }
                });
            } else {
                throw new Error('Context.headers - invalid type');
            }
        },

        get body(): BodyInit | null {
            return this._.body;
        },

        set body(body: Body) {
            if (
                this.status === 101 ||
                this.status === 103 ||
                this.status === 204 ||
                this.status === 205 ||
                this.status === 304
            ) {
                // status codes that require no body https://fetch.spec.whatwg.org/#statuses
                this._.body = null;
            } else if (body === null || body === undefined) {
                this.headers.set('content-type', mediaType('json'));
                this._.body = `{ "message": "${statusMessage(this.status)}" }`;
            } else if (body instanceof Blob) {
                this.headers.set('content-type', body.type);
                this._.body = body.stream();
            } else if (body instanceof Readable) {
                this._.body = Readable.toWeb(body) as ReadableStream;
            } else if (typeof body === 'number' || typeof body === 'string' || typeof body === 'boolean') {
                this._.body = body.toString();
            } else if (typeof body === 'object') {
                this.headers.set('content-type', mediaType('json'));
                this._.body = JSON.stringify(body);
            } else {
                throw new Error('Context.body - invalid type');
            }
        },

        end(status?: number, body?: Body, head?: Head) {
            if (status !== undefined) this.status = status;
            if (head !== undefined) this.headers = head;
            if (body !== undefined) this.body = body;
            return new Response(this.body, { status: this.status, headers: this.headers });
        },
    });
