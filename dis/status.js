// type StatusKey = keyof typeof Status;
// type StatusObject = typeof Status;
// export default (code: StatusKey | string): StatusObject[StatusKey] => {
//     return Status[code as StatusKey] ?? 0;
// };
// export const Status = {
//     Continue: 100,
//     SwitchingProtocols: 101,
//     Processing: 102,
//     EarlyHints: 103,
//     OK: 200,
//     Created: 201,
//     Accepted: 202,
//     NonAuthoritativeInfo: 203,
//     NoContent: 204,
//     ResetContent: 205,
//     PartialContent: 206,
//     MultiStatus: 207,
//     AlreadyReported: 208,
//     ImUsed: 226,
//     MultipleChoices: 300,
//     MovedPermanently: 301,
//     Found: 302,
//     SeeOther: 303,
//     NotModified: 304,
//     UseProxy: 305,
//     TemporaryRedirect: 307,
//     PermanentRedirect: 308,
//     BadRequest: 400,
//     Unauthorized: 401,
//     PaymentRequired: 402,
//     Forbidden: 403,
//     NotFound: 404,
//     MethodNotAllowed: 405,
//     NotAcceptable: 406,
//     ProxyAuthRequired: 407,
//     RequestTimeout: 408,
//     Conflict: 409,
//     Gone: 410,
//     LengthRequired: 411,
//     PreconditionFailed: 412,
//     RequestEntityTooLarge: 413,
//     RequestURITooLong: 414,
//     UnsupportedMediaType: 415,
//     RequestedRangeNotSatisfiable: 416,
//     ExpectationFailed: 417,
//     Teapot: 418,
//     MisdirectedRequest: 421,
//     UnprocessableEntity: 422,
//     Locked: 423,
//     FailedDependency: 424,
//     TooEarly: 425,
//     UpgradeRequired: 426,
//     PreconditionRequired: 428,
//     TooManyRequests: 429,
//     RequestHeaderFieldsTooLarge: 431,
//     UnavailableForLegalReasons: 451,
//     InternalServerError: 500,
//     NotImplemented: 501,
//     BadGateway: 502,
//     ServiceUnavailable: 503,
//     GatewayTimeout: 504,
//     HttpVersionNotSupported: 505,
//     VariantAlsoNegotiates: 506,
//     InsufficientStorage: 507,
//     LoopDetected: 508,
//     NotExtended: 510,
//     NetworkAuthenticationRequired: 511,
// } as const;
export const Continue = 100;
export const SwitchingProtocols = 101;
export const Processing = 102;
export const EarlyHints = 103;
/**
 * 200s
 */
export const OK = 200;
export const Created = 201;
export const Accepted = 202;
export const NonAuthoritativeInfo = 203;
export const NoContent = 204;
export const ResetContent = 205;
export const PartialContent = 206;
export const MultiStatus = 207;
export const AlreadyReported = 208;
export const ImUsed = 226;
/**
 * 300s
 */
export const MultipleChoices = 300;
export const MovedPermanently = 301;
export const Found = 302;
export const SeeOther = 303;
export const NotModified = 304;
export const UseProxy = 305;
export const TemporaryRedirect = 307;
export const PermanentRedirect = 308;
/**
 * 400s
 */
export const BadRequest = 400;
export const Unauthorized = 401;
export const PaymentRequired = 402;
export const Forbidden = 403;
export const NotFound = 404;
export const MethodNotAllowed = 405;
export const NotAcceptable = 406;
export const ProxyAuthRequired = 407;
export const RequestTimeout = 408;
export const Conflict = 409;
export const Gone = 410;
export const LengthRequired = 411;
export const PreconditionFailed = 412;
export const RequestEntityTooLarge = 413;
export const RequestURITooLong = 414;
export const UnsupportedMediaType = 415;
export const RangeNotSatisfiable = 416;
export const ExpectationFailed = 417;
export const Teapot = 418;
export const MisdirectedRequest = 421;
export const UnprocessableEntity = 422;
export const Locked = 423;
export const FailedDependency = 424;
export const TooEarly = 425;
export const UpgradeRequired = 426;
export const PreconditionRequired = 428;
export const TooManyRequests = 429;
export const RequestHeaderFieldsTooLarge = 431;
export const UnavailableForLegalReasons = 451;
export const InternalServerError = 500;
export const NotImplemented = 501;
export const BadGateway = 502;
export const ServiceUnavailable = 503;
export const GatewayTimeout = 504;
export const HttpVersionNotSupported = 505;
export const VariantAlsoNegotiates = 506;
export const InsufficientStorage = 507;
export const LoopDetected = 508;
export const NotExtended = 510;
export const NetworkAuthenticationRequired = 511;
//# sourceMappingURL=status.js.map