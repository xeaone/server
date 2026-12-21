import type Context from '../context.ts';
/**
 * Resource: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Forwarded
 */
type Forwarded = {
    by: Array<string>;
    for: Array<string>;
    host: Array<string>;
    proto: Array<string>;
};
declare module '../context.ts' {
    export default interface Context {
        forwarded: Forwarded;
    }
}
export default function Forwarded(): (context: Context) => void;
export {};
//# sourceMappingURL=forwarded.d.ts.map