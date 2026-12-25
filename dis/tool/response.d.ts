import type { Context } from '../types.ts';
/**
 * 100s
 * */
export declare const proceed: (context: Context) => Response;
export declare const switchingProtocols: (context: Context) => Response;
export declare const processing: (context: Context) => Response;
export declare const earlyHints: (context: Context) => Response;
/**
 * 200s
 * */
export declare const ok: (context: Context) => Response;
export declare const created: (context: Context) => Response;
export declare const accepted: (context: Context) => Response;
export declare const nonAuthoritativeInfo: (context: Context) => Response;
export declare const noContent: (context: Context) => Response;
export declare const resetContent: (context: Context) => Response;
export declare const partialContent: (context: Context) => Response;
export declare const multiStatus: (context: Context) => Response;
export declare const alreadyReported: (context: Context) => Response;
export declare const imUsed: (context: Context) => Response;
/**
 * 300s
 * */
export declare const multipleChoices: (context: Context) => Response;
export declare const movedPermanently: (context: Context) => Response;
export declare const found: (context: Context) => Response;
export declare const seeOther: (context: Context) => Response;
export declare const notModified: (context: Context) => Response;
export declare const useProxy: (context: Context) => Response;
export declare const temporaryRedirect: (context: Context) => Response;
export declare const permanentRedirect: (context: Context) => Response;
/**
 * 400s
 * */
export declare const badRequest: (context: Context) => Response;
export declare const unauthorized: (context: Context) => Response;
export declare const paymentRequired: (context: Context) => Response;
export declare const forbidden: (context: Context) => Response;
export declare const notFound: (context: Context) => Response;
export declare const methodNotAllowed: (context: Context) => Response;
export declare const notAcceptable: (context: Context) => Response;
export declare const proxyAuthRequired: (context: Context) => Response;
export declare const requestTimeout: (context: Context) => Response;
export declare const conflict: (context: Context) => Response;
export declare const gone: (context: Context) => Response;
export declare const lengthRequired: (context: Context) => Response;
export declare const preconditionFailed: (context: Context) => Response;
export declare const requestEntityTooLarge: (context: Context) => Response;
export declare const requestURITooLong: (context: Context) => Response;
export declare const unsupportedMediaType: (context: Context) => Response;
export declare const rangeNotSatisfiable: (context: Context) => Response;
export declare const expectationFailed: (context: Context) => Response;
export declare const teapot: (context: Context) => Response;
export declare const misdirectedRequest: (context: Context) => Response;
export declare const unprocessableEntity: (context: Context) => Response;
export declare const locked: (context: Context) => Response;
export declare const failedDependency: (context: Context) => Response;
export declare const tooEarly: (context: Context) => Response;
export declare const upgradeRequired: (context: Context) => Response;
export declare const preconditionRequired: (context: Context) => Response;
export declare const tooManyRequests: (context: Context) => Response;
export declare const requestHeaderFieldsTooLarge: (context: Context) => Response;
export declare const unavailableForLegalReasons: (context: Context) => Response;
/**
 * 500s
 * */
export declare const internalServerError: (context: Context) => Response;
export declare const notImplemented: (context: Context) => Response;
export declare const badGateway: (context: Context) => Response;
export declare const serviceUnavailable: (context: Context) => Response;
export declare const gatewayTimeout: (context: Context) => Response;
export declare const httpVersionNotSupported: (context: Context) => Response;
export declare const variantAlsoNegotiates: (context: Context) => Response;
export declare const insufficientStorage: (context: Context) => Response;
export declare const loopDetected: (context: Context) => Response;
export declare const notExtended: (context: Context) => Response;
export declare const networkAuthenticationRequired: (context: Context) => Response;
//# sourceMappingURL=response.d.ts.map