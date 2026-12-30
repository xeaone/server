/**
 * 100s
 * */
export const proceed = (context, endBody, endHeaders) => context.end(100, endBody, endHeaders);
export const switchingProtocols = (context, endBody, endHeaders) => context.end(101, endBody, endHeaders);
export const processing = (context, endBody, endHeaders) => context.end(102, endBody, endHeaders);
export const earlyHints = (context, endBody, endHeaders) => context.end(103, endBody, endHeaders);
/**
 * 200s
 * */
export const ok = (context, endBody, endHeaders) => context.end(200, endBody, endHeaders);
export const created = (context, endBody, endHeaders) => context.end(201, endBody, endHeaders);
export const accepted = (context, endBody, endHeaders) => context.end(202, endBody, endHeaders);
export const nonAuthoritativeInfo = (context, endBody, endHeaders) => context.end(203, endBody, endHeaders);
export const noContent = (context, endBody, endHeaders) => context.end(204, endBody, endHeaders);
export const resetContent = (context, endBody, endHeaders) => context.end(205, endBody, endHeaders);
export const partialContent = (context, endBody, endHeaders) => context.end(206, endBody, endHeaders);
export const multiStatus = (context, endBody, endHeaders) => context.end(207, endBody, endHeaders);
export const alreadyReported = (context, endBody, endHeaders) => context.end(208, endBody, endHeaders);
export const imUsed = (context, endBody, endHeaders) => context.end(226, endBody, endHeaders);
/**
 * 300s
 * */
export const multipleChoices = (context, endBody, endHeaders) => context.end(300, endBody, endHeaders);
export const movedPermanently = (context, endBody, endHeaders) => context.end(301, endBody, endHeaders);
export const found = (context, endBody, endHeaders) => context.end(302, endBody, endHeaders);
export const seeOther = (context, endBody, endHeaders) => context.end(303, endBody, endHeaders);
export const notModified = (context, endBody, endHeaders) => context.end(304, endBody, endHeaders);
export const useProxy = (context, endBody, endHeaders) => context.end(305, endBody, endHeaders);
export const temporaryRedirect = (context, endBody, endHeaders) => context.end(307, endBody, endHeaders);
export const permanentRedirect = (context, endBody, endHeaders) => context.end(308, endBody, endHeaders);
/**
 * 400s
 * */
export const badRequest = (context, endBody, endHeaders) => context.end(400, endBody, endHeaders);
export const unauthorized = (context, endBody, endHeaders) => context.end(401, endBody, endHeaders);
export const paymentRequired = (context, endBody, endHeaders) => context.end(402, endBody, endHeaders);
export const forbidden = (context, endBody, endHeaders) => context.end(403, endBody, endHeaders);
export const notFound = (context, endBody, endHeaders) => context.end(404, endBody, endHeaders);
export const methodNotAllowed = (context, endBody, endHeaders) => context.end(405, endBody, endHeaders);
export const notAcceptable = (context, endBody, endHeaders) => context.end(406, endBody, endHeaders);
export const proxyAuthRequired = (context, endBody, endHeaders) => context.end(407, endBody, endHeaders);
export const requestTimeout = (context, endBody, endHeaders) => context.end(408, endBody, endHeaders);
export const conflict = (context, endBody, endHeaders) => context.end(409, endBody, endHeaders);
export const gone = (context, endBody, endHeaders) => context.end(410, endBody, endHeaders);
export const lengthRequired = (context, endBody, endHeaders) => context.end(411, endBody, endHeaders);
export const preconditionFailed = (context, endBody, endHeaders) => context.end(412, endBody, endHeaders);
export const contentTooLarge = (context, endBody, endHeaders) => context.end(413, endBody, endHeaders);
export const requestURITooLong = (context, endBody, endHeaders) => context.end(414, endBody, endHeaders);
export const unsupportedMediaType = (context, endBody, endHeaders) => context.end(415, endBody, endHeaders);
export const rangeNotSatisfiable = (context, endBody, endHeaders) => context.end(416, endBody, endHeaders);
export const expectationFailed = (context, endBody, endHeaders) => context.end(417, endBody, endHeaders);
export const teapot = (context, endBody, endHeaders) => context.end(418, endBody, endHeaders);
export const misdirectedRequest = (context, endBody, endHeaders) => context.end(421, endBody, endHeaders);
export const unprocessableEntity = (context, endBody, endHeaders) => context.end(422, endBody, endHeaders);
export const locked = (context, endBody, endHeaders) => context.end(423, endBody, endHeaders);
export const failedDependency = (context, endBody, endHeaders) => context.end(424, endBody, endHeaders);
export const tooEarly = (context, endBody, endHeaders) => context.end(425, endBody, endHeaders);
export const upgradeRequired = (context, endBody, endHeaders) => context.end(426, endBody, endHeaders);
export const preconditionRequired = (context, endBody, endHeaders) => context.end(428, endBody, endHeaders);
export const tooManyRequests = (context, endBody, endHeaders) => context.end(429, endBody, endHeaders);
export const requestHeaderFieldsTooLarge = (context, endBody, endHeaders) => context.end(431, endBody, endHeaders);
export const unavailableForLegalReasons = (context, endBody, endHeaders) => context.end(451, endBody, endHeaders);
/**
 * 500s
 * */
export const internalServerError = (context, endBody, endHeaders) => context.end(500, endBody, endHeaders);
export const notImplemented = (context, endBody, endHeaders) => context.end(501, endBody, endHeaders);
export const badGateway = (context, endBody, endHeaders) => context.end(502, endBody, endHeaders);
export const serviceUnavailable = (context, endBody, endHeaders) => context.end(503, endBody, endHeaders);
export const gatewayTimeout = (context, endBody, endHeaders) => context.end(504, endBody, endHeaders);
export const httpVersionNotSupported = (context, endBody, endHeaders) => context.end(505, endBody, endHeaders);
export const variantAlsoNegotiates = (context, endBody, endHeaders) => context.end(506, endBody, endHeaders);
export const insufficientStorage = (context, endBody, endHeaders) => context.end(507, endBody, endHeaders);
export const loopDetected = (context, endBody, endHeaders) => context.end(508, endBody, endHeaders);
export const notExtended = (context, endBody, endHeaders) => context.end(510, endBody, endHeaders);
export const networkAuthenticationRequired = (context, endBody, endHeaders) => context.end(511, endBody, endHeaders);
//# sourceMappingURL=response.js.map