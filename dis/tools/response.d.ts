import type { Context } from '../context.ts';
import type { Body, Head } from '../types.ts';
/**
 * 100s
 * */
export declare const proceed: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const switchingProtocols: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const processing: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const earlyHints: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
/**
 * 200s
 * */
export declare const ok: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const created: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const accepted: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const nonAuthoritativeInfo: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const noContent: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const resetContent: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const partialContent: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const multiStatus: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const alreadyReported: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const imUsed: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
/**
 * 300s
 * */
export declare const multipleChoices: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const movedPermanently: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const found: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const seeOther: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const notModified: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const useProxy: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const temporaryRedirect: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const permanentRedirect: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
/**
 * 400s
 * */
export declare const badRequest: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const unauthorized: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const paymentRequired: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const forbidden: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const notFound: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const methodNotAllowed: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const notAcceptable: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const proxyAuthRequired: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const requestTimeout: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const conflict: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const gone: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const lengthRequired: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const preconditionFailed: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const contentTooLarge: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const requestURITooLong: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const unsupportedMediaType: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const rangeNotSatisfiable: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const expectationFailed: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const teapot: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const misdirectedRequest: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const unprocessableEntity: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const locked: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const failedDependency: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const tooEarly: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const upgradeRequired: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const preconditionRequired: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const tooManyRequests: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const requestHeaderFieldsTooLarge: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const unavailableForLegalReasons: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
/**
 * 500s
 * */
export declare const internalServerError: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const notImplemented: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const badGateway: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const serviceUnavailable: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const gatewayTimeout: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const httpVersionNotSupported: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const variantAlsoNegotiates: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const insufficientStorage: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const loopDetected: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const notExtended: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
export declare const networkAuthenticationRequired: (context: Context, endBody?: Body, endHeaders?: Head) => Response;
//# sourceMappingURL=response.d.ts.map