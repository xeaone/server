import Forwarded from './handler/forwarded.ts';
import Defenders from './handler/defenders.ts';
import Normalize from './handler/normalize.ts';
import Payload from './handler/payload.ts';
import Session from './handler/session.ts';
import Cache from './handler/cache.ts';
import Cors from './handler/cors.ts';
import File from './handler/file.ts';
import Messages from './tool/messages.ts';
import Codes from './tool/status.ts';
import Server from './node/server.ts';
import Context from './context.ts';
export {
    Forwarded,
    Forwarded as forwarded,
    Defenders,
    Defenders as defenders,
    Normalize,
    Normalize as normalize,
    Payload,
    Payload as payload,
    Session,
    Session as session,
    Cache,
    Cache as cache,
    File,
    File as file,
    Cors,
    Cors as cors,
    Context,
    Context as context,
    Server,
    Server as server,
    Codes,
    Codes as codes,
    Messages,
    Messages as messages,
};
declare const _default: {
    readonly Forwarded: typeof Forwarded;
    readonly forwarded: typeof Forwarded;
    readonly Defenders: typeof Defenders;
    readonly defenders: typeof Defenders;
    readonly Normalize: typeof Normalize;
    readonly normalize: typeof Normalize;
    readonly Payload: typeof Payload;
    readonly payload: typeof Payload;
    readonly Session: typeof Session;
    readonly session: typeof Session;
    readonly Cache: typeof Cache;
    readonly cache: typeof Cache;
    readonly File: typeof File;
    readonly file: typeof File;
    readonly Cors: typeof Cors;
    readonly cors: typeof Cors;
    readonly Context: typeof Context;
    readonly context: typeof Context;
    readonly Server: typeof Server;
    readonly server: typeof Server;
    readonly Codes: (
        code:
            | (
                  | 'Accepted'
                  | 'AlreadyReported'
                  | 'BadGateway'
                  | 'BadRequest'
                  | 'Conflict'
                  | 'Continue'
                  | 'Created'
                  | 'EarlyHints'
                  | 'ExpectationFailed'
                  | 'FailedDependency'
                  | 'Forbidden'
                  | 'Found'
                  | 'GatewayTimeout'
                  | 'Gone'
                  | 'HttpVersionNotSupported'
                  | 'ImUsed'
                  | 'InsufficientStorage'
                  | 'InternalServerError'
                  | 'LengthRequired'
                  | 'Locked'
                  | 'LoopDetected'
                  | 'MethodNotAllowed'
                  | 'MisdirectedRequest'
                  | 'MovedPermanently'
                  | 'MultiStatus'
                  | 'MultipleChoices'
                  | 'NetworkAuthenticationRequired'
                  | 'NoContent'
                  | 'NonAuthoritativeInfo'
                  | 'NotAcceptable'
                  | 'NotExtended'
                  | 'NotFound'
                  | 'NotImplemented'
                  | 'NotModified'
                  | 'OK'
                  | 'PartialContent'
                  | 'PaymentRequired'
                  | 'PermanentRedirect'
                  | 'PreconditionFailed'
                  | 'PreconditionRequired'
                  | 'Processing'
                  | 'ProxyAuthRequired'
                  | 'RequestEntityTooLarge'
                  | 'RequestHeaderFieldsTooLarge'
                  | 'RequestTimeout'
                  | 'RequestURITooLong'
                  | 'RequestedRangeNotSatisfiable'
                  | 'ResetContent'
                  | 'SeeOther'
                  | 'ServiceUnavailable'
                  | 'SwitchingProtocols'
                  | 'Teapot'
                  | 'TemporaryRedirect'
                  | 'TooEarly'
                  | 'TooManyRequests'
                  | 'Unauthorized'
                  | 'UnavailableForLegalReasons'
                  | 'UnprocessableEntity'
                  | 'UnsupportedMediaType'
                  | 'UpgradeRequired'
                  | 'UseProxy'
                  | 'VariantAlsoNegotiates'
              )
            | string,
    ) =>
        | 100
        | 101
        | 102
        | 103
        | 200
        | 201
        | 202
        | 203
        | 204
        | 205
        | 206
        | 207
        | 208
        | 226
        | 300
        | 301
        | 302
        | 303
        | 304
        | 305
        | 307
        | 308
        | 400
        | 401
        | 402
        | 403
        | 404
        | 405
        | 406
        | 407
        | 408
        | 409
        | 410
        | 411
        | 412
        | 413
        | 414
        | 415
        | 416
        | 417
        | 418
        | 421
        | 422
        | 423
        | 424
        | 425
        | 426
        | 428
        | 429
        | 431
        | 451
        | 500
        | 501
        | 502
        | 503
        | 504
        | 505
        | 506
        | 507
        | 508
        | 510
        | 511;
    readonly codes: (
        code:
            | (
                  | 'Accepted'
                  | 'AlreadyReported'
                  | 'BadGateway'
                  | 'BadRequest'
                  | 'Conflict'
                  | 'Continue'
                  | 'Created'
                  | 'EarlyHints'
                  | 'ExpectationFailed'
                  | 'FailedDependency'
                  | 'Forbidden'
                  | 'Found'
                  | 'GatewayTimeout'
                  | 'Gone'
                  | 'HttpVersionNotSupported'
                  | 'ImUsed'
                  | 'InsufficientStorage'
                  | 'InternalServerError'
                  | 'LengthRequired'
                  | 'Locked'
                  | 'LoopDetected'
                  | 'MethodNotAllowed'
                  | 'MisdirectedRequest'
                  | 'MovedPermanently'
                  | 'MultiStatus'
                  | 'MultipleChoices'
                  | 'NetworkAuthenticationRequired'
                  | 'NoContent'
                  | 'NonAuthoritativeInfo'
                  | 'NotAcceptable'
                  | 'NotExtended'
                  | 'NotFound'
                  | 'NotImplemented'
                  | 'NotModified'
                  | 'OK'
                  | 'PartialContent'
                  | 'PaymentRequired'
                  | 'PermanentRedirect'
                  | 'PreconditionFailed'
                  | 'PreconditionRequired'
                  | 'Processing'
                  | 'ProxyAuthRequired'
                  | 'RequestEntityTooLarge'
                  | 'RequestHeaderFieldsTooLarge'
                  | 'RequestTimeout'
                  | 'RequestURITooLong'
                  | 'RequestedRangeNotSatisfiable'
                  | 'ResetContent'
                  | 'SeeOther'
                  | 'ServiceUnavailable'
                  | 'SwitchingProtocols'
                  | 'Teapot'
                  | 'TemporaryRedirect'
                  | 'TooEarly'
                  | 'TooManyRequests'
                  | 'Unauthorized'
                  | 'UnavailableForLegalReasons'
                  | 'UnprocessableEntity'
                  | 'UnsupportedMediaType'
                  | 'UpgradeRequired'
                  | 'UseProxy'
                  | 'VariantAlsoNegotiates'
              )
            | string,
    ) =>
        | 100
        | 101
        | 102
        | 103
        | 200
        | 201
        | 202
        | 203
        | 204
        | 205
        | 206
        | 207
        | 208
        | 226
        | 300
        | 301
        | 302
        | 303
        | 304
        | 305
        | 307
        | 308
        | 400
        | 401
        | 402
        | 403
        | 404
        | 405
        | 406
        | 407
        | 408
        | 409
        | 410
        | 411
        | 412
        | 413
        | 414
        | 415
        | 416
        | 417
        | 418
        | 421
        | 422
        | 423
        | 424
        | 425
        | 426
        | 428
        | 429
        | 431
        | 451
        | 500
        | 501
        | 502
        | 503
        | 504
        | 505
        | 506
        | 507
        | 508
        | 510
        | 511;
    readonly Messages: (
        code:
            | (
                  | 100
                  | 101
                  | 102
                  | 103
                  | 200
                  | 201
                  | 202
                  | 203
                  | 204
                  | 205
                  | 206
                  | 207
                  | 208
                  | 226
                  | 300
                  | 301
                  | 302
                  | 303
                  | 304
                  | 305
                  | 307
                  | 308
                  | 400
                  | 401
                  | 402
                  | 403
                  | 404
                  | 405
                  | 406
                  | 407
                  | 408
                  | 409
                  | 410
                  | 411
                  | 412
                  | 413
                  | 414
                  | 415
                  | 416
                  | 417
                  | 418
                  | 421
                  | 422
                  | 423
                  | 424
                  | 425
                  | 426
                  | 428
                  | 429
                  | 431
                  | 451
                  | 500
                  | 501
                  | 502
                  | 503
                  | 504
                  | 505
                  | 506
                  | 507
                  | 508
                  | 510
                  | 511
              )
            | number,
    ) =>
        | 'Accepted'
        | 'Already Reported'
        | 'Bad Gateway'
        | 'Bad Request'
        | 'Conflict'
        | 'Content Too Large'
        | 'Continue'
        | 'Created'
        | 'Early Hints'
        | 'Expectation Failed'
        | 'Failed Dependency'
        | 'Forbidden'
        | 'Found'
        | 'Gateway Timeout'
        | 'Gone'
        | 'HTTP Version Not Supported'
        | "I'm a Teapot"
        | 'IM Used'
        | 'Insufficient Storage'
        | 'Internal Server Error'
        | 'Length Required'
        | 'Locked'
        | 'Loop Detected'
        | 'Method Not Allowed'
        | 'Misdirected Request'
        | 'Moved Permanently'
        | 'Multi-Status'
        | 'Multiple Choices'
        | 'Network Authentication Required'
        | 'No Content'
        | 'Non-Authoritative Information'
        | 'Not Acceptable'
        | 'Not Extended'
        | 'Not Found'
        | 'Not Implemented'
        | 'Not Modified'
        | 'OK'
        | 'Partial Content'
        | 'Payment Required'
        | 'Permanent Redirect'
        | 'Precondition Failed'
        | 'Precondition Required'
        | 'Processing'
        | 'Proxy Authentication Required'
        | 'Range Not Satisfiable'
        | 'Request Header Fields Too Large'
        | 'Request Timeout'
        | 'Reset Content'
        | 'See Other'
        | 'Service Unavailable'
        | 'Switching Protocols'
        | 'Temporary Redirect'
        | 'Too Early'
        | 'Too Many Requests'
        | 'URI Too Long'
        | 'Unauthorized'
        | 'Unavailable For Legal Reasons'
        | 'Unprocessable Entity'
        | 'Unsupported Media Type'
        | 'Upgrade Required'
        | 'Use Proxy'
        | 'Variant Also Negotiates';
    readonly messages: (
        code:
            | (
                  | 100
                  | 101
                  | 102
                  | 103
                  | 200
                  | 201
                  | 202
                  | 203
                  | 204
                  | 205
                  | 206
                  | 207
                  | 208
                  | 226
                  | 300
                  | 301
                  | 302
                  | 303
                  | 304
                  | 305
                  | 307
                  | 308
                  | 400
                  | 401
                  | 402
                  | 403
                  | 404
                  | 405
                  | 406
                  | 407
                  | 408
                  | 409
                  | 410
                  | 411
                  | 412
                  | 413
                  | 414
                  | 415
                  | 416
                  | 417
                  | 418
                  | 421
                  | 422
                  | 423
                  | 424
                  | 425
                  | 426
                  | 428
                  | 429
                  | 431
                  | 451
                  | 500
                  | 501
                  | 502
                  | 503
                  | 504
                  | 505
                  | 506
                  | 507
                  | 508
                  | 510
                  | 511
              )
            | number,
    ) =>
        | 'Accepted'
        | 'Already Reported'
        | 'Bad Gateway'
        | 'Bad Request'
        | 'Conflict'
        | 'Content Too Large'
        | 'Continue'
        | 'Created'
        | 'Early Hints'
        | 'Expectation Failed'
        | 'Failed Dependency'
        | 'Forbidden'
        | 'Found'
        | 'Gateway Timeout'
        | 'Gone'
        | 'HTTP Version Not Supported'
        | "I'm a Teapot"
        | 'IM Used'
        | 'Insufficient Storage'
        | 'Internal Server Error'
        | 'Length Required'
        | 'Locked'
        | 'Loop Detected'
        | 'Method Not Allowed'
        | 'Misdirected Request'
        | 'Moved Permanently'
        | 'Multi-Status'
        | 'Multiple Choices'
        | 'Network Authentication Required'
        | 'No Content'
        | 'Non-Authoritative Information'
        | 'Not Acceptable'
        | 'Not Extended'
        | 'Not Found'
        | 'Not Implemented'
        | 'Not Modified'
        | 'OK'
        | 'Partial Content'
        | 'Payment Required'
        | 'Permanent Redirect'
        | 'Precondition Failed'
        | 'Precondition Required'
        | 'Processing'
        | 'Proxy Authentication Required'
        | 'Range Not Satisfiable'
        | 'Request Header Fields Too Large'
        | 'Request Timeout'
        | 'Reset Content'
        | 'See Other'
        | 'Service Unavailable'
        | 'Switching Protocols'
        | 'Temporary Redirect'
        | 'Too Early'
        | 'Too Many Requests'
        | 'URI Too Long'
        | 'Unauthorized'
        | 'Unavailable For Legal Reasons'
        | 'Unprocessable Entity'
        | 'Unsupported Media Type'
        | 'Upgrade Required'
        | 'Use Proxy'
        | 'Variant Also Negotiates';
};
export default _default;
//# sourceMappingURL=index.d.ts.map
