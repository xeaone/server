import type { Body, Head, State } from './types.ts';

// import { ReadableStream as WebReadableStream } from 'node:stream/web';
import { Readable } from 'node:stream';

import { mediaType } from './media.ts';
import { statusMessage } from './status.ts';

const { freeze } = Object;

export type Context = ReturnType<typeof Context>;

export const Context = (
    request: Request,
    status = 200,
    method = request.method,
    state = new Map() as State,
    url = new URL(request.url) as URL,
    headers = new Headers() as Headers,
    body = null as BodyInit | null | undefined,
) =>
    freeze({
        url,
        state,
        method,
        request,
        headers,

        status(data?: number) {
            if (data === undefined) {
                return status;
            } else {
                status = data;
                return this;
            }
        },

        getHeaders() {
            return this.headers;
        },

        setHeaders(data: Head) {
            if (data === null || data === undefined) {
                // maybe clear headers
                return this;
            } else if (data.constructor === Headers) {
                data.forEach((value, name) => this.setHeader(name, value));
            } else if (data.constructor === Array) {
                data.forEach(([name, value]) => this.setHeader(name, value));
            } else if (data.constructor === Object) {
                Object.entries(data).forEach(([name, value]) => this.setHeader(name, value));
            } else {
                throw new Error('Context.setHeaders - invalid type');
            }

            return this;
        },

        getHeader(name: string) {
            return this.headers.get(name);
        },

        setHeader(name: string, value: null | undefined | string | number | boolean) {
            if (value === null || value === undefined || value === '') {
                this.headers.delete(name);
            } else {
                this.headers.set(name, value.toString());
            }
            return this;
        },

        getBody() {
            return body;
        },

        setBody(data: Body) {
            if (data === null || data === undefined) {
                headers.set('content-type', mediaType('json'));
                body = `{ "message": "${statusMessage(status)}" }`;
            } else if (data instanceof Blob) {
                headers.set('content-type', data.type);
                body = data.stream();
            } else if (data instanceof Readable) {
                body = Readable.toWeb(data) as ReadableStream;
            } else if (typeof data === 'number' || typeof data === 'string' || typeof data === 'boolean') {
                body = data.toString();
            } else if (typeof data === 'object') {
                headers.set('content-type', mediaType('json'));
                body = JSON.stringify(data);
            } else {
                throw new Error('Context.setBody - invalid type');
            }

            return this;
        },

        head(data: Head) {
            return this.setHeaders(data);
        },

        body(data: Body) {
            return this.setBody(data);
        },

        end(endStatus?: number, endBody?: Body, endHeaders?: Head) {
            if (endStatus !== undefined) status = endStatus;
            if (endBody !== undefined) this.body(endBody);
            if (endHeaders !== undefined) this.head(endHeaders);

            // status codes that require no body https://fetch.spec.whatwg.org/#statuses
            const finalBody =
                status === 101 || status === 103 || status === 204 || status === 205 || status === 304
                    ? null
                    : body;

            return new Response(finalBody, { status, headers });
        },

        redirect(location: string, code?: number) {
            this.setHeader('location', location);
            return this.end(code ?? 302);
        },

        /**
         * 100s
         * */
        proceed(endBody?: Body, endHeaders?: Head) {
            return this.end(100, endBody, endHeaders);
        },
        switchingProtocols(endBody?: Body, endHeaders?: Head) {
            return this.end(101, endBody, endHeaders);
        },
        processing(endBody?: Body, endHeaders?: Head) {
            return this.end(102, endBody, endHeaders);
        },
        earlyHints(endBody?: Body, endHeaders?: Head) {
            return this.end(103, endBody, endHeaders);
        },

        /**
         * 200s
         * */
        ok(endBody?: Body, endHeaders?: Head) {
            return this.end(200, endBody, endHeaders);
        },
        created(endBody?: Body, endHeaders?: Head) {
            return this.end(201, endBody, endHeaders);
        },
        accepted(endBody?: Body, endHeaders?: Head) {
            return this.end(202, endBody, endHeaders);
        },
        nonAuthoritativeInfo(endBody?: Body, endHeaders?: Head) {
            return this.end(203, endBody, endHeaders);
        },
        noContent(endBody?: Body, endHeaders?: Head) {
            return this.end(204, endBody, endHeaders);
        },
        resetContent(endBody?: Body, endHeaders?: Head) {
            return this.end(205, endBody, endHeaders);
        },
        partialContent(endBody?: Body, endHeaders?: Head) {
            return this.end(206, endBody, endHeaders);
        },
        multiStatus(endBody?: Body, endHeaders?: Head) {
            return this.end(207, endBody, endHeaders);
        },
        alreadyReported(endBody?: Body, endHeaders?: Head) {
            return this.end(208, endBody, endHeaders);
        },
        imUsed(endBody?: Body, endHeaders?: Head) {
            return this.end(226, endBody, endHeaders);
        },

        /**
         * 300s
         * */
        multipleChoices(endBody?: Body, endHeaders?: Head) {
            return this.end(300, endBody, endHeaders);
        },
        movedPermanently(endBody?: Body, endHeaders?: Head) {
            return this.end(301, endBody, endHeaders);
        },
        found(endBody?: Body, endHeaders?: Head) {
            return this.end(302, endBody, endHeaders);
        },
        seeOther(endBody?: Body, endHeaders?: Head) {
            return this.end(303, endBody, endHeaders);
        },
        notModified(endBody?: Body, endHeaders?: Head) {
            return this.end(304, endBody, endHeaders);
        },
        useProxy(endBody?: Body, endHeaders?: Head) {
            return this.end(305, endBody, endHeaders);
        },
        temporaryRedirect(endBody?: Body, endHeaders?: Head) {
            return this.end(307, endBody, endHeaders);
        },
        permanentRedirect(endBody?: Body, endHeaders?: Head) {
            return this.end(308, endBody, endHeaders);
        },

        /**
         * 400s
         * */
        badRequest(endBody?: Body, endHeaders?: Head) {
            return this.end(400, endBody, endHeaders);
        },
        unauthorized(endBody?: Body, endHeaders?: Head) {
            return this.end(401, endBody, endHeaders);
        },
        paymentRequired(endBody?: Body, endHeaders?: Head) {
            return this.end(402, endBody, endHeaders);
        },
        forbidden(endBody?: Body, endHeaders?: Head) {
            return this.end(403, endBody, endHeaders);
        },
        notFound(endBody?: Body, endHeaders?: Head) {
            return this.end(404, endBody, endHeaders);
        },
        methodNotAllowed(endBody?: Body, endHeaders?: Head) {
            return this.end(405, endBody, endHeaders);
        },
        notAcceptable(endBody?: Body, endHeaders?: Head) {
            return this.end(406, endBody, endHeaders);
        },
        proxyAuthRequired(endBody?: Body, endHeaders?: Head) {
            return this.end(407, endBody, endHeaders);
        },
        requestTimeout(endBody?: Body, endHeaders?: Head) {
            return this.end(408, endBody, endHeaders);
        },
        conflict(endBody?: Body, endHeaders?: Head) {
            return this.end(409, endBody, endHeaders);
        },
        gone(endBody?: Body, endHeaders?: Head) {
            return this.end(410, endBody, endHeaders);
        },
        lengthRequired(endBody?: Body, endHeaders?: Head) {
            return this.end(411, endBody, endHeaders);
        },
        preconditionFailed(endBody?: Body, endHeaders?: Head) {
            return this.end(412, endBody, endHeaders);
        },
        contentTooLarge(endBody?: Body, endHeaders?: Head) {
            return this.end(413, endBody, endHeaders);
        },
        requestURITooLong(endBody?: Body, endHeaders?: Head) {
            return this.end(414, endBody, endHeaders);
        },
        unsupportedMediaType(endBody?: Body, endHeaders?: Head) {
            return this.end(415, endBody, endHeaders);
        },
        rangeNotSatisfiable(endBody?: Body, endHeaders?: Head) {
            return this.end(416, endBody, endHeaders);
        },
        expectationFailed(endBody?: Body, endHeaders?: Head) {
            return this.end(417, endBody, endHeaders);
        },
        teapot(endBody?: Body, endHeaders?: Head) {
            return this.end(418, endBody, endHeaders);
        },
        misdirectedRequest(endBody?: Body, endHeaders?: Head) {
            return this.end(421, endBody, endHeaders);
        },
        unprocessableEntity(endBody?: Body, endHeaders?: Head) {
            return this.end(422, endBody, endHeaders);
        },
        locked(endBody?: Body, endHeaders?: Head) {
            return this.end(423, endBody, endHeaders);
        },
        failedDependency(endBody?: Body, endHeaders?: Head) {
            return this.end(424, endBody, endHeaders);
        },
        tooEarly(endBody?: Body, endHeaders?: Head) {
            return this.end(425, endBody, endHeaders);
        },
        upgradeRequired(endBody?: Body, endHeaders?: Head) {
            return this.end(426, endBody, endHeaders);
        },
        preconditionRequired(endBody?: Body, endHeaders?: Head) {
            return this.end(428, endBody, endHeaders);
        },
        tooManyRequests(endBody?: Body, endHeaders?: Head) {
            return this.end(429, endBody, endHeaders);
        },
        requestHeaderFieldsTooLarge(endBody?: Body, endHeaders?: Head) {
            return this.end(431, endBody, endHeaders);
        },
        unavailableForLegalReasons(endBody?: Body, endHeaders?: Head) {
            return this.end(451, endBody, endHeaders);
        },

        /**
         * 500s
         * */
        internalServerError(endBody?: Body, endHeaders?: Head) {
            return this.end(500, endBody, endHeaders);
        },
        notImplemented(endBody?: Body, endHeaders?: Head) {
            return this.end(501, endBody, endHeaders);
        },
        badGateway(endBody?: Body, endHeaders?: Head) {
            return this.end(502, endBody, endHeaders);
        },
        serviceUnavailable(endBody?: Body, endHeaders?: Head) {
            return this.end(503, endBody, endHeaders);
        },
        gatewayTimeout(endBody?: Body, endHeaders?: Head) {
            return this.end(504, endBody, endHeaders);
        },
        httpVersionNotSupported(endBody?: Body, endHeaders?: Head) {
            return this.end(505, endBody, endHeaders);
        },
        variantAlsoNegotiates(endBody?: Body, endHeaders?: Head) {
            return this.end(506, endBody, endHeaders);
        },
        insufficientStorage(endBody?: Body, endHeaders?: Head) {
            return this.end(507, endBody, endHeaders);
        },
        loopDetected(endBody?: Body, endHeaders?: Head) {
            return this.end(508, endBody, endHeaders);
        },
        notExtended(endBody?: Body, endHeaders?: Head) {
            return this.end(510, endBody, endHeaders);
        },
        networkAuthenticationRequired(endBody?: Body, endHeaders?: Head) {
            return this.end(511, endBody, endHeaders);
        },
    });
