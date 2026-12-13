import { createHash } from 'node:crypto';
import { extname, join } from 'node:path';
import { contentType } from './mime.ts';

export { extname, join };

export const media = {
    contentType(value: string): string {
        return contentType(value);
    },
};

export const STATUS_CODE: Record<string, number> = {
    Continue: 100, SwitchingProtocols: 101, Processing: 102, EarlyHints: 103,
    OK: 200, Created: 201, Accepted: 202, NonAuthoritativeInfo: 203, NoContent: 204,
    ResetContent: 205, PartialContent: 206, MultiStatus: 207, AlreadyReported: 208, ImUsed: 226,
    MultipleChoices: 300, MovedPermanently: 301, Found: 302, SeeOther: 303, NotModified: 304,
    UseProxy: 305, TemporaryRedirect: 307, PermanentRedirect: 308,
    BadRequest: 400, Unauthorized: 401, PaymentRequired: 402, Forbidden: 403, NotFound: 404,
    MethodNotAllowed: 405, NotAcceptable: 406, ProxyAuthRequired: 407, RequestTimeout: 408,
    Conflict: 409, Gone: 410, LengthRequired: 411, PreconditionFailed: 412, RequestEntityTooLarge: 413,
    RequestURITooLong: 414, UnsupportedMediaType: 415, RequestedRangeNotSatisfiable: 416,
    ExpectationFailed: 417, Teapot: 418, MisdirectedRequest: 421, UnprocessableEntity: 422,
    Locked: 423, FailedDependency: 424, TooEarly: 425, UpgradeRequired: 426,
    PreconditionRequired: 428, TooManyRequests: 429, RequestHeaderFieldsTooLarge: 431,
    UnavailableForLegalReasons: 451, InternalServerError: 500, NotImplemented: 501,
    BadGateway: 502, ServiceUnavailable: 503, GatewayTimeout: 504, HttpVersionNotSupported: 505,
    VariantAlsoNegotiates: 506, InsufficientStorage: 507, LoopDetected: 508, NotExtended: 510,
    NetworkAuthenticationRequired: 511,
};

export const STATUS_TEXT: Record<number, string> = {
    100: 'Continue', 101: 'Switching Protocols', 102: 'Processing', 103: 'Early Hints',
    200: 'OK', 201: 'Created', 202: 'Accepted', 203: 'Non-Authoritative Information',
    204: 'No Content', 205: 'Reset Content', 206: 'Partial Content', 207: 'Multi-Status',
    208: 'Already Reported', 226: 'IM Used', 300: 'Multiple Choices', 301: 'Moved Permanently',
    302: 'Found', 303: 'See Other', 304: 'Not Modified', 305: 'Use Proxy',
    307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request',
    401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found',
    405: 'Method Not Allowed', 406: 'Not Acceptable', 407: 'Proxy Authentication Required',
    408: 'Request Timeout', 409: 'Conflict', 410: 'Gone', 411: 'Length Required',
    412: 'Precondition Failed', 413: 'Content Too Large', 414: 'URI Too Long',
    415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 417: 'Expectation Failed',
    418: 'I\'m a Teapot', 421: 'Misdirected Request', 422: 'Unprocessable Entity',
    423: 'Locked', 424: 'Failed Dependency', 425: 'Too Early', 426: 'Upgrade Required',
    428: 'Precondition Required', 429: 'Too Many Requests', 431: 'Request Header Fields Too Large',
    451: 'Unavailable For Legal Reasons', 500: 'Internal Server Error', 501: 'Not Implemented',
    502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout',
    505: 'HTTP Version Not Supported', 506: 'Variant Also Negotiates', 507: 'Insufficient Storage',
    508: 'Loop Detected', 510: 'Not Extended', 511: 'Network Authentication Required',
};

export type StatusCode = number;
export type StatusText = string;

export async function calculate(data: unknown): Promise<string | undefined> {
    let bytes: Uint8Array;
    if (typeof data === 'string') bytes = new TextEncoder().encode(data);
    else if (data instanceof Uint8Array) bytes = data;
    else if (data instanceof ArrayBuffer) bytes = new Uint8Array(data);
    else if (data && typeof data === 'object' && 'size' in data) {
        const stat = data as { size: number; mtime?: Date };
        const seed = `${stat.size}:${stat.mtime?.getTime() ?? 0}`;
        bytes = new TextEncoder().encode(seed);
    } else return undefined;
    return `"${createHash('sha1').update(bytes).digest('base64url')}"`;
}

export function ifNoneMatch(header: string | null, etag: string): boolean {
    if (!header) return true;
    if (header === '*' ) return false;
    return !header.split(/\s*,\s*/).includes(etag);
}

export function encodeBase64Url(data: Uint8Array | string): string {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    return Buffer.from(bytes).toString('base64url');
}

export function decodeBase64Url(value: string): Uint8Array {
    return new Uint8Array(Buffer.from(value, 'base64url'));
}
