import type { Body, Head, State } from './types.ts';
export type Context = ReturnType<typeof Context>;
export declare const Context: (request: Request, status?: number, method?: string, state?: State, url?: URL, headers?: Headers, body?: BodyInit | null | undefined) => Readonly<{
    url: URL;
    state: State;
    method: string;
    request: Request;
    headers: Headers;
    status(data?: number): number | /*elided*/ any;
    getHeaders(): Headers;
    setHeaders(data: Head): /*elided*/ any;
    getHeader(name: string): string | null;
    setHeader(name: string, value: null | undefined | string | number | boolean): /*elided*/ any;
    getBody(): BodyInit | null | undefined;
    setBody(data: Body): /*elided*/ any;
    head(data: Head): /*elided*/ any;
    body(data: Body): /*elided*/ any;
    end(endStatus?: number, endBody?: Body, endHeaders?: Head): Response;
    redirect(location: string, code?: number): Response;
    /**
     * 100s
     * */
    proceed(endBody?: Body, endHeaders?: Head): Response;
    switchingProtocols(endBody?: Body, endHeaders?: Head): Response;
    processing(endBody?: Body, endHeaders?: Head): Response;
    earlyHints(endBody?: Body, endHeaders?: Head): Response;
    /**
     * 200s
     * */
    ok(endBody?: Body, endHeaders?: Head): Response;
    created(endBody?: Body, endHeaders?: Head): Response;
    accepted(endBody?: Body, endHeaders?: Head): Response;
    nonAuthoritativeInfo(endBody?: Body, endHeaders?: Head): Response;
    noContent(endBody?: Body, endHeaders?: Head): Response;
    resetContent(endBody?: Body, endHeaders?: Head): Response;
    partialContent(endBody?: Body, endHeaders?: Head): Response;
    multiStatus(endBody?: Body, endHeaders?: Head): Response;
    alreadyReported(endBody?: Body, endHeaders?: Head): Response;
    imUsed(endBody?: Body, endHeaders?: Head): Response;
    /**
     * 300s
     * */
    multipleChoices(endBody?: Body, endHeaders?: Head): Response;
    movedPermanently(endBody?: Body, endHeaders?: Head): Response;
    found(endBody?: Body, endHeaders?: Head): Response;
    seeOther(endBody?: Body, endHeaders?: Head): Response;
    notModified(endBody?: Body, endHeaders?: Head): Response;
    useProxy(endBody?: Body, endHeaders?: Head): Response;
    temporaryRedirect(endBody?: Body, endHeaders?: Head): Response;
    permanentRedirect(endBody?: Body, endHeaders?: Head): Response;
    /**
     * 400s
     * */
    badRequest(endBody?: Body, endHeaders?: Head): Response;
    unauthorized(endBody?: Body, endHeaders?: Head): Response;
    paymentRequired(endBody?: Body, endHeaders?: Head): Response;
    forbidden(endBody?: Body, endHeaders?: Head): Response;
    notFound(endBody?: Body, endHeaders?: Head): Response;
    methodNotAllowed(endBody?: Body, endHeaders?: Head): Response;
    notAcceptable(endBody?: Body, endHeaders?: Head): Response;
    proxyAuthRequired(endBody?: Body, endHeaders?: Head): Response;
    requestTimeout(endBody?: Body, endHeaders?: Head): Response;
    conflict(endBody?: Body, endHeaders?: Head): Response;
    gone(endBody?: Body, endHeaders?: Head): Response;
    lengthRequired(endBody?: Body, endHeaders?: Head): Response;
    preconditionFailed(endBody?: Body, endHeaders?: Head): Response;
    contentTooLarge(endBody?: Body, endHeaders?: Head): Response;
    requestURITooLong(endBody?: Body, endHeaders?: Head): Response;
    unsupportedMediaType(endBody?: Body, endHeaders?: Head): Response;
    rangeNotSatisfiable(endBody?: Body, endHeaders?: Head): Response;
    expectationFailed(endBody?: Body, endHeaders?: Head): Response;
    teapot(endBody?: Body, endHeaders?: Head): Response;
    misdirectedRequest(endBody?: Body, endHeaders?: Head): Response;
    unprocessableEntity(endBody?: Body, endHeaders?: Head): Response;
    locked(endBody?: Body, endHeaders?: Head): Response;
    failedDependency(endBody?: Body, endHeaders?: Head): Response;
    tooEarly(endBody?: Body, endHeaders?: Head): Response;
    upgradeRequired(endBody?: Body, endHeaders?: Head): Response;
    preconditionRequired(endBody?: Body, endHeaders?: Head): Response;
    tooManyRequests(endBody?: Body, endHeaders?: Head): Response;
    requestHeaderFieldsTooLarge(endBody?: Body, endHeaders?: Head): Response;
    unavailableForLegalReasons(endBody?: Body, endHeaders?: Head): Response;
    /**
     * 500s
     * */
    internalServerError(endBody?: Body, endHeaders?: Head): Response;
    notImplemented(endBody?: Body, endHeaders?: Head): Response;
    badGateway(endBody?: Body, endHeaders?: Head): Response;
    serviceUnavailable(endBody?: Body, endHeaders?: Head): Response;
    gatewayTimeout(endBody?: Body, endHeaders?: Head): Response;
    httpVersionNotSupported(endBody?: Body, endHeaders?: Head): Response;
    variantAlsoNegotiates(endBody?: Body, endHeaders?: Head): Response;
    insufficientStorage(endBody?: Body, endHeaders?: Head): Response;
    loopDetected(endBody?: Body, endHeaders?: Head): Response;
    notExtended(endBody?: Body, endHeaders?: Head): Response;
    networkAuthenticationRequired(endBody?: Body, endHeaders?: Head): Response;
}>;
//# sourceMappingURL=context.d.ts.map