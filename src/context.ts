import { ReadableStream as WebReadableStream } from 'node:stream/web';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';

import type { Body, Head, Method, Code, NodeServer, NodeRequest, NodeResponse } from './types.ts';

import Messages from './tool/messages.ts';
import media from './tool/media.ts';
import type { CookieOptions } from './tool/cookies.ts';
import { defaultCookieOptions, getCookies, setCookies } from './tool/cookies.ts';

export default class Context {
    #url: URL;
    #method: Method;
    #instance: NodeServer;
    #request: NodeRequest;
    #response: NodeResponse;

    /**
     * defines a middleware reference
     */
    define(name: string, value: unknown) {
        Object.defineProperty(this, name, { enumerable: true, configurable: false, value });
    }

    /**
     * the request url
     */
    get url(): URL {
        return this.#url;
    }

    /**
     * the request method
     */
    get method() {
        return this.#method;
    }

    /**
     * reference to the Node Http2Server
     */
    get instance() {
        return this.#instance;
    }

    /**
     * reference to the Node Http2ServerRequest
     */
    get request(): NodeRequest {
        return this.#request;
    }

    /**
     * reference to the Node Http2ServerResponse
     */
    get response(): NodeResponse {
        return this.#response;
    }

    constructor(request: NodeRequest, response: NodeResponse, instance: NodeServer) {
        const encrypted = 'encrypted' in request.socket && request.socket.encrypted;
        const authority = request.headers[':authority'];
        const scheme = request.headers[':scheme'];
        const host = request.headers.host;

        const port = request.socket.localPort;
        const address = request.socket.localAddress;

        // const forwardedFor = request.headers['x-forwarded-for'];
        // const forwardedProto = request.headers['x-forwarded-proto'];

        const url = new URL(request.url ?? '/', 'http://localhost/');

        url.host = authority || host || `${address}:${port}`;
        url.protocol = scheme || encrypted ? 'https' : 'http';

        this.#request = request;
        this.#response = response;
        this.#instance = instance;
        this.#url = Object.freeze(url);
        this.#method = request.method as Method;
    }

    /**
     * creates a response redirect
     */
    redirect(url: string): this {
        this.#response.statusCode = 302;
        this.#response.setHeader('Location', url);
        this.#response.end();
        return this;
    }

    setCookie(name: string, value: string, options: CookieOptions = {}): this {
        const cookieHeader = this.#response.getHeader('set-cookie');
        const cookieString = Array.isArray(cookieHeader) ? cookieHeader.join('; ') : (cookieHeader ?? '');
        const currentCookies = getCookies(cookieString);

        const newCookie = { ...defaultCookieOptions, ...options, value };
        const newCookies = setCookies({ ...currentCookies, [name]: newCookie });

        this.#response.setHeader('set-cookie', newCookies);

        return this;
    }

    getCookie(name: string): string {
        const cookie = this.#request.headers.cookie;
        if (cookie) {
            return getCookies(cookie)[name]?.value ?? '';
        } else {
            return '';
        }
    }

    /**
     * sets the response status code
     */
    code(code: Code): this {
        this.#response.statusCode = code;
        return this;
    }

    /**
     * sets the response headers
     */
    head(head: Head): this {
        Object.entries(head).forEach(([name, value]) => {
            if (value) {
                this.#response.setHeader(name, value);
            } else {
                this.#response.removeHeader(name);
            }
        });
        return this;
    }

