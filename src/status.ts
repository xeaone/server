type StatusKey = keyof typeof StatusMessage;
type StatusObject = typeof StatusMessage;

export const statusMessage = (code: StatusKey | number): StatusObject[StatusKey] => {
    return StatusMessage[code as StatusKey] ?? '';
};

export const StatusMessage = {
    100: 'Continue',
    101: 'Switching Protocols',
    102: 'Processing',
    103: 'Early Hints',
    200: 'Ok',
    201: 'Created',
    202: 'Accepted',
    203: 'Non-Authoritative Information',
    204: 'No Content',
    205: 'Reset Content',
    206: 'Partial Content',
    207: 'Multi-Status',
    208: 'Already Reported',
    226: 'IM Used',
    300: 'Multiple Choices',
    301: 'Moved Permanently',
    302: 'Found',
    303: 'See Other',
    304: 'Not Modified',
    305: 'Use Proxy',
    307: 'Temporary Redirect',
    308: 'Permanent Redirect',
    400: 'Bad Request',
    401: 'Unauthorized',
    402: 'Payment Required',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    406: 'Not Acceptable',
    407: 'Proxy Authentication Required',
    408: 'Request Timeout',
    409: 'Conflict',
    410: 'Gone',
    411: 'Length Required',
    412: 'Precondition Failed',
    413: 'Content Too Large',
    414: 'URI Too Long',
    415: 'Unsupported Media Type',
    416: 'Range Not Satisfiable',
    417: 'Expectation Failed',
    418: "I'm a Teapot",
    421: 'Misdirected Request',
    422: 'Unprocessable Entity',
    423: 'Locked',
    424: 'Failed Dependency',
    425: 'Too Early',
    426: 'Upgrade Required',
    428: 'Precondition Required',
    429: 'Too Many Requests',
    431: 'Request Header Fields Too Large',
    451: 'Unavailable For Legal Reasons',
    500: 'Internal Server Error',
    501: 'Not Implemented',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
    505: 'HTTP Version Not Supported',
    506: 'Variant Also Negotiates',
    507: 'Insufficient Storage',
    508: 'Loop Detected',
    510: 'Not Extended',
    511: 'Network Authentication Required',
} as const;

export const Continue = 100;
export const SwitchingProtocols = 101;
export const Processing = 102;
export const EarlyHints = 103;
export const Ok = 200;
export const Created = 201;
export const Accepted = 202;
export const NonAuthoritativeInfo = 203;
export const NoContent = 204;
export const ResetContent = 205;
export const PartialContent = 206;
export const MultiStatus = 207;
export const AlreadyReported = 208;
export const IMUsed = 226;
export const MultipleChoices = 300;
export const MovedPermanently = 301;
export const Found = 302;
export const SeeOther = 303;
export const NotModified = 304;
export const UseProxy = 305;
export const TemporaryRedirect = 307;
export const PermanentRedirect = 308;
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
export const ContentTooLarge = 413;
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
export const HTTPVersionNotSupported = 505;
export const VariantAlsoNegotiates = 506;
export const InsufficientStorage = 507;
export const LoopDetected = 508;
export const NotExtended = 510;
export const NetworkAuthenticationRequired = 511;
