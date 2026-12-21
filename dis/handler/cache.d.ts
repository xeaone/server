import type Context from '../context.ts';
/**
 * @link https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control
 */
interface Options {
    maxAge?: number;
    public?: boolean;
    noStore?: boolean;
    noCache?: boolean;
    private?: boolean;
    mustRevalidate?: boolean;
}
export default function Cache(options?: Options): (context: Context) => void;
export {};
//# sourceMappingURL=cache.d.ts.map