import media from './media.ts';
// import { calculate, ifNoneMatch } from './tools.ts';
import type { Body, Head, Method, Code } from './types.ts';

import { Http2Server, Http2ServerRequest, Http2ServerResponse } from 'node:http2';
import { pipeline } from 'node:stream/promises';

// export interface Tools extends Record<string, any> {}

export default class Context {
    #url: URL;
    #method: Method;
    #instance: Http2Server;
    #request: Http2ServerRequest;
    #response: Http2ServerResponse;

    // #tool: Partial<Tools> = new Proxy(
    //     {},
    //     {
    //         set: (target, property, value) => {
    //             if (!Object.hasOwn(target, property)) {
    //                 Object.defineProperty(target, property, { enumerable: true, value });
    //             }
    //             return true;
    //         }
    //     }
    // );
    // context: any;

    // get tool() {
    //     return this.#tool as Tools;
    // }

    define(name: string, value: unknown) {
        // if (name in this) throw new Error(`${name} is already registered`);
        Object.defineProperty(this, name, { enumerable: true, configurable: false, value });
    }

    // get<K extends keyof Tools>(name: K): Tools[K];
    // get<T>(name: string): T;
    // get(name: string): unknown {
    //     return this.#tool[name];
    // }

    // set(name: string, value: unknown): void {
    //     if (name in this.#tool) return;
    //     Object.defineProperty(this.#tool, name, { enumerable: true, value });
    // }

    /** request url */
    get url(): URL {
        return this.#url;
    }

    // get head() {
    //     return this.#head;
    // }

    /** request method */
    get method() {
        return this.#method;
    }

    /** Http2Server */
    get instance() {
        return this.#instance;
    }

    /** Http2ServerRequest */
    get request() {
        return this.#request;
    }

    /** Http2ServerResponse */
    get response() {
        return this.#response;
    }

    constructor(request: Http2ServerRequest, response: Http2ServerResponse, instance: Http2Server) {
        this.#request = request;
        this.#response = response;
        this.#instance = instance;
        this.#method = request.method as Method;
        this.#url = Object.freeze(new URL(request.url));
    }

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

    redirect(url: string): this {
        this.#response.writeHead(302, { Location: url });
        this.#response.end();
        return this;
    }

    code(code: Code): this {
        this.#response.statusCode = code;
        return this;
    }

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

        // const etagHeader = this.#response.getHeader('etag');
        // if (etagHeader) {
        //     const etag = await calculate(body);
        //     if (etag) {
        //         this.#response.setHeader('etag', etag);
        //         const ifNoneMatchValue = this.#request.headers['if-none-match'];
        //         if (!ifNoneMatch(ifNoneMatchValue, etag)) {
        //             code = 304;
        //             body = undefined;
        //             this.#response.statusCode = code;
        //         }
        //     }
        // }

        // https://fetch.spec.whatwg.org/#statuses
        // status codes that require no body
        if (
            code !== 101 &&
            code !== 103 &&
            code !== 204 &&
            code !== 205 &&
            code !== 304 &&
            // body !== null &&
            body !== undefined
        ) {
            if (body instanceof ReadableStream) {
                await pipeline(body, this.#response);
            } else if (body instanceof Blob) {
                this.#response.setHeader('content-type', body.type);
                await pipeline(body.stream(), this.#response);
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
    html(strings: TemplateStringsArray, ...variables: unknown[]): Promise<void> {
        let body = '';

        const length = strings.length;
        for (let index = 0; index < length; index++) {
            body += strings[index] ?? '';
            body += variables[index] ?? '';
        }

        return this.end(this.#response.statusCode, body, { 'content-type': media('html') });
    }
}
