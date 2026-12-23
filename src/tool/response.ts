import { ReadableStream as WebReadableStream } from 'node:stream/web';
import { Readable } from 'node:stream';

import type { Body } from '../types.ts';
import media from './media.ts';
import messages from './messages.ts';

const response = (status: number) => {
    return ((body?: Body, headers?: HeadersInit): Response => {
        if (!headers && body instanceof Headers) {
            headers = body;
            body = null;
        }

        headers = new Headers(headers);

        // if (
        //     body === null ||
        //     body === undefined ||
        //     typeof body === 'string' ||
        //     body instanceof Blob ||
        //     body instanceof FormData ||
        //     body instanceof ArrayBuffer ||
        //     body instanceof ReadableStream ||
        //     body instanceof URLSearchParams
        // ) {
        // }

        // status codes that require no body https://fetch.spec.whatwg.org/#statuses
        if (status === 101 || status === 103 || status === 204 || status === 205 || status === 304) {
            return new Response(null, { status, headers });
        }

        if (body instanceof Blob) {
            headers.set('content-type', body.type);
            // body = body.stream();
            return new Response(body, { status, headers });
            // if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
        }

        if (body instanceof ArrayBuffer) {
            const bytes = new Uint8Array(body);
            return new Response(bytes, { status, headers });
        }

        if (ArrayBuffer.isView(body)) {
            const bytes = new Uint8Array(body.buffer as ArrayBuffer, body.byteOffset, body.byteLength);
            return new Response(bytes, { status, headers });
        }

        if (body instanceof Readable || body instanceof ReadableStream) {
            const readable = Readable.toWeb(body);
            // if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
            return new Response(readable, { status, headers });
        }

        if (body instanceof WebReadableStream) {
            // if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
            return new Response(body, { status, headers });
        }

        if (typeof body === 'object') {
            headers.set('content-type', media('json'));
            body = JSON.stringify(body);
            return new Response(body, { status, headers });
        }

        if (body === undefined) {
            headers.set('content-type', media('json'));
            body = `{ "message": "${messages(status)}" }`;
            return new Response(body, { status, headers });
        } else {
            body = `${body}`;
        }

        return new Response(body, { status, headers });
    }) as {
        (): Response;
        (headers: Headers): Response;
        (body?: BodyInit | null, headers?: HeadersInit): Response;
    };
};

/**
 * 100s
 * */
export const proceed = response(100);
export const switchingProtocols = response(101);
export const processing = response(102);
export const earlyHints = response(103);

/**
 * 200s
 * */
export const ok = response(200);
export const created = response(201);
export const accepted = response(202);
export const nonAuthoritativeInfo = response(203);
export const noContent = response(204);
export const resetContent = response(205);
export const partialContent = response(206);
export const multiStatus = response(207);
export const alreadyReported = response(208);
export const imUsed = response(226);

/**
 * 300s
 * */
export const multipleChoices = response(300);
export const movedPermanently = response(301);
export const found = response(302);
export const seeOther = response(303);
export const notModified = response(304);
export const useProxy = response(305);
export const temporaryRedirect = response(307);
export const permanentRedirect = response(308);

/**
 * 400s
 * */
export const badRequest = response(400);
export const unauthorized = response(401);
export const paymentRequired = response(402);
export const forbidden = response(403);
export const notFound = response(404);
export const methodNotAllowed = response(405);
export const notAcceptable = response(406);
export const proxyAuthRequired = response(407);
export const requestTimeout = response(408);
export const conflict = response(409);
export const gone = response(410);
export const lengthRequired = response(411);
export const preconditionFailed = response(412);
export const requestEntityTooLarge = response(413);
export const requestURITooLong = response(414);
export const unsupportedMediaType = response(415);
export const rangeNotSatisfiable = response(416);
export const expectationFailed = response(417);
export const teapot = response(418);
export const misdirectedRequest = response(421);
export const unprocessableEntity = response(422);
export const locked = response(423);
export const failedDependency = response(424);
export const tooEarly = response(425);
export const upgradeRequired = response(426);
export const preconditionRequired = response(428);
export const tooManyRequests = response(429);
export const requestHeaderFieldsTooLarge = response(431);
export const unavailableForLegalReasons = response(451);

/**
 * 500s
 * */
export const internalServerError = response(500);
export const notImplemented = response(501);
export const badGateway = response(502);
export const serviceUnavailable = response(503);
export const gatewayTimeout = response(504);
export const httpVersionNotSupported = response(505);
export const variantAlsoNegotiates = response(506);
export const insufficientStorage = response(507);
export const loopDetected = response(508);
export const notExtended = response(510);
export const networkAuthenticationRequired = response(511);
