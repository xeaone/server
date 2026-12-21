import type Context from '../context.ts';
import type { Method } from '../types.ts';
type Options = {
    methods?: Method;
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer' | 'urlencoded';
};
type Payload = any;
declare module '../context.ts' {
    export default interface Context {
        payload: Payload;
    }
}
/**
 * Creates middleware that parses request bodies and exposes the result as `context.payload`.
 * By default, it selects the parser from the request's Content-Type header.
 */
export default function Payload(options?: Options): (context: Context) => Promise<void>;
export {};
//# sourceMappingURL=payload.d.ts.map