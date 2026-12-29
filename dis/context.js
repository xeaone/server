// import { ReadableStream as WebReadableStream } from 'node:stream/web';
import { Readable } from 'node:stream';
import { mediaType } from './media.js';
import { statusMessage } from './status.js';
const { freeze } = Object;
export const Context = (request, status = 200, method = request.method, state = new Map(), url = new URL(request.url), headers = new Headers(), body = null) => freeze({
    url,
    state,
    method,
    request,
    headers,
    status(data) {
        if (data === undefined) {
            return status;
        }
        else {
            status = data;
            return this;
        }
    },
    getHeaders() {
        return this.headers;
    },
    setHeaders(data) {
        if (data === null || data === undefined) {
            // maybe clear headers
            return this;
        }
        else if (data.constructor === Headers) {
            data.forEach((value, name) => this.setHeader(name, value));
        }
        else if (data.constructor === Array) {
            data.forEach(([name, value]) => this.setHeader(name, value));
        }
        else if (data.constructor === Object) {
            Object.entries(data).forEach(([name, value]) => this.setHeader(name, value));
        }
        else {
            throw new Error('Context.setHeaders - invalid type');
        }
        return this;
    },
    getHeader(name) {
        return this.headers.get(name);
    },
    setHeader(name, value) {
        if (value === null || value === undefined || value === '') {
            this.headers.delete(name);
        }
        else {
            this.headers.set(name, value.toString());
        }
        return this;
    },
    getBody() {
        return body;
    },
    setBody(data) {
        if (data === null || data === undefined) {
            headers.set('content-type', mediaType('json'));
            body = `{ "message": "${statusMessage(status)}" }`;
        }
        else if (data instanceof Blob) {
            headers.set('content-type', data.type);
            body = data.stream();
        }
        else if (data instanceof Readable) {
            body = Readable.toWeb(data);
        }
        else if (typeof data === 'number' || typeof data === 'string' || typeof data === 'boolean') {
            body = data.toString();
        }
        else if (typeof data === 'object') {
            headers.set('content-type', mediaType('json'));
            body = JSON.stringify(data);
        }
        else {
            throw new Error('Context.setBody - invalid type');
        }
        return this;
    },
    head(data) {
        return this.setHeaders(data);
    },
    body(data) {
        return this.setBody(data);
    },
    end(endStatus, endBody, endHeaders) {
        if (endStatus !== undefined)
            status = endStatus;
        if (endBody !== undefined)
            this.body(endBody);
        if (endHeaders !== undefined)
            this.head(endHeaders);
        // status codes that require no body https://fetch.spec.whatwg.org/#statuses
        const finalBody = status === 101 || status === 103 || status === 204 || status === 205 || status === 304
            ? null
            : body;
        return new Response(finalBody, { status, headers });
    },
    redirect(location, code) {
        this.setHeader('location', location);
        return this.end(code ?? 302);
    },
    /**
     * 100s
     * */
    proceed(endBody, endHeaders) {
        return this.end(100, endBody, endHeaders);
    },
    switchingProtocols(endBody, endHeaders) {
        return this.end(101, endBody, endHeaders);
    },
    processing(endBody, endHeaders) {
        return this.end(102, endBody, endHeaders);
    },
    earlyHints(endBody, endHeaders) {
        return this.end(103, endBody, endHeaders);
    },
    /**
     * 200s
     * */
    ok(endBody, endHeaders) {
        return this.end(200, endBody, endHeaders);
    },
    created(endBody, endHeaders) {
        return this.end(201, endBody, endHeaders);
    },
    accepted(endBody, endHeaders) {
        return this.end(202, endBody, endHeaders);
    },
    nonAuthoritativeInfo(endBody, endHeaders) {
        return this.end(203, endBody, endHeaders);
    },
    noContent(endBody, endHeaders) {
        return this.end(204, endBody, endHeaders);
    },
    resetContent(endBody, endHeaders) {
        return this.end(205, endBody, endHeaders);
    },
    partialContent(endBody, endHeaders) {
        return this.end(206, endBody, endHeaders);
    },
    multiStatus(endBody, endHeaders) {
        return this.end(207, endBody, endHeaders);
    },
    alreadyReported(endBody, endHeaders) {
        return this.end(208, endBody, endHeaders);
    },
    imUsed(endBody, endHeaders) {
        return this.end(226, endBody, endHeaders);
    },
    /**
     * 300s
     * */
    multipleChoices(endBody, endHeaders) {
        return this.end(300, endBody, endHeaders);
    },
    movedPermanently(endBody, endHeaders) {
        return this.end(301, endBody, endHeaders);
    },
    found(endBody, endHeaders) {
        return this.end(302, endBody, endHeaders);
    },
    seeOther(endBody, endHeaders) {
        return this.end(303, endBody, endHeaders);
    },
    notModified(endBody, endHeaders) {
        return this.end(304, endBody, endHeaders);
    },
    useProxy(endBody, endHeaders) {
        return this.end(305, endBody, endHeaders);
    },
    temporaryRedirect(endBody, endHeaders) {
        return this.end(307, endBody, endHeaders);
    },
    permanentRedirect(endBody, endHeaders) {
        return this.end(308, endBody, endHeaders);
    },
    /**
     * 400s
     * */
    badRequest(endBody, endHeaders) {
        return this.end(400, endBody, endHeaders);
    },
    unauthorized(endBody, endHeaders) {
        return this.end(401, endBody, endHeaders);
    },
    paymentRequired(endBody, endHeaders) {
        return this.end(402, endBody, endHeaders);
    },
    forbidden(endBody, endHeaders) {
        return this.end(403, endBody, endHeaders);
    },
    notFound(endBody, endHeaders) {
        return this.end(404, endBody, endHeaders);
    },
    methodNotAllowed(endBody, endHeaders) {
        return this.end(405, endBody, endHeaders);
    },
    notAcceptable(endBody, endHeaders) {
        return this.end(406, endBody, endHeaders);
    },
    proxyAuthRequired(endBody, endHeaders) {
        return this.end(407, endBody, endHeaders);
    },
    requestTimeout(endBody, endHeaders) {
        return this.end(408, endBody, endHeaders);
    },
    conflict(endBody, endHeaders) {
        return this.end(409, endBody, endHeaders);
    },
    gone(endBody, endHeaders) {
        return this.end(410, endBody, endHeaders);
    },
    lengthRequired(endBody, endHeaders) {
        return this.end(411, endBody, endHeaders);
    },
    preconditionFailed(endBody, endHeaders) {
        return this.end(412, endBody, endHeaders);
    },
    contentTooLarge(endBody, endHeaders) {
        return this.end(413, endBody, endHeaders);
    },
    requestURITooLong(endBody, endHeaders) {
        return this.end(414, endBody, endHeaders);
    },
    unsupportedMediaType(endBody, endHeaders) {
        return this.end(415, endBody, endHeaders);
    },
    rangeNotSatisfiable(endBody, endHeaders) {
        return this.end(416, endBody, endHeaders);
    },
    expectationFailed(endBody, endHeaders) {
        return this.end(417, endBody, endHeaders);
    },
    teapot(endBody, endHeaders) {
        return this.end(418, endBody, endHeaders);
    },
    misdirectedRequest(endBody, endHeaders) {
        return this.end(421, endBody, endHeaders);
    },
    unprocessableEntity(endBody, endHeaders) {
        return this.end(422, endBody, endHeaders);
    },
    locked(endBody, endHeaders) {
        return this.end(423, endBody, endHeaders);
    },
    failedDependency(endBody, endHeaders) {
        return this.end(424, endBody, endHeaders);
    },
    tooEarly(endBody, endHeaders) {
        return this.end(425, endBody, endHeaders);
    },
    upgradeRequired(endBody, endHeaders) {
        return this.end(426, endBody, endHeaders);
    },
    preconditionRequired(endBody, endHeaders) {
        return this.end(428, endBody, endHeaders);
    },
    tooManyRequests(endBody, endHeaders) {
        return this.end(429, endBody, endHeaders);
    },
    requestHeaderFieldsTooLarge(endBody, endHeaders) {
        return this.end(431, endBody, endHeaders);
    },
    unavailableForLegalReasons(endBody, endHeaders) {
        return this.end(451, endBody, endHeaders);
    },
    /**
     * 500s
     * */
    internalServerError(endBody, endHeaders) {
        return this.end(500, endBody, endHeaders);
    },
    notImplemented(endBody, endHeaders) {
        return this.end(501, endBody, endHeaders);
    },
    badGateway(endBody, endHeaders) {
        return this.end(502, endBody, endHeaders);
    },
    serviceUnavailable(endBody, endHeaders) {
        return this.end(503, endBody, endHeaders);
    },
    gatewayTimeout(endBody, endHeaders) {
        return this.end(504, endBody, endHeaders);
    },
    httpVersionNotSupported(endBody, endHeaders) {
        return this.end(505, endBody, endHeaders);
    },
    variantAlsoNegotiates(endBody, endHeaders) {
        return this.end(506, endBody, endHeaders);
    },
    insufficientStorage(endBody, endHeaders) {
        return this.end(507, endBody, endHeaders);
    },
    loopDetected(endBody, endHeaders) {
        return this.end(508, endBody, endHeaders);
    },
    notExtended(endBody, endHeaders) {
        return this.end(510, endBody, endHeaders);
    },
    networkAuthenticationRequired(endBody, endHeaders) {
        return this.end(511, endBody, endHeaders);
    },
});
//# sourceMappingURL=context.js.map