    async end(code?: Code, body?: Body, head?: Head): Promise<void> {
        if (code) {
            this.#response.statusCode = code;
        } else {
            code = this.#response.statusCode;
        }

        if (head) {
            Object.entries(head).forEach(([name, value]) => {
                if (value) {
                    this.#response.setHeader(name, value);
                } else {
                    this.#response.removeHeader(name);
                }
            });
        }

        // status codes that require no body
        // https://fetch.spec.whatwg.org/#statuses
        if (code !== 101 && code !== 103 && code !== 204 && code !== 205 && code !== 304) {
            if (body instanceof Readable) {
                // } else
                // if (body instanceof WebReadableStream) {
                //     console.log('web readable stream');
                //     await pipeline(body, this.#response);
                await pipeline(Readable.toWeb(body), this.#response).catch((error) => {
                    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                        throw error;
                    }
                });
                // } else if (body instanceof ReadableStream) {
            } else if (body instanceof WebReadableStream) {
                console.log('node readable stream');
                // await pipeline(body, this.#response);
                await pipeline(body, this.#response).catch((error) => {
                    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                        throw error;
                    }
                });
            } else if (body instanceof Blob) {
                this.#response.setHeader('content-type', body.type);
                await pipeline(body.stream(), this.#response).catch((error) => {
                    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                        throw error;
                    }
                });
            } else if (ArrayBuffer.isView(body)) {
                const bytes = new Uint8Array(body.buffer, body.byteOffset, body.byteLength);
                this.#response.write(bytes);
            } else if (body instanceof ArrayBuffer) {
                const bytes = new Uint8Array(body);
                this.#response.write(bytes);
            } else if (typeof body === 'string') {
                this.#response.write(body);
            } else if (typeof body === 'object') {
                this.#response.setHeader('content-type', media('json'));
                this.#response.write(JSON.stringify(body));
            } else if (body === undefined) {
                this.#response.setHeader('content-type', media('json'));
                this.#response.write(`{ "message": "${Messages(code)}" }`);
            } else {
                this.#response.write(`${body}`);
            }
        }

        this.#response.end();
    }

    /**
     * @description A template tag for returning an html Response.
     * @param strings
     * @param variables
     */
    // html(strings: TemplateStringsArray, ...variables: unknown[]): Promise<void> {
    //     let body = '';

    //     const length = strings.length;
    //     for (let index = 0; index < length; index++) {
    //         body += strings[index] ?? '';
    //         body += variables[index] ?? '';
    //     }

    //     return this.end(this.#response.statusCode, body, { 'content-type': media('html') });
    // }

    /** 100 */
    continue(body?: Body, head?: Head): Promise<void> {
        return this.end(100, body, head);
    }
    switchingProtocols(body?: Body, head?: Head): Promise<void> {
        return this.end(101, body, head);
    }
    processing(body?: Body, head?: Head): Promise<void> {
        return this.end(102, body, head);
    }
    earlyHints(body?: Body, head?: Head): Promise<void> {
        return this.end(103, body, head);
    }

    /** 200 */
    ok(body?: Body, head?: Head): Promise<void> {
        return this.end(200, body, head);
    }
    created(body?: Body, head?: Head): Promise<void> {
        return this.end(201, body, head);
    }
    accepted(body?: Body, head?: Head): Promise<void> {
        return this.end(202, body, head);
    }
    nonAuthoritativeInfo(body?: Body, head?: Head): Promise<void> {
        return this.end(203, body, head);
    }
    noContent(body?: Body, head?: Head): Promise<void> {
        return this.end(204, body, head);
    }
    resetContent(body?: Body, head?: Head): Promise<void> {
        return this.end(205, body, head);
    }
    partialContent(body?: Body, head?: Head): Promise<void> {
        return this.end(206, body, head);
    }
    multiStatus(body?: Body, head?: Head): Promise<void> {
        return this.end(207, body, head);
    }
    alreadyReported(body?: Body, head?: Head): Promise<void> {
        return this.end(208, body, head);
    }
    imUsed(body?: Body, head?: Head): Promise<void> {
        return this.end(226, body, head);
    }

    /** 300 */
    multipleChoices(body?: Body, head?: Head): Promise<void> {
        return this.end(300, body, head);
    }
    movedPermanently(body?: Body, head?: Head): Promise<void> {
        return this.end(301, body, head);
    }
    found(body?: Body, head?: Head): Promise<void> {
        return this.end(302, body, head);
    }
    seeOther(body?: Body, head?: Head): Promise<void> {
        return this.end(303, body, head);
    }
    notModified(body?: Body, head?: Head): Promise<void> {
        return this.end(304, body, head);
    }
    useProxy(body?: Body, head?: Head): Promise<void> {
        return this.end(305, body, head);
    }
    temporaryRedirect(body?: Body, head?: Head): Promise<void> {
        return this.end(307, body, head);
    }
    permanentRedirect(body?: Body, head?: Head): Promise<void> {
        return this.end(308, body, head);
    }

    /** 400 */
    badRequest(body?: Body, head?: Head): Promise<void> {
        return this.end(400, body, head);
    }
    unauthorized(body?: Body, head?: Head): Promise<void> {
        return this.end(401, body, head);
    }
    paymentRequired(body?: Body, head?: Head): Promise<void> {
        return this.end(402, body, head);
    }
    forbidden(body?: Body, head?: Head): Promise<void> {
        return this.end(403, body, head);
    }
    notFound(body?: Body, head?: Head): Promise<void> {
        return this.end(404, body, head);
    }
    methodNotAllowed(body?: Body, head?: Head): Promise<void> {
        return this.end(405, body, head);
    }
    notAcceptable(body?: Body, head?: Head): Promise<void> {
        return this.end(406, body, head);
    }
    proxyAuthRequired(body?: Body, head?: Head): Promise<void> {
        return this.end(407, body, head);
    }
    requestTimeout(body?: Body, head?: Head): Promise<void> {
        return this.end(408, body, head);
    }
    conflict(body?: Body, head?: Head): Promise<void> {
        return this.end(409, body, head);
    }
    gone(body?: Body, head?: Head): Promise<void> {
        return this.end(410, body, head);
    }
    lengthRequired(body?: Body, head?: Head): Promise<void> {
        return this.end(411, body, head);
    }
    preconditionFailed(body?: Body, head?: Head): Promise<void> {
        return this.end(412, body, head);
    }
    requestEntityTooLarge(body?: Body, head?: Head): Promise<void> {
        return this.end(413, body, head);
    }
    requestURITooLong(body?: Body, head?: Head): Promise<void> {
        return this.end(414, body, head);
    }
    unsupportedMediaType(body?: Body, head?: Head): Promise<void> {
        return this.end(415, body, head);
    }
    requestedRangeNotSatisfiable(body?: Body, head?: Head): Promise<void> {
        return this.end(416, body, head);
    }
    expectationFailed(body?: Body, head?: Head): Promise<void> {
        return this.end(417, body, head);
    }
    teapot(body?: Body, head?: Head): Promise<void> {
        return this.end(418, body, head);
    }
    misdirectedRequest(body?: Body, head?: Head): Promise<void> {
        return this.end(421, body, head);
    }
    unprocessableEntity(body?: Body, head?: Head): Promise<void> {
        return this.end(422, body, head);
    }
    locked(body?: Body, head?: Head): Promise<void> {
        return this.end(423, body, head);
    }
    failedDependency(body?: Body, head?: Head): Promise<void> {
        return this.end(424, body, head);
    }
    tooEarly(body?: Body, head?: Head): Promise<void> {
        return this.end(425, body, head);
    }
    upgradeRequired(body?: Body, head?: Head): Promise<void> {
        return this.end(426, body, head);
    }
    preconditionRequired(body?: Body, head?: Head): Promise<void> {
        return this.end(428, body, head);
    }
    tooManyRequests(body?: Body, head?: Head): Promise<void> {
        return this.end(429, body, head);
    }
    requestHeaderFieldsTooLarge(body?: Body, head?: Head): Promise<void> {
        return this.end(431, body, head);
    }
    unavailableForLegalReasons(body?: Body, head?: Head): Promise<void> {
        return this.end(451, body, head);
    }

    /** 500 */
    internalServerError(body?: Body, head?: Head): Promise<void> {
        return this.end(500, body, head);
    }
    notImplemented(body?: Body, head?: Head): Promise<void> {
        return this.end(501, body, head);
    }
    badGateway(body?: Body, head?: Head): Promise<void> {
        return this.end(502, body, head);
    }
    serviceUnavailable(body?: Body, head?: Head): Promise<void> {
        return this.end(503, body, head);
    }
    gatewayTimeout(body?: Body, head?: Head): Promise<void> {
        return this.end(504, body, head);
    }
    httpVersionNotSupported(body?: Body, head?: Head): Promise<void> {
        return this.end(505, body, head);
    }
    variantAlsoNegotiates(body?: Body, head?: Head): Promise<void> {
        return this.end(506, body, head);
    }
    insufficientStorage(body?: Body, head?: Head): Promise<void> {
        return this.end(507, body, head);
    }
    loopDetected(body?: Body, head?: Head): Promise<void> {
        return this.end(508, body, head);
    }
    notExtended(body?: Body, head?: Head): Promise<void> {
        return this.end(510, body, head);
    }
    networkAuthenticationRequired(body?: Body, head?: Head): Promise<void> {
        return this.end(511, body, head);
    }
}
