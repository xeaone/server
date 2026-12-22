import { ReadableStream as WebReadableStream } from 'node:stream/web';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import Messages from './tool/messages.js';
import media from './tool/media.js';
import { defaultCookieOptions, getCookies, setCookies } from './tool/cookies.js';
export default class Context {
    #url;
    #method;
    #instance;
    #request;
    #response;
    /**
     * defines a middleware reference
     */
    define(name, value) {
        Object.defineProperty(this, name, { enumerable: true, configurable: false, value });
    }
    /**
     * the request url
     */
    get url() {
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
    get request() {
        return this.#request;
    }
    /**
     * reference to the Node Http2ServerResponse
     */
    get response() {
        return this.#response;
    }
    constructor(request, response, instance) {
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
        this.#method = request.method;
    }
    /**
     * creates a response redirect
     */
    redirect(url) {
        this.#response.statusCode = 302;
        this.#response.setHeader('Location', url);
        this.#response.end();
        return this;
    }
    setCookie(name, value, options = {}) {
        const cookieHeader = this.#response.getHeader('set-cookie');
        const cookieString = Array.isArray(cookieHeader) ? cookieHeader.join('; ') : (cookieHeader ?? '');
        const currentCookies = getCookies(cookieString);
        const newCookie = { ...defaultCookieOptions, ...options, value };
        const newCookies = setCookies({ ...currentCookies, [name]: newCookie });
        this.#response.setHeader('set-cookie', newCookies);
        return this;
    }
    getCookie(name) {
        const cookie = this.#request.headers.cookie;
        if (cookie) {
            return getCookies(cookie)[name]?.value ?? '';
        }
        else {
            return '';
        }
    }
    /**
     * sets the response status code
     */
    code(code) {
        this.#response.statusCode = code;
        return this;
    }
    /**
     * sets the response headers
     */
    head(head) {
        Object.entries(head).forEach(([name, value]) => {
            if (value) {
                this.#response.setHeader(name, value);
            }
            else {
                this.#response.removeHeader(name);
            }
        });
        return this;
    }
    async end(code, body, head) {
        if (code) {
            this.#response.statusCode = code;
        }
        else {
            code = this.#response.statusCode;
        }
        if (head) {
            Object.entries(head).forEach(([name, value]) => {
                if (value) {
                    this.#response.setHeader(name, value);
                }
                else {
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
            }
            else if (body instanceof WebReadableStream) {
                console.log('node readable stream');
                // await pipeline(body, this.#response);
                await pipeline(body, this.#response).catch((error) => {
                    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                        throw error;
                    }
                });
            }
            else if (body instanceof Blob) {
                this.#response.setHeader('content-type', body.type);
                await pipeline(body.stream(), this.#response).catch((error) => {
                    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                        throw error;
                    }
                });
            }
            else if (ArrayBuffer.isView(body)) {
                const bytes = new Uint8Array(body.buffer, body.byteOffset, body.byteLength);
                this.#response.write(bytes);
            }
            else if (body instanceof ArrayBuffer) {
                const bytes = new Uint8Array(body);
                this.#response.write(bytes);
            }
            else if (typeof body === 'string') {
                this.#response.write(body);
            }
            else if (typeof body === 'object') {
                this.#response.setHeader('content-type', media('json'));
                this.#response.write(JSON.stringify(body));
            }
            else if (body === undefined) {
                this.#response.setHeader('content-type', media('json'));
                this.#response.write(`{ "message": "${Messages(code)}" }`);
            }
            else {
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
    continue(body, head) {
        return this.end(100, body, head);
    }
    switchingProtocols(body, head) {
        return this.end(101, body, head);
    }
    processing(body, head) {
        return this.end(102, body, head);
    }
    earlyHints(body, head) {
        return this.end(103, body, head);
    }
    /** 200 */
    ok(body, head) {
        return this.end(200, body, head);
    }
    created(body, head) {
        return this.end(201, body, head);
    }
    accepted(body, head) {
        return this.end(202, body, head);
    }
    nonAuthoritativeInfo(body, head) {
        return this.end(203, body, head);
    }
    noContent(body, head) {
        return this.end(204, body, head);
    }
    resetContent(body, head) {
        return this.end(205, body, head);
    }
    partialContent(body, head) {
        return this.end(206, body, head);
    }
    multiStatus(body, head) {
        return this.end(207, body, head);
    }
    alreadyReported(body, head) {
        return this.end(208, body, head);
    }
    imUsed(body, head) {
        return this.end(226, body, head);
    }
    /** 300 */
    multipleChoices(body, head) {
        return this.end(300, body, head);
    }
    movedPermanently(body, head) {
        return this.end(301, body, head);
    }
    found(body, head) {
        return this.end(302, body, head);
    }
    seeOther(body, head) {
        return this.end(303, body, head);
    }
    notModified(body, head) {
        return this.end(304, body, head);
    }
    useProxy(body, head) {
        return this.end(305, body, head);
    }
    temporaryRedirect(body, head) {
        return this.end(307, body, head);
    }
    permanentRedirect(body, head) {
        return this.end(308, body, head);
    }
    /** 400 */
    badRequest(body, head) {
        return this.end(400, body, head);
    }
    unauthorized(body, head) {
        return this.end(401, body, head);
    }
    paymentRequired(body, head) {
        return this.end(402, body, head);
    }
    forbidden(body, head) {
        return this.end(403, body, head);
    }
    notFound(body, head) {
        return this.end(404, body, head);
    }
    methodNotAllowed(body, head) {
        return this.end(405, body, head);
    }
    notAcceptable(body, head) {
        return this.end(406, body, head);
    }
    proxyAuthRequired(body, head) {
        return this.end(407, body, head);
    }
    requestTimeout(body, head) {
        return this.end(408, body, head);
    }
    conflict(body, head) {
        return this.end(409, body, head);
    }
    gone(body, head) {
        return this.end(410, body, head);
    }
    lengthRequired(body, head) {
        return this.end(411, body, head);
    }
    preconditionFailed(body, head) {
        return this.end(412, body, head);
    }
    requestEntityTooLarge(body, head) {
        return this.end(413, body, head);
    }
    requestURITooLong(body, head) {
        return this.end(414, body, head);
    }
    unsupportedMediaType(body, head) {
        return this.end(415, body, head);
    }
    requestedRangeNotSatisfiable(body, head) {
        return this.end(416, body, head);
    }
    expectationFailed(body, head) {
        return this.end(417, body, head);
    }
    teapot(body, head) {
        return this.end(418, body, head);
    }
    misdirectedRequest(body, head) {
        return this.end(421, body, head);
    }
    unprocessableEntity(body, head) {
        return this.end(422, body, head);
    }
    locked(body, head) {
        return this.end(423, body, head);
    }
    failedDependency(body, head) {
        return this.end(424, body, head);
    }
    tooEarly(body, head) {
        return this.end(425, body, head);
    }
    upgradeRequired(body, head) {
        return this.end(426, body, head);
    }
    preconditionRequired(body, head) {
        return this.end(428, body, head);
    }
    tooManyRequests(body, head) {
        return this.end(429, body, head);
    }
    requestHeaderFieldsTooLarge(body, head) {
        return this.end(431, body, head);
    }
    unavailableForLegalReasons(body, head) {
        return this.end(451, body, head);
    }
    /** 500 */
    internalServerError(body, head) {
        return this.end(500, body, head);
    }
    notImplemented(body, head) {
        return this.end(501, body, head);
    }
    badGateway(body, head) {
        return this.end(502, body, head);
    }
    serviceUnavailable(body, head) {
        return this.end(503, body, head);
    }
    gatewayTimeout(body, head) {
        return this.end(504, body, head);
    }
    httpVersionNotSupported(body, head) {
        return this.end(505, body, head);
    }
    variantAlsoNegotiates(body, head) {
        return this.end(506, body, head);
    }
    insufficientStorage(body, head) {
        return this.end(507, body, head);
    }
    loopDetected(body, head) {
        return this.end(508, body, head);
    }
    notExtended(body, head) {
        return this.end(510, body, head);
    }
    networkAuthenticationRequired(body, head) {
        return this.end(511, body, head);
    }
}
//# sourceMappingURL=context.js.map