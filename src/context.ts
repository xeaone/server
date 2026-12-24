import type { Context, Body, State } from './types.ts';

import { ReadableStream as WebReadableStream } from 'node:stream/web';
import { Readable } from 'node:stream';

import media from './media.ts';
import message from './message.ts';

export default function Context(request: Request): Context {
    const url = new URL(request.url);
    const method = request.method;
    const headers = new Headers();
    const state: State = new Map();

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

        get state() {
            return state;
        },

        get response() {
            // status codes that require no body https://fetch.spec.whatwg.org/#statuses
            if (status === 101 || status === 103 || status === 204 || status === 205 || status === 304) {
                return new Response(null, { status, headers });
            }

            if (body instanceof Blob) {
                headers.set('content-type', body.type);
                body = body.stream();
                // if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
            } else if (body instanceof ArrayBuffer) {
                const bytes = new Uint8Array(body);
                return new Response(bytes, { status, headers });
            } else if (ArrayBuffer.isView(body)) {
                body = new Uint8Array(body.buffer as ArrayBuffer, body.byteOffset, body.byteLength);
            } else if (body instanceof Readable) {
                body = Readable.toWeb(body) as ReadableStream;
                // if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
            } else if (body instanceof WebReadableStream) {
                // if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
                body = body as ReadableStream;
            } else if (typeof body === 'object') {
                headers.set('content-type', media('json'));
                body = JSON.stringify(body);
            } else if (body === undefined) {
                headers.set('content-type', media('json'));
                body = `{ "message": "${message(status)}" }`;
            } else {
                body = `${body}`;
            }

            return new Response(body as BodyInit, { status, headers });
        },
    };
}
