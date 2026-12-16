import type Context from './context.ts';
import type { Method } from './types.ts';
type Options = {
    methods?: Method;
    parse?: 'auto' | 'json' | 'text' | 'blob' | 'arrayBuffer';
};
type Payload = any;
declare module './context.ts' {
    export default interface Context {
        payload: Payload;
    }
}
export default function Payload(options?: Options): (context: Context) => Promise<void>;
export {};
//# sourceMappingURL=payload.d.ts.map