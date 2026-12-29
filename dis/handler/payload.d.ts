import type { Context } from '../types.ts';
type PayloadOptions = {
    methods?: string[];
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'urlencoded';
    limit?: number;
};
export declare const payloadSymbol: unique symbol;
export declare const payloadData: <R = any>(context: Context) => R;
/**
 * Creates middleware that parses request bodies and exposes the result as `context.payload`.
 * By default, it selects the parser from the request's Content-Type header.
 */
export default function Payload(options?: PayloadOptions): (context: Context) => Promise<Response | void>;
export {};
//# sourceMappingURL=payload.d.ts.map