import type { Context } from '../context.ts';
/**
 * @link https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control
 */
interface CacheOptions {
    maxAge?: number;
    public?: boolean;
    noStore?: boolean;
    noCache?: boolean;
    private?: boolean;
    mustRevalidate?: boolean;
}
export declare const Cache: (options?: CacheOptions) => (context: Context) => void;
export {};
//# sourceMappingURL=cache.d.ts.map