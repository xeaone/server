import type { IncomingMessage, Server as HttpServer, ServerResponse } from 'node:http';
import type { Server as HttpsServer } from 'node:https';
import type { Http2SecureServer, Http2Server, Http2ServerRequest, Http2ServerResponse } from 'node:http2';
import type { Body, Head, Method, Code } from './types.ts';
type ContextRequest = Omit<IncomingMessage, 'method' | 'url'> & {
    method: string;
    url: string;
    stream?: Http2ServerRequest['stream'];
};
export default class Context {
    #private;
    /**
     * defines a middleware reference
     */
    define(name: string, value: unknown): void;
    /**
     * the request url
     */
    get url(): URL;
    /**
     * the request method
     */
    get method(): Method;
    /**
     * reference to the Node Http2Server
     */
    get instance(): Http2SecureServer<typeof IncomingMessage, typeof ServerResponse, typeof Http2ServerRequest, typeof Http2ServerResponse> | Http2Server<typeof IncomingMessage, typeof ServerResponse, typeof Http2ServerRequest, typeof Http2ServerResponse> | HttpServer<typeof IncomingMessage, typeof ServerResponse> | HttpsServer<typeof IncomingMessage, typeof ServerResponse>;
    /**
     * reference to the Node Http2ServerRequest
     */
    get request(): ContextRequest;
    /**
     * reference to the Node Http2ServerResponse
     */
    get response(): ServerResponse;
    constructor(request: IncomingMessage | Http2ServerRequest, response: ServerResponse | Http2ServerResponse, instance: HttpServer | HttpsServer | Http2Server | Http2SecureServer);
    /**
     * creates a response redirect
     */
    redirect(url: string): this;
    /**
     * sets the response status code
     */
    code(code: Code): this;
    /**
     * sets the response headers
     */
    head(head: Head): this;
    end(code?: Code, body?: Body, head?: Head): Promise<void>;
    /**
     * @description A template tag for returning an html Response.
     * @param strings
     * @param variables
     */
    html(strings: TemplateStringsArray, ...variables: unknown[]): Promise<void>;
    /** 100 */
    continue(body?: Body, head?: Head): Promise<void>;
    switchingProtocols(body?: Body, head?: Head): Promise<void>;
    processing(body?: Body, head?: Head): Promise<void>;
    earlyHints(body?: Body, head?: Head): Promise<void>;
    /** 200 */
    ok(body?: Body, head?: Head): Promise<void>;
    created(body?: Body, head?: Head): Promise<void>;
    accepted(body?: Body, head?: Head): Promise<void>;
    nonAuthoritativeInfo(body?: Body, head?: Head): Promise<void>;
    noContent(body?: Body, head?: Head): Promise<void>;
    resetContent(body?: Body, head?: Head): Promise<void>;
    partialContent(body?: Body, head?: Head): Promise<void>;
    multiStatus(body?: Body, head?: Head): Promise<void>;
    alreadyReported(body?: Body, head?: Head): Promise<void>;
    imUsed(body?: Body, head?: Head): Promise<void>;
    /** 300 */
    multipleChoices(body?: Body, head?: Head): Promise<void>;
    movedPermanently(body?: Body, head?: Head): Promise<void>;
    found(body?: Body, head?: Head): Promise<void>;
    seeOther(body?: Body, head?: Head): Promise<void>;
    notModified(body?: Body, head?: Head): Promise<void>;
    useProxy(body?: Body, head?: Head): Promise<void>;
    temporaryRedirect(body?: Body, head?: Head): Promise<void>;
    permanentRedirect(body?: Body, head?: Head): Promise<void>;
    /** 400 */
    badRequest(body?: Body, head?: Head): Promise<void>;
    unauthorized(body?: Body, head?: Head): Promise<void>;
    paymentRequired(body?: Body, head?: Head): Promise<void>;
    forbidden(body?: Body, head?: Head): Promise<void>;
    notFound(body?: Body, head?: Head): Promise<void>;
    methodNotAllowed(body?: Body, head?: Head): Promise<void>;
    notAcceptable(body?: Body, head?: Head): Promise<void>;
    proxyAuthRequired(body?: Body, head?: Head): Promise<void>;
    requestTimeout(body?: Body, head?: Head): Promise<void>;
    conflict(body?: Body, head?: Head): Promise<void>;
    gone(body?: Body, head?: Head): Promise<void>;
    lengthRequired(body?: Body, head?: Head): Promise<void>;
    preconditionFailed(body?: Body, head?: Head): Promise<void>;
    requestEntityTooLarge(body?: Body, head?: Head): Promise<void>;
    requestURITooLong(body?: Body, head?: Head): Promise<void>;
    unsupportedMediaType(body?: Body, head?: Head): Promise<void>;
    requestedRangeNotSatisfiable(body?: Body, head?: Head): Promise<void>;
    expectationFailed(body?: Body, head?: Head): Promise<void>;
    teapot(body?: Body, head?: Head): Promise<void>;
    misdirectedRequest(body?: Body, head?: Head): Promise<void>;
    unprocessableEntity(body?: Body, head?: Head): Promise<void>;
    locked(body?: Body, head?: Head): Promise<void>;
    failedDependency(body?: Body, head?: Head): Promise<void>;
    tooEarly(body?: Body, head?: Head): Promise<void>;
    upgradeRequired(body?: Body, head?: Head): Promise<void>;
    preconditionRequired(body?: Body, head?: Head): Promise<void>;
    tooManyRequests(body?: Body, head?: Head): Promise<void>;
    requestHeaderFieldsTooLarge(body?: Body, head?: Head): Promise<void>;
    unavailableForLegalReasons(body?: Body, head?: Head): Promise<void>;
    /** 500 */
    internalServerError(body?: Body, head?: Head): Promise<void>;
    notImplemented(body?: Body, head?: Head): Promise<void>;
    badGateway(body?: Body, head?: Head): Promise<void>;
    serviceUnavailable(body?: Body, head?: Head): Promise<void>;
    gatewayTimeout(body?: Body, head?: Head): Promise<void>;
    httpVersionNotSupported(body?: Body, head?: Head): Promise<void>;
    variantAlsoNegotiates(body?: Body, head?: Head): Promise<void>;
    insufficientStorage(body?: Body, head?: Head): Promise<void>;
    loopDetected(body?: Body, head?: Head): Promise<void>;
    notExtended(body?: Body, head?: Head): Promise<void>;
    networkAuthenticationRequired(body?: Body, head?: Head): Promise<void>;
}
export {};
//# sourceMappingURL=context.d.ts.map