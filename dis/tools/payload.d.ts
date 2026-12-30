import type { Context } from '../context.ts';
type PayloadParse = 'auto' | 'json' | 'text' | 'blob' | 'bytes' | 'urlencoded';
type PayloadOptions = {
    methods?: string[];
    parse?: PayloadParse;
    limit?: number;
};
export declare const payloadSymbol: unique symbol;
export declare const payloadData: <R = any>(context: Context, parse?: PayloadParse) => R;
/**
 * Creates middleware that parses request bodies and exposes the result as .
 * By default, it selects the parser from the request's Content-Type header.
 */
export declare const Payload: (options?: PayloadOptions) => (context: Context) => Promise<Response | void>;
export {};
//# sourceMappingURL=payload.d.ts.